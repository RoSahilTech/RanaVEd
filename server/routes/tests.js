const express = require('express');
const { body, validationResult } = require('express-validator');
const { Test, TestAttempt } = require('../models/Test');
const Progress = require('../models/Progress');
const { auth, studentOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/tests
// @desc    Get available tests
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { category, difficulty, limit = 20, page = 1 } = req.query;
    
    let whereClause = { isActive: true };
    
    if (category) {
      whereClause.category = category;
    }
    
    if (difficulty) {
      whereClause.difficulty = difficulty;
    }

    const offset = (page - 1) * limit;
    
    const tests = await Test.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      tests: tests.rows,
      total: tests.count,
      page: parseInt(page),
      totalPages: Math.ceil(tests.count / limit)
    });
  } catch (error) {
    console.error('Get tests error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tests/:id
// @desc    Get test details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const test = await Test.findByPk(req.params.id);
    
    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    res.json({ test });
  } catch (error) {
    console.error('Get test error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/tests/:id/start
// @desc    Start a test
// @access  Private (Students only)
router.post('/:id/start', auth, studentOnly, async (req, res) => {
  try {
    const test = await Test.findByPk(req.params.id);
    
    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    if (!test.isActive) {
      return res.status(400).json({ error: 'Test is not available' });
    }

    // Check if user has already attempted this test
    const existingAttempt = await TestAttempt.findOne({
      where: {
        userId: req.user.id,
        testId: req.params.id
      }
    });

    if (existingAttempt && !existingAttempt.completedAt) {
      return res.json({ 
        attempt: existingAttempt,
        message: 'Continuing previous attempt'
      });
    }

    // Create new test attempt
    const attempt = await TestAttempt.create({
      userId: req.user.id,
      testId: req.params.id,
      maxScore: test.totalQuestions,
      startedAt: new Date()
    });

    res.json({ 
      attempt,
      test: {
        id: test.id,
        title: test.title,
        description: test.description,
        instructions: test.instructions,
        duration: test.duration,
        totalQuestions: test.totalQuestions
      }
    });
  } catch (error) {
    console.error('Start test error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/tests/:id/submit
// @desc    Submit test answers
// @access  Private (Students only)
router.post('/:id/submit', auth, studentOnly, [
  body('answers').isArray(),
  body('timeSpent').optional().isInt({ min: 0 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const test = await Test.findByPk(req.params.id);
    if (!test) {
      return res.status(404).json({ error: 'Test not found' });
    }

    // Find or create test attempt
    let attempt = await TestAttempt.findOne({
      where: {
        userId: req.user.id,
        testId: req.params.id
      }
    });

    if (!attempt) {
      return res.status(400).json({ error: 'No active test attempt found' });
    }

    if (attempt.completedAt) {
      return res.status(400).json({ error: 'Test already completed' });
    }

    const { answers, timeSpent } = req.body;

    // Calculate score
    let correctAnswers = 0;
    const processedAnswers = answers.map((answer, index) => {
      const question = test.questions[index];
      const isCorrect = answer.selectedAnswer === question.correctAnswer;
      if (isCorrect) correctAnswers++;
      
      return {
        questionIndex: index,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        timeSpent: answer.timeSpent || 0
      };
    });

    // Update attempt
    attempt.answers = processedAnswers;
    attempt.score = correctAnswers;
    attempt.percentage = (correctAnswers / test.totalQuestions) * 100;
    attempt.isPassed = attempt.percentage >= test.passingScore;
    attempt.timeSpent = timeSpent || 0;
    attempt.completedAt = new Date();

    // Generate feedback
    attempt.feedback = {
      totalQuestions: test.totalQuestions,
      correctAnswers,
      incorrectAnswers: test.totalQuestions - correctAnswers,
      percentage: attempt.percentage,
      isPassed: attempt.isPassed,
      timeSpent: attempt.timeSpent
    };

    await attempt.save();

    // Update user progress
    const progress = await Progress.findOne({ where: { userId: req.user.id } });
    if (progress) {
      progress.testsCompleted += 1;
      if (attempt.isPassed) {
        progress.testsPassed += 1;
      }

      // Calculate new average score
      const totalScore = progress.averageScore * (progress.testsCompleted - 1) + attempt.percentage;
      progress.averageScore = totalScore / progress.testsCompleted;

      // Add points based on performance
      let pointsEarned = test.points;
      if (attempt.percentage >= 90) pointsEarned *= 1.5;
      else if (attempt.percentage >= 80) pointsEarned *= 1.2;
      else if (attempt.percentage < 60) pointsEarned *= 0.5;

      await progress.addPoints(Math.round(pointsEarned), `Test: ${test.title}`);

      // Update skill progress
      if (test.skills && test.skills.length > 0) {
        test.skills.forEach(skill => {
          const currentSkill = progress.skillProgress[skill] || { level: 0, experience: 0 };
          const skillPoints = Math.round(pointsEarned * 0.1);
          progress.skillProgress[skill] = {
            ...currentSkill,
            experience: currentSkill.experience + skillPoints,
            level: Math.min(100, Math.floor((currentSkill.experience + skillPoints) / 10) + 1)
          };
        });
      }

      await progress.save();
    }

    res.json({ 
      attempt,
      feedback: attempt.feedback,
      pointsEarned: Math.round(pointsEarned),
      message: attempt.isPassed ? 'Congratulations! You passed the test!' : 'Test completed. Keep practicing!'
    });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tests/:id/results
// @desc    Get test results
// @access  Private (Students only)
router.get('/:id/results', auth, studentOnly, async (req, res) => {
  try {
    const attempt = await TestAttempt.findOne({
      where: {
        userId: req.user.id,
        testId: req.params.id
      },
      include: [{
        model: Test,
        attributes: ['title', 'description', 'questions', 'skills']
      }]
    });

    if (!attempt) {
      return res.status(404).json({ error: 'Test attempt not found' });
    }

    res.json({ attempt });
  } catch (error) {
    console.error('Get test results error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/tests/history
// @desc    Get user's test history
// @access  Private (Students only)
router.get('/history', auth, studentOnly, async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    const attempts = await TestAttempt.findAndCountAll({
      where: { userId: req.user.id },
      include: [{
        model: Test,
        attributes: ['title', 'category', 'difficulty']
      }],
      order: [['completedAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      attempts: attempts.rows,
      total: attempts.count,
      page: parseInt(page),
      totalPages: Math.ceil(attempts.count / limit)
    });
  } catch (error) {
    console.error('Get test history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 