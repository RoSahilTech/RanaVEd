import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Target, 
  Award, 
  Clock, 
  Zap,
  BookOpen,
  Briefcase,
  Star,
  Trophy,
  Flame
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { progress, refreshProgress } = useProgress();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [recResponse] = await Promise.all([
          axios.get('/api/ai/recommendations'),
          refreshProgress()
        ]);
        
        setRecommendations(recResponse.data);
      } catch (error) {
        console.error('Dashboard data fetch error:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [refreshProgress]);

  const getLevelProgress = () => {
    if (!progress) return 0;
    const currentExp = progress.experience;
    const levelExp = progress.level * 1000;
    const prevLevelExp = (progress.level - 1) * 1000;
    return ((currentExp - prevLevelExp) / (levelExp - prevLevelExp)) * 100;
  };

  const getEagleMessage = () => {
    if (!progress) return "Welcome to your career journey!";
    
    const streak = progress.currentStreak;
    const level = progress.level;
    
    if (streak >= 7) return "🔥 Amazing streak! You're on fire!";
    if (streak >= 3) return "🚀 Great momentum! Keep it up!";
    if (level >= 5) return "⭐ You're becoming a career expert!";
    if (level >= 2) return "📈 Nice progress! You're growing!";
    
    return "🦅 Ready to soar? Let's start your journey!";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user?.firstName}! 👋
            </h1>
            <p className="text-blue-100 text-lg">
              {getEagleMessage()}
            </p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{progress?.level || 1}</div>
            <div className="text-blue-100">Level</div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Experience Points</p>
              <p className="text-2xl font-bold text-gray-900">
                {progress?.experience || 0}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Current Streak</p>
              <p className="text-2xl font-bold text-gray-900">
                {progress?.currentStreak || 0} days
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <Flame className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Tests Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {progress?.testsCompleted || 0}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Target className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Achievements</p>
              <p className="text-2xl font-bold text-gray-900">
                {progress?.achievements?.length || 0}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Trophy className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Progress Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Level Progress */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Star className="h-5 w-5 text-yellow-500 mr-2" />
            Level Progress
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Level {progress?.level || 1}</span>
                <span>{Math.round(getLevelProgress())}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${getLevelProgress()}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                />
              </div>
            </div>
            <p className="text-sm text-gray-600">
              {progress?.experience || 0} / {(progress?.level || 1) * 1000} XP
            </p>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Zap className="h-5 w-5 text-blue-500 mr-2" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              <BookOpen className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium">Take Test</span>
            </button>
            <button className="flex items-center justify-center p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
              <Briefcase className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-sm font-medium">Find Jobs</span>
            </button>
            <button className="flex items-center justify-center p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
              <Award className="h-5 w-5 text-purple-600 mr-2" />
              <span className="text-sm font-medium">Achievements</span>
            </button>
            <button className="flex items-center justify-center p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">
              <Clock className="h-5 w-5 text-orange-600 mr-2" />
              <span className="text-sm font-medium">Study Time</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-xl p-6 shadow-sm border"
        >
          <h3 className="text-lg font-semibold mb-4">Recommended for You</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.slice(0, 3).map((rec, index) => (
              <div key={index} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                <h4 className="font-semibold text-gray-900 mb-2">{rec.title}</h4>
                <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {rec.confidence ? `${Math.round(rec.confidence * 100)}% match` : 'Recommended'}
                  </span>
                  <button className="text-blue-600 text-sm hover:underline">
                    Learn More
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-white rounded-xl p-6 shadow-sm border"
      >
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {progress?.achievements?.slice(-3).map((achievement, index) => (
            <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                <Award className="h-4 w-4 text-yellow-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{achievement.title || 'Achievement Unlocked'}</p>
                <p className="text-sm text-gray-600">
                  {new Date(achievement.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
          {(!progress?.achievements || progress.achievements.length === 0) && (
            <p className="text-gray-500 text-center py-4">
              No recent activity. Start your journey by taking a test!
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard; 