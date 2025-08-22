const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Progress = sequelize.define('Progress', {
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
  totalPoints: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  experience: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  currentStreak: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  longestStreak: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  lastActivityDate: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  testsCompleted: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  testsPassed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  averageScore: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0.00
  },
  badges: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  achievements: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  skillProgress: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  weeklyGoals: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  monthlyGoals: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  careerPath: {
    type: DataTypes.STRING,
    allowNull: true
  },
  learningPath: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  completedMilestones: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  currentMilestone: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  timeSpentLearning: {
    type: DataTypes.INTEGER, // in minutes
    defaultValue: 0
  },
  lastMilestoneDate: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

// Instance methods
Progress.prototype.addPoints = async function(points, reason = '') {
  this.totalPoints += points;
  this.experience += points;
  
  // Level up logic
  const newLevel = Math.floor(this.experience / 1000) + 1;
  if (newLevel > this.level) {
    this.level = newLevel;
    // Add level up achievement
    this.achievements.push({
      type: 'level_up',
      level: newLevel,
      date: new Date(),
      points: 50
    });
  }
  
  await this.save();
  return this;
};

Progress.prototype.updateStreak = async function() {
  const today = new Date().toDateString();
  const lastActivity = this.lastActivityDate ? new Date(this.lastActivityDate).toDateString() : null;
  
  if (lastActivity === today) {
    return this; // Already updated today
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  
  if (lastActivity === yesterdayStr) {
    this.currentStreak += 1;
  } else {
    this.currentStreak = 1;
  }
  
  if (this.currentStreak > this.longestStreak) {
    this.longestStreak = this.currentStreak;
  }
  
  this.lastActivityDate = today;
  await this.save();
  return this;
};

Progress.prototype.addBadge = async function(badge) {
  if (!this.badges.find(b => b.id === badge.id)) {
    this.badges.push({
      ...badge,
      earnedAt: new Date()
    });
    await this.save();
  }
  return this;
};

Progress.prototype.updateSkillProgress = async function(skill, progress) {
  this.skillProgress[skill] = {
    ...this.skillProgress[skill],
    ...progress,
    lastUpdated: new Date()
  };
  await this.save();
  return this;
};

module.exports = Progress; 