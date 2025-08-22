import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const ProgressContext = createContext();

export const ProgressProvider = ({ children }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProgress = async () => {
    if (!user) {
      setProgress(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get('/api/progress');
      setProgress(response.data.progress);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
      setProgress(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshProgress = async () => {
    await fetchProgress();
  };

  const updateProgress = async (updates) => {
    try {
      const response = await axios.put('/api/progress', updates);
      setProgress(response.data.progress);
      return response.data;
    } catch (error) {
      console.error('Failed to update progress:', error);
      throw error;
    }
  };

  const addPoints = async (points, reason = '') => {
    try {
      const response = await axios.post('/api/progress/points', { points, reason });
      setProgress(response.data.progress);
      return response.data;
    } catch (error) {
      console.error('Failed to add points:', error);
      throw error;
    }
  };

  const addAchievement = async (achievement) => {
    try {
      const response = await axios.post('/api/progress/achievements', achievement);
      setProgress(response.data.progress);
      return response.data;
    } catch (error) {
      console.error('Failed to add achievement:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchProgress();
  }, [user]);

  const value = {
    progress,
    loading,
    refreshProgress,
    updateProgress,
    addPoints,
    addAchievement
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}; 