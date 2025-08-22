import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  Star, 
  Award, 
  Target, 
  TrendingUp,
  Calendar,
  Filter
} from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Achievements = () => {
  const { progress, loading } = useProgress();
  const [filter, setFilter] = useState('all');

  const achievementCategories = {
    all: { label: 'All Achievements', icon: Trophy },
    streak: { label: 'Streak Badges', icon: Calendar },
    test: { label: 'Test Achievements', icon: Target },
    skill: { label: 'Skill Mastery', icon: TrendingUp },
    special: { label: 'Special Awards', icon: Award }
  };

  const getAchievementIcon = (type) => {
    switch (type) {
      case 'streak': return '🔥';
      case 'test': return '📝';
      case 'skill': return '⚡';
      case 'special': return '🏆';
      default: return '🎖️';
    }
  };

  const getAchievementColor = (type) => {
    switch (type) {
      case 'streak': return 'bg-orange-100 text-orange-800';
      case 'test': return 'bg-blue-100 text-blue-800';
      case 'skill': return 'bg-green-100 text-green-800';
      case 'special': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAchievements = progress?.achievements?.filter(achievement => {
    if (filter === 'all') return true;
    return achievement.type === filter;
  }) || [];

  const filteredBadges = progress?.badges?.filter(badge => {
    if (filter === 'all') return true;
    return badge.type === filter;
  }) || [];

  if (loading) {
    return <LoadingSpinner text="Loading achievements..." />;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Achievements</h1>
        <p className="text-gray-600">Celebrate your milestones and track your progress</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
              <Trophy className="text-white" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Achievements</p>
              <p className="text-2xl font-bold text-gray-900">
                {(progress?.achievements?.length || 0) + (progress?.badges?.length || 0)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-lg flex items-center justify-center">
              <Star className="text-white" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Points</p>
              <p className="text-2xl font-bold text-gray-900">{progress?.totalPoints || 0}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-teal-500 rounded-lg flex items-center justify-center">
              <Target className="text-white" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Current Level</p>
              <p className="text-2xl font-bold text-gray-900">{progress?.level || 1}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-pink-500 rounded-lg flex items-center justify-center">
              <Calendar className="text-white" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Current Streak</p>
              <p className="text-2xl font-bold text-gray-900">{progress?.currentStreak || 0} days</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-wrap gap-3">
          {Object.entries(achievementCategories).map(([key, category]) => {
            const IconComponent = category.icon;
            return (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  filter === key
                    ? 'bg-blue-100 text-blue-700 border-2 border-blue-300'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <IconComponent size={16} />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Achievements */}
        {filteredAchievements.map((achievement, index) => (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-2xl">
                {getAchievementIcon(achievement.type)}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{achievement.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{achievement.description}</p>
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${getAchievementColor(achievement.type)}`}>
                {achievement.type}
              </span>
              {achievement.points > 0 && (
                <div className="mt-3 flex items-center justify-center space-x-1 text-sm text-gray-500">
                  <Star size={14} className="text-yellow-500" />
                  <span>{achievement.points} points</span>
                </div>
              )}
              {achievement.earnedAt && (
                <div className="mt-2 text-xs text-gray-400">
                  Earned {new Date(achievement.earnedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {/* Badges */}
        {filteredBadges.map((badge, index) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (filteredAchievements.length + index) * 0.1 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-2xl">
                {getAchievementIcon(badge.type)}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{badge.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{badge.description}</p>
              <span className={`px-3 py-1 text-xs font-medium rounded-full ${getAchievementColor(badge.type)}`}>
                {badge.type}
              </span>
              {badge.points > 0 && (
                <div className="mt-3 flex items-center justify-center space-x-1 text-sm text-gray-500">
                  <Star size={14} className="text-yellow-500" />
                  <span>{badge.points} points</span>
                </div>
              )}
              {badge.earnedAt && (
                <div className="mt-2 text-xs text-gray-400">
                  Earned {new Date(badge.earnedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty state */}
      {filteredAchievements.length === 0 && filteredBadges.length === 0 && (
        <div className="text-center py-12">
          <Trophy size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No achievements yet</h3>
          <p className="text-gray-600">
            {filter === 'all' 
              ? "Start completing tests and building streaks to earn achievements!"
              : `No ${achievementCategories[filter]?.label.toLowerCase()} yet. Keep working towards your goals!`
            }
          </p>
        </div>
      )}

      {/* Progress to next level */}
      {progress && (
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress to Next Level</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Level {progress.level}</span>
              <span className="text-gray-600">Level {progress.level + 1}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, (progress.experience % 1000) / 10)}%` }}
              ></div>
            </div>
            <div className="text-center text-sm text-gray-600">
              {progress.experience % 1000} / 1000 XP to next level
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Achievements; 