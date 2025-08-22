const express = require('express');
const { body, validationResult } = require('express-validator');
const Opportunity = require('../models/Opportunity');
const { auth, studentOnly, recruiterOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/opportunities
// @desc    Get opportunities with filters
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      type, 
      category, 
      location, 
      skills, 
      limit = 20, 
      page = 1,
      sort = 'createdAt',
      order = 'desc'
    } = req.query;

    const filter = { isActive: true };
    
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;

    const skip = (page - 1) * limit;
    
    let opportunities = await Opportunity.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Filter by skills if provided
    if (skills) {
      const skillArray = skills.split(',').map(s => s.trim().toLowerCase());
      opportunities = opportunities.filter(opp => 
        opp.skills && opp.skills.some(skill => 
          skillArray.some(searchSkill => 
            skill.toLowerCase().includes(searchSkill)
          )
        )
      );
    }

    const total = await Opportunity.countDocuments(filter);

    res.json({
      opportunities,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1
    });
  } catch (error) {
    console.error('Get opportunities error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/opportunities/:id
// @desc    Get opportunity details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    if (!opportunity.isActive) {
      return res.status(400).json({ error: 'Opportunity is not available' });
    }

    // Increment views
    await opportunity.incrementViews();

    res.json({ opportunity });
  } catch (error) {
    console.error('Get opportunity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/opportunities
// @desc    Create new opportunity (recruiters only)
// @access  Private (Recruiters only)
router.post('/', auth, recruiterOnly, [
  body('title').notEmpty().trim(),
  body('company').notEmpty().trim(),
  body('type').isIn(['job', 'internship', 'hackathon']),
  body('category').notEmpty().trim(),
  body('location').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('requirements').optional().isArray(),
  body('skills').optional().isArray(),
  body('salary').optional().trim(),
  body('deadline').optional().isISO8601(),
  body('applicationUrl').optional().isURL()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const opportunity = new Opportunity({
      ...req.body,
      postedBy: req.user.id
    });

    await opportunity.save();
    res.status(201).json({ opportunity });
  } catch (error) {
    console.error('Create opportunity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/opportunities/:id
// @desc    Update opportunity (recruiters only)
// @access  Private (Recruiters only)
router.put('/:id', auth, recruiterOnly, [
  body('title').optional().trim(),
  body('company').optional().trim(),
  body('type').optional().isIn(['job', 'internship', 'hackathon']),
  body('category').optional().trim(),
  body('location').optional().trim(),
  body('description').optional().trim(),
  body('requirements').optional().isArray(),
  body('skills').optional().isArray(),
  body('salary').optional().trim(),
  body('deadline').optional().isISO8601(),
  body('applicationUrl').optional().isURL(),
  body('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const opportunity = await Opportunity.findById(req.params.id);
    
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    // Check if user owns this opportunity
    if (opportunity.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this opportunity' });
    }

    Object.assign(opportunity, req.body);
    await opportunity.save();

    res.json({ opportunity });
  } catch (error) {
    console.error('Update opportunity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/opportunities/:id
// @desc    Delete opportunity (recruiters only)
// @access  Private (Recruiters only)
router.delete('/:id', auth, recruiterOnly, async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    // Check if user owns this opportunity
    if (opportunity.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this opportunity' });
    }

    await opportunity.remove();
    res.json({ message: 'Opportunity deleted successfully' });
  } catch (error) {
    console.error('Delete opportunity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/opportunities/:id/apply
// @desc    Apply for opportunity (students only)
// @access  Private (Students only)
router.post('/:id/apply', auth, studentOnly, async (req, res) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);
    
    if (!opportunity) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    if (!opportunity.isActive) {
      return res.status(400).json({ error: 'Opportunity is not available' });
    }

    // Increment applications
    await opportunity.incrementApplications();

    res.json({ 
      message: 'Application submitted successfully',
      applicationUrl: opportunity.applicationUrl
    });
  } catch (error) {
    console.error('Apply for opportunity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/opportunities/trending
// @desc    Get trending opportunities
// @access  Private
router.get('/trending', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const opportunities = await Opportunity.findTrending(parseInt(limit));
    
    res.json({ opportunities });
  } catch (error) {
    console.error('Get trending opportunities error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/opportunities/recommended
// @desc    Get recommended opportunities for user
// @access  Private (Students only)
router.get('/recommended', auth, studentOnly, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // Get user's skills and interests
    const user = req.user;
    const userSkills = user.skills || [];
    const userInterests = user.interests || [];
    
    // Find opportunities that match user's skills and interests
    const opportunities = await Opportunity.find({
      isActive: true,
      $or: [
        { skills: { $in: userSkills } },
        { category: { $in: userInterests } }
      ]
    })
    .sort({ views: -1, applications: -1 })
    .limit(parseInt(limit))
    .lean();
    
    res.json({ opportunities });
  } catch (error) {
    console.error('Get recommended opportunities error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/opportunities/categories
// @desc    Get all opportunity categories
// @access  Private
router.get('/categories', auth, async (req, res) => {
  try {
    const categories = await Opportunity.distinct('category');
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/opportunities/locations
// @desc    Get all opportunity locations
// @access  Private
router.get('/locations', auth, async (req, res) => {
  try {
    const locations = await Opportunity.distinct('location');
    res.json({ locations });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 