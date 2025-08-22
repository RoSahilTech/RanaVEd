const express = require('express');
const { body, validationResult } = require('express-validator');
const { auth, studentOnly } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/mentorship/chat
// @desc    Send message to AI mentor
// @access  Private (Students only)
router.post('/chat', auth, studentOnly, [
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

    // Use AI service for response
    const aiService = require('../services/aiRecommendation');
    const response = await aiService.chatbotResponse(message, userContext);
    
    res.json({ 
      response,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Mentorship chat error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/mentorship/faqs
// @desc    Get frequently asked questions
// @access  Private
router.get('/faqs', auth, async (req, res) => {
  try {
    const faqs = [
      {
        question: "How can I improve my coding skills?",
        answer: "Practice regularly with coding challenges, work on personal projects, and take our interactive coding tests. Focus on understanding fundamentals before moving to advanced topics.",
        category: "skill-development"
      },
      {
        question: "What career path should I choose?",
        answer: "Consider your interests, strengths, and market demand. Take our career assessment tests and explore different roles through our opportunity hub.",
        category: "career-guidance"
      },
      {
        question: "How do I prepare for technical interviews?",
        answer: "Practice coding problems, review data structures and algorithms, mock interviews, and build a strong portfolio. Our adaptive tests can help identify areas for improvement.",
        category: "interview-prep"
      },
      {
        question: "What skills are in high demand?",
        answer: "Currently in demand: AI/ML, cloud computing, cybersecurity, data science, and full-stack development. Check our opportunity hub for real-time market trends.",
        category: "market-trends"
      },
      {
        question: "How can I build a strong portfolio?",
        answer: "Work on diverse projects, contribute to open source, document your work well, and showcase both technical and soft skills. Include projects that solve real problems.",
        category: "portfolio-building"
      }
    ];

    res.json({ faqs });
  } catch (error) {
    console.error('Get FAQs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/mentorship/resources
// @desc    Get learning resources
// @access  Private
router.get('/resources', auth, async (req, res) => {
  try {
    const { category, skill } = req.query;
    
    const resources = [
      {
        title: "JavaScript Fundamentals",
        description: "Learn the basics of JavaScript programming",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        category: "programming",
        skill: "javascript",
        type: "documentation"
      },
      {
        title: "Python for Beginners",
        description: "Complete Python tutorial for beginners",
        url: "https://docs.python.org/3/tutorial/",
        category: "programming",
        skill: "python",
        type: "tutorial"
      },
      {
        title: "Data Structures & Algorithms",
        description: "Master fundamental computer science concepts",
        url: "https://leetcode.com/",
        category: "computer-science",
        skill: "algorithms",
        type: "practice"
      },
      {
        title: "System Design Interview",
        description: "Learn how to design scalable systems",
        url: "https://github.com/donnemartin/system-design-primer",
        category: "system-design",
        skill: "architecture",
        type: "guide"
      },
      {
        title: "Machine Learning Basics",
        description: "Introduction to machine learning concepts",
        url: "https://www.coursera.org/learn/machine-learning",
        category: "ai-ml",
        skill: "machine-learning",
        type: "course"
      }
    ];

    let filteredResources = resources;
    
    if (category) {
      filteredResources = filteredResources.filter(r => r.category === category);
    }
    
    if (skill) {
      filteredResources = filteredResources.filter(r => r.skill === skill);
    }

    res.json({ resources: filteredResources });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/mentorship/feedback
// @desc    Submit feedback about mentorship
// @access  Private (Students only)
router.post('/feedback', auth, studentOnly, [
  body('rating').isInt({ min: 1, max: 5 }),
  body('feedback').optional().trim(),
  body('category').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rating, feedback, category } = req.body;
    
    // Store feedback (you can implement a feedback model here)
    const feedbackData = {
      userId: req.user.id,
      rating,
      feedback,
      category,
      timestamp: new Date()
    };

    // For now, just return success
    res.json({ 
      message: 'Feedback submitted successfully',
      feedback: feedbackData
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router; 