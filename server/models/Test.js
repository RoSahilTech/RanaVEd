const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Test = sequelize.define('Test', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('coding', 'communication', 'technical', 'non-technical', 'personality', 'aptitude'),
    allowNull: false
  },
  difficulty: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'expert'),
    defaultValue: 'beginner'
  },
  duration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: false
  },
  totalQuestions: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  passingScore: {
    type: DataTypes.INTEGER, // percentage
    defaultValue: 70
  },
  points: {
    type: DataTypes.INTEGER,
    defaultValue: 100
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  questions: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  tags: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  skills: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  prerequisites: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isAdaptive: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  adaptiveConfig: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  attemptsAllowed: {
    type: DataTypes.INTEGER,
    defaultValue: 3
  },
  cooldownPeriod: {
    type: DataTypes.INTEGER, // in hours
    defaultValue: 24
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: true
  },
  version: {
    type: DataTypes.STRING,
    defaultValue: '1.0.0'
  }
});

const TestAttempt = sequelize.define('TestAttempt', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  testId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Tests',
      key: 'id'
    }
  },
  score: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  maxScore: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  isPassed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  answers: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  timeSpent: {
    type: DataTypes.INTEGER, // in seconds
    allowNull: true
  },
  startedAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  feedback: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  skillImprovements: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
});

// Associations
Test.hasMany(TestAttempt, { foreignKey: 'testId' });
TestAttempt.belongsTo(Test, { foreignKey: 'testId' });

// Instance methods
TestAttempt.prototype.calculateScore = function() {
  if (!this.answers || this.answers.length === 0) {
    return 0;
  }
  
  let correctAnswers = 0;
  this.answers.forEach(answer => {
    if (answer.isCorrect) {
      correctAnswers++;
    }
  });
  
  this.score = correctAnswers;
  this.percentage = (correctAnswers / this.maxScore) * 100;
  this.isPassed = this.percentage >= this.test.passingScore;
  
  return this.score;
};

TestAttempt.prototype.getTimeSpent = function() {
  if (!this.completedAt) {
    return null;
  }
  
  return Math.floor((this.completedAt - this.startedAt) / 1000);
};

module.exports = { Test, TestAttempt }; 