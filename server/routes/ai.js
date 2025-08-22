const express = require('express');
const { body, validationResult } = require('express-validator');
const aiRecommendationService = require('../services/aiRecommendation');
const { auth, studentOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/ai/recommendations
// @desc    Get AI-powered recommendations
// @access  Private
router.get('/recommendations', auth, async (req, res) => {
  try {
    const { type = 'career' } = req.query;
    
    let recommendations = [];
    
    switch (type) {
      case 'career':
        const progress = await require('../models/Progress').findOne({ 
          where: { userId: req.user.id } 
        });
        recommendations = await aiRecommendationService.recommendCareerPath(req.user, progress);
        break;
        
      case 'skills':
        recommendations = await aiRecommendationService.recommendSkills(req.user);
        break;
        
      case 'opportunities':
        recommendations = await aiRecommendationService.recommendOpportunities(req.user);
        break;
        
      default:
        return res.status(400).json({ error: 'Invalid recommendation type' });
    }

    res.json({ recommendations });
  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/ai/chat
// @desc    AI chatbot interaction
// @access  Private
router.post('/chat', auth, [
  body('message').notEmpty().trim(),
  body('context').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message, context } = req.body;
    
    // Get user progress for context
    const progress = await require('../models/Progress').findOne({ 
      where: { userId: req.user.id } 
    });

    const userContext = {
      user: req.user,
      progress,
      previousContext: context
    };

    const response = await aiRecommendationService.chatbotResponse(message, userContext);
    
    res.json({ 
      response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/ai/generate-test
// @desc    Generate adaptive test
// @access  Private (Students only)
router.post('/generate-test', auth, studentOnly, [
  body('category').notEmpty(),
  body('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced', 'expert'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { category, difficulty = 'intermediate' } = req.body;
    
    const questions = await aiRecommendationService.generateAdaptiveTest(
      req.user, 
      category, 
      difficulty
    );

    res.json({ 
      questions,
      category,
      difficulty,
      totalQuestions: questions.length
    });
  } catch (error) {
    console.error('Generate test error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/ai/analyze-performance
// @desc    Analyze user performance
// @access  Private (Students only)
router.post('/analyze-performance', auth, studentOnly, async (req, res) => {
  try {
    const progress = await require('../models/Progress').findOne({ 
      where: { userId: req.user.id } 
    });

    if (!progress) {
      return res.status(404).json({ error: 'Progress not found' });
    }

    const analysis = await aiRecommendationService.analyzePerformance(req.user, progress);
    
    res.json({ analysis });
  } catch (error) {
    console.error('Analyze performance error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/ai/career-paths
// @desc    Get career path suggestions
// @access  Private
router.get('/career-paths', auth, async (req, res) => {
  try {
    const progress = await require('../models/Progress').findOne({ 
      where: { userId: req.user.id } 
    });

    const careerPaths = await aiRecommendationService.recommendCareerPath(req.user, progress);
    
    res.json({ careerPaths });
  } catch (error) {
    console.error('Get career paths error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/ai/skill-gap
// @desc    Analyze skill gaps for target career
// @access  Private
router.get('/skill-gap', auth, [
  body('targetCareer').notEmpty()
], async (req, res) => {
  try {
    const { targetCareer } = req.query;
    
    const skillGap = await aiRecommendationService.analyzeSkillGap(req.user, targetCareer);
    
    res.json({ skillGap });
  } catch (error) {
    console.error('Analyze skill gap error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 