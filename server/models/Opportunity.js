const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    index: true
  },
  company: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['internship', 'full-time', 'part-time', 'contract', 'hackathon', 'competition', 'fellowship'],
    required: true
  },
  category: {
    type: String,
    enum: ['technology', 'finance', 'healthcare', 'education', 'marketing', 'design', 'research', 'other'],
    required: true
  },
  location: {
    type: String,
    required: true,
    index: true
  },
  isRemote: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    type: [String],
    default: []
  },
  skills: {
    type: [String],
    default: [],
    index: true
  },
  benefits: {
    type: [String],
    default: []
  },
  salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    period: {
      type: String,
      enum: ['hourly', 'daily', 'weekly', 'monthly', 'yearly'],
      default: 'monthly'
    }
  },
  duration: {
    type: String,
    default: null
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  applicationDeadline: {
    type: Date,
    required: true
  },
  applicationUrl: {
    type: String,
    required: true
  },
  companyLogo: {
    type: String,
    default: null
  },
  companyWebsite: {
    type: String,
    default: null
  },
  contactEmail: {
    type: String,
    default: null
  },
  tags: {
    type: [String],
    default: [],
    index: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'intermediate'
  },
  experienceLevel: {
    type: String,
    enum: ['entry', 'junior', 'mid', 'senior', 'lead'],
    default: 'entry'
  },
  educationLevel: {
    type: String,
    enum: ['high-school', 'bachelor', 'master', 'phd', 'any'],
    default: 'any'
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  views: {
    type: Number,
    default: 0
  },
  applications: {
    type: Number,
    default: 0
  },
  source: {
    type: String,
    enum: ['manual', 'indeed', 'linkedin', 'internshala', 'angel-list', 'other'],
    default: 'manual'
  },
  sourceId: {
    type: String,
    default: null
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes for better query performance
opportunitySchema.index({ 
  title: 'text', 
  description: 'text', 
  company: 'text',
  skills: 'text',
  tags: 'text'
});

opportunitySchema.index({ 
  type: 1, 
  category: 1, 
  location: 1, 
  isActive: 1 
});

opportunitySchema.index({ 
  applicationDeadline: 1, 
  isActive: 1 
});

// Instance methods
opportunitySchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

opportunitySchema.methods.incrementApplications = function() {
  this.applications += 1;
  return this.save();
};

// Static methods
opportunitySchema.statics.findBySkills = function(skills, limit = 20) {
  return this.find({
    skills: { $in: skills },
    isActive: true,
    applicationDeadline: { $gte: new Date() }
  })
  .sort({ applicationDeadline: 1 })
  .limit(limit);
};

opportunitySchema.statics.findByLocation = function(location, limit = 20) {
  return this.find({
    $or: [
      { location: { $regex: location, $options: 'i' } },
      { isRemote: true }
    ],
    isActive: true,
    applicationDeadline: { $gte: new Date() }
  })
  .sort({ applicationDeadline: 1 })
  .limit(limit);
};

opportunitySchema.statics.getTrending = function(limit = 10) {
  return this.aggregate([
    {
      $match: {
        isActive: true,
        applicationDeadline: { $gte: new Date() }
      }
    },
    {
      $addFields: {
        score: {
          $add: [
            { $multiply: ['$views', 0.1] },
            { $multiply: ['$applications', 1] }
          ]
        }
      }
    },
    {
      $sort: { score: -1 }
    },
    {
      $limit: limit
    }
  ]);
};

module.exports = mongoose.model('Opportunity', opportunitySchema); 