const OpenAI = require('openai');
const natural = require('natural');
const Progress = require('../models/Progress');
const Opportunity = require('../models/Opportunity');

class AIRecommendationService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
  }

  // Career path recommendation based on user profile and skills
  async recommendCareerPath(user, progress) {
    try {
      const userProfile = {
        skills: user.skills || [],
        interests: user.interests || [],
        education: user.education || {},
        experience: progress.experience || 0,
        completedTests: progress.testsCompleted || 0,
        averageScore: progress.averageScore || 0
      };

      const prompt = `
        Based on the following user profile, recommend 3-5 career paths with confidence scores (0-1):
        
        User Profile:
        - Skills: ${userProfile.skills.join(', ')}
        - Interests: ${userProfile.interests.join(', ')}
        - Education Level: ${userProfile.education.degree || 'Not specified'}
        - Experience Points: ${userProfile.experience}
        - Tests Completed: ${userProfile.completedTests}
        - Average Score: ${userProfile.averageScore}%
        
        For each career path, provide:
        1. Career title
        2. Description
        3. Required skills
        4. Confidence score (0-1)
        5. Growth potential
        6. Average salary range
        7. Time to achieve (months)
        
        Format as JSON array.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 1000
      });

      const recommendations = JSON.parse(completion.choices[0].message.content);
      
      return recommendations.map(rec => ({
        ...rec,
        timestamp: new Date(),
        source: 'ai_recommendation'
      }));
    } catch (error) {
      console.error('Career path recommendation error:', error);
      return this.getFallbackCareerPaths(userProfile);
    }
  }

  // Skill recommendation based on current skills and career goals
  async recommendSkills(user, targetCareer = null) {
    try {
      const currentSkills = user.skills || [];
      const skillProgress = progress.skillProgress || {};

      const prompt = `
        Recommend skills for skill development based on:
        
        Current Skills: ${currentSkills.join(', ')}
        Target Career: ${targetCareer || 'General development'}
        Skill Progress: ${JSON.stringify(skillProgress)}
        
        For each recommended skill, provide:
        1. Skill name
        2. Category (technical, soft, domain-specific)
        3. Priority (high, medium, low)
        4. Learning resources
        5. Estimated time to learn (hours)
        6. Prerequisites
        7. Market demand score (0-1)
        
        Format as JSON array.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 800
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Skill recommendation error:', error);
      return this.getFallbackSkills(currentSkills);
    }
  }

  // Opportunity recommendation using content-based filtering
  async recommendOpportunities(user, limit = 10) {
    try {
      const userSkills = user.skills || [];
      const userInterests = user.interests || [];
      const userLocation = user.location || '';

      // Get opportunities from database
      const opportunities = await Opportunity.find({
        isActive: true,
        applicationDeadline: { $gte: new Date() }
      }).limit(100);

      // Calculate similarity scores
      const scoredOpportunities = opportunities.map(opportunity => {
        const skillMatch = this.calculateSkillMatch(userSkills, opportunity.skills);
        const interestMatch = this.calculateInterestMatch(userInterests, opportunity.tags);
        const locationMatch = this.calculateLocationMatch(userLocation, opportunity.location);
        
        const totalScore = (skillMatch * 0.5) + (interestMatch * 0.3) + (locationMatch * 0.2);
        
        return {
          ...opportunity.toObject(),
          matchScore: totalScore,
          skillMatch,
          interestMatch,
          locationMatch
        };
      });

      // Sort by match score and return top recommendations
      return scoredOpportunities
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, limit);
    } catch (error) {
      console.error('Opportunity recommendation error:', error);
      return [];
    }
  }

  // Adaptive test generation based on user performance
  async generateAdaptiveTest(user, category, difficulty = 'intermediate') {
    try {
      const userProgress = await Progress.findOne({ where: { userId: user.id } });
      const testHistory = userProgress.completedMilestones || [];
      
      const prompt = `
        Generate an adaptive test for ${category} at ${difficulty} level.
        
        User Profile:
        - Previous test scores: ${testHistory.map(t => t.score).join(', ')}
        - Skills: ${user.skills.join(', ')}
        - Experience level: ${userProgress.level}
        
        Generate 10 questions with:
        1. Question text
        2. Multiple choice options (4 options)
        3. Correct answer
        4. Explanation
        5. Difficulty level
        6. Skills tested
        7. Points value
        
        Format as JSON array.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 1500
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Adaptive test generation error:', error);
      return this.getFallbackTest(category, difficulty);
    }
  }

  // Performance analysis and insights
  async analyzePerformance(user, progress) {
    try {
      const achievements = progress.achievements || [];
      const skillProgress = progress.skillProgress || {};
      const testHistory = progress.completedMilestones || [];

      const prompt = `
        Analyze user performance and provide insights:
        
        Performance Data:
        - Level: ${progress.level}
        - Experience: ${progress.experience}
        - Tests completed: ${progress.testsCompleted}
        - Average score: ${progress.averageScore}%
        - Current streak: ${progress.currentStreak}
        - Achievements: ${achievements.length}
        - Skill progress: ${JSON.stringify(skillProgress)}
        
        Provide analysis including:
        1. Strengths
        2. Areas for improvement
        3. Learning recommendations
        4. Progress insights
        5. Next milestones
        6. Motivation tips
        
        Format as JSON object.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 800
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Performance analysis error:', error);
      return this.getFallbackAnalysis(progress);
    }
  }

  // Helper methods for similarity calculations
  calculateSkillMatch(userSkills, opportunitySkills) {
    if (!userSkills.length || !opportunitySkills.length) return 0;
    
    const intersection = userSkills.filter(skill => 
      opportunitySkills.some(oppSkill => 
        oppSkill.toLowerCase().includes(skill.toLowerCase()) ||
        skill.toLowerCase().includes(oppSkill.toLowerCase())
      )
    );
    
    return intersection.length / Math.max(userSkills.length, opportunitySkills.length);
  }

  calculateInterestMatch(userInterests, opportunityTags) {
    if (!userInterests.length || !opportunityTags.length) return 0;
    
    const intersection = userInterests.filter(interest => 
      opportunityTags.some(tag => 
        tag.toLowerCase().includes(interest.toLowerCase()) ||
        interest.toLowerCase().includes(tag.toLowerCase())
      )
    );
    
    return intersection.length / Math.max(userInterests.length, opportunityTags.length);
  }

  calculateLocationMatch(userLocation, opportunityLocation) {
    if (!userLocation || !opportunityLocation) return 0.5; // Neutral score for remote opportunities
    
    const userLoc = userLocation.toLowerCase();
    const oppLoc = opportunityLocation.toLowerCase();
    
    if (userLoc === oppLoc) return 1;
    if (oppLoc.includes('remote') || oppLoc.includes('anywhere')) return 0.8;
    if (userLoc.includes(oppLoc) || oppLoc.includes(userLoc)) return 0.6;
    
    return 0.2;
  }

  // Fallback methods when AI fails
  getFallbackCareerPaths(userProfile) {
    return [
      {
        title: "Software Developer",
        description: "Build applications and systems using programming languages",
        requiredSkills: ["JavaScript", "Python", "Problem Solving"],
        confidence: 0.8,
        growthPotential: "High",
        averageSalary: "$70,000 - $120,000",
        timeToAchieve: 12
      },
      {
        title: "Data Analyst",
        description: "Analyze data to help organizations make informed decisions",
        requiredSkills: ["SQL", "Excel", "Statistics"],
        confidence: 0.7,
        growthPotential: "High",
        averageSalary: "$60,000 - $90,000",
        timeToAchieve: 8
      }
    ];
  }

  getFallbackSkills(currentSkills) {
    const commonSkills = [
      { name: "JavaScript", category: "technical", priority: "high" },
      { name: "Python", category: "technical", priority: "high" },
      { name: "Communication", category: "soft", priority: "high" },
      { name: "Problem Solving", category: "soft", priority: "high" }
    ];
    
    return commonSkills.filter(skill => !currentSkills.includes(skill.name));
  }

  getFallbackTest(category, difficulty) {
    return [
      {
        question: "What is the primary purpose of version control?",
        options: [
          "To backup files",
          "To track changes and collaborate",
          "To compress files",
          "To encrypt data"
        ],
        correctAnswer: 1,
        explanation: "Version control systems track changes to files and enable collaboration among developers.",
        difficulty: difficulty,
        skillsTested: ["version control", "collaboration"],
        points: 10
      }
    ];
  }

  getFallbackAnalysis(progress) {
    return {
      strengths: ["Consistent learning", "Good test completion rate"],
      areasForImprovement: ["Focus on skill depth", "Increase practice time"],
      recommendations: ["Take more advanced tests", "Focus on weak areas"],
      insights: "You're making steady progress in your learning journey",
      nextMilestones: ["Complete 10 more tests", "Achieve 80% average score"],
      motivationTips: ["Keep up the great work!", "Consistency is key to success"]
    };
  }
}

module.exports = new AIRecommendationService(); 