import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Home,
  BookOpen,
  Briefcase,
  Trophy,
  User,
  BarChart3,
  MessageCircle,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    {
      path: '/',
      icon: Home,
      label: 'Dashboard',
      description: 'Overview & Progress'
    },
    {
      path: '/tests',
      icon: BookOpen,
      label: 'Interactive Tests',
      description: 'Take assessments'
    },
    {
      path: '/opportunities',
      icon: Briefcase,
      label: 'Opportunity Hub',
      description: 'Jobs & Internships'
    },
    {
      path: '/achievements',
      icon: Trophy,
      label: 'Achievements',
      description: 'Badges & Milestones'
    },
    {
      path: '/profile',
      icon: User,
      label: 'Profile',
      description: 'Personal settings'
    },
    {
      path: '/analytics',
      icon: BarChart3,
      label: 'Analytics',
      description: 'Performance insights'
    },
    {
      path: '/mentorship',
      icon: MessageCircle,
      label: 'Mentorship',
      description: 'AI Chatbot'
    }
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-lg">🦅</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Career Guide</h1>
            <p className="text-xs text-gray-500">AI-Powered Learning</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center w-full"
            >
              <item.icon 
                size={20} 
                className="mr-3 flex-shrink-0" 
              />
              <div className="flex-1">
                <div className="font-medium">{item.label}</div>
                <div className="text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.description}
                </div>
              </div>
            </motion.div>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-gray-200">
        <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
          <Settings size={20} className="mr-3" />
          Settings
        </button>
      </div>
    </div>
  );
};

export default Sidebar; 