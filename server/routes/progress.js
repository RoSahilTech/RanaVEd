const express = require('express');
const { body, validationResult } = require('express-validator');
const Progress = require('../models/Progress');
const { auth, studentOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/progress
// @desc    Get user progress
// @access  Private (Students only)
router.get('/', auth, studentOnly, async (req, res) => {
  try {
    let progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      // Create progress record if it doesn't exist
      progress = await Progress.create({
        userId: req.user.id
      });
    }

    res.json({ progress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/progress
// @desc    Update user progress
// @access  Private (Students only)
router.put('/', auth, studentOnly, async (req, res) => {
  try {
    let progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      progress = await Progress.create({
        userId: req.user.id
      });
    }

    // Update allowed fields
    const allowedFields = [
      'skills', 'interests', 'careerPath', 'learningPath',
      'weeklyGoals', 'monthlyGoals', 'preferences'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        progress[field] = req.body[field];
      }
    });

    await progress.save();
    res.json({ progress });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/progress/points
// @desc    Add points to user progress
// @access  Private (Students only)
router.post('/points', auth, studentOnly, [
  body('points').isInt({ min: 1 }),
  body('reason').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      progress = await Progress.create({
        userId: req.user.id
      });
    }

    const { points, reason } = req.body;
    await progress.addPoints(points, reason);

    res.json({ 
      progress,
      message: `Earned ${points} points! ${reason ? `(${reason})` : ''}`
    });
  } catch (error) {
    console.error('Add points error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/progress/achievements
// @desc    Add achievement to user progress
// @access  Private (Students only)
router.post('/achievements', auth, studentOnly, [
  body('id').notEmpty(),
  body('title').notEmpty(),
  body('description').optional(),
  body('type').notEmpty(),
  body('points').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      progress = await Progress.create({
        userId: req.user.id
      });
    }

    const achievement = {
      id: req.body.id,
      title: req.body.title,
      description: req.body.description,
      type: req.body.type,
      points: req.body.points || 0,
      earnedAt: new Date()
    };

    await progress.addBadge(achievement);

    // Add points if achievement has points
    if (achievement.points > 0) {
      await progress.addPoints(achievement.points, `Achievement: ${achievement.title}`);
    }

    res.json({ 
      progress,
      achievement,
      message: `Achievement unlocked: ${achievement.title}!`
    });
  } catch (error) {
    console.error('Add achievement error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/progress/streak
// @desc    Update user streak
// @access  Private (Students only)
router.post('/streak', auth, studentOnly, async (req, res) => {
  try {
    let progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      progress = await Progress.create({
        userId: req.user.id
      });
    }

    await progress.updateStreak();

    res.json({ 
      progress,
      message: `Streak updated! Current streak: ${progress.currentStreak} days`
    });
  } catch (error) {
    console.error('Update streak error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/progress/skill
// @desc    Update skill progress
// @access  Private (Students only)
router.put('/skill', auth, studentOnly, [
  body('skill').notEmpty(),
  body('level').isInt({ min: 1, max: 100 }),
  body('experience').optional().isInt({ min: 0 }),
  body('completedTests').optional().isInt({ min: 0 }),
  body('averageScore').optional().isFloat({ min: 0, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      progress = await Progress.create({
        userId: req.user.id
      });
    }

    const { skill, level, experience, completedTests, averageScore } = req.body;
    
    await progress.updateSkillProgress(skill, {
      level,
      experience: experience || 0,
      completedTests: completedTests || 0,
      averageScore: averageScore || 0
    });

    res.json({ 
      progress,
      message: `Skill progress updated for ${skill}`
    });
  } catch (error) {
    console.error('Update skill progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/progress/achievements
// @desc    Get user achievements
// @access  Private (Students only)
router.get('/achievements', auth, studentOnly, async (req, res) => {
  try {
    const progress = await Progress.findOne({ where: { userId: req.user.id } });
    
    if (!progress) {
      return res.json({ achievements: [], badges: [] });
    }

    res.json({ 
      achievements: progress.achievements || [],
      badges: progress.badges || []
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/progress/leaderboard
// @desc    Get leaderboard
// @access  Private
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const leaderboard = await Progress.findAll({
      attributes: ['userId', 'totalPoints', 'level', 'currentStreak'],
      order: [['totalPoints', 'DESC']],
      limit: parseInt(limit),
      include: [{
        model: require('../models/User'),
        as: 'user',
        attributes: ['firstName', 'lastName', 'avatar']
      }]
    });

    res.json({ leaderboard });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 