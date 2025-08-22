const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, studentOnly, recruiterOnly } = require('../middleware/auth');
const { Op } = require('sequelize'); // Added Op import

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    res.json({ user: user.toJSON() });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('firstName').optional().trim().isLength({ min: 2 }),
  body('lastName').optional().trim().isLength({ min: 2 }),
  body('bio').optional().trim(),
  body('location').optional().trim(),
  body('phone').optional().trim(),
  body('skills').optional().isArray(),
  body('interests').optional().isArray(),
  body('linkedinUrl').optional().isURL(),
  body('githubUrl').optional().isURL(),
  body('portfolioUrl').optional().isURL()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update allowed fields
    const allowedFields = [
      'firstName', 'lastName', 'bio', 'location', 'phone',
      'skills', 'interests', 'linkedinUrl', 'githubUrl', 'portfolioUrl'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();
    res.json({ user: user.toJSON() });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/users/password
// @desc    Change password
// @access  Private
router.put('/password', auth, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/users/search
// @desc    Search users (for recruiters)
// @access  Private (Recruiters only)
router.get('/search', auth, recruiterOnly, async (req, res) => {
  try {
    const { q, skills, location, limit = 20 } = req.query;
    
    let whereClause = { userType: 'student', isActive: true };
    
    if (q) {
      whereClause = {
        ...whereClause,
        [Op.or]: [
          { firstName: { [Op.iLike]: `%${q}%` } },
          { lastName: { [Op.iLike]: `%${q}%` } },
          { bio: { [Op.iLike]: `%${q}%` } }
        ]
      };
    }

    if (location) {
      whereClause.location = { [Op.iLike]: `%${location}%` };
    }

    const users = await User.findAll({
      where: whereClause,
      limit: parseInt(limit),
      attributes: ['id', 'firstName', 'lastName', 'bio', 'location', 'skills', 'avatar']
    });

    // Filter by skills if provided
    let filteredUsers = users;
    if (skills) {
      const skillArray = skills.split(',').map(s => s.trim());
      filteredUsers = users.filter(user => 
        user.skills && skillArray.some(skill => 
          user.skills.some(userSkill => 
            userSkill.toLowerCase().includes(skill.toLowerCase())
          )
        )
      );
    }

    res.json({ users: filteredUsers.map(user => user.toJSON()) });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 