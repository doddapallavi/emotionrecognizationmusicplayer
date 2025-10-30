const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const EmotionSession = require('../models/EmotionSession');
const router = express.Router();

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Error checking admin status' });
  }
};

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      user: user.getProfile()
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, preferences, profilePicture } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Update allowed fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (profilePicture) user.profilePicture = profilePicture;
    if (preferences) {
      user.preferences = { ...user.preferences, ...preferences };
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: user.getProfile()
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case '24h':
        dateFilter = { $gte: new Date(now - 24 * 60 * 60 * 1000) };
        break;
      case '7d':
        dateFilter = { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) };
        break;
      case '30d':
        dateFilter = { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) };
        break;
      case 'all':
        dateFilter = {};
        break;
    }

    // Get emotion detection statistics
    const emotionStats = await EmotionSession.aggregate([
      { $match: { userId: req.user.userId, startTime: dateFilter } },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: '$emotions.emotion',
          count: { $sum: 1 },
          avgConfidence: { $avg: '$emotions.confidence' }
        }
      }
    ]);

    // Get session statistics
    const sessionStats = await EmotionSession.aggregate([
      { $match: { userId: req.user.userId, startTime: dateFilter } },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          totalDuration: { $sum: '$duration' },
          avgDuration: { $avg: '$duration' },
          totalDetections: { $sum: '$statistics.totalDetections' }
        }
      }
    ]);

    // Get user's current statistics
    const user = await User.findById(req.user.userId);

    res.json({
      emotionStats,
      sessionStats: sessionStats[0] || {},
      userStats: user.statistics
    });

  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      message: 'Error fetching user statistics',
      error: error.message
    });
  }
});

// Get user's emotion history
router.get('/emotions', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, emotion } = req.query;
    
    const query = { userId: req.user.userId };
    if (emotion) {
      query['emotions.emotion'] = emotion;
    }

    const sessions = await EmotionSession.find(query)
      .sort({ startTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('sessionId startTime endTime duration statistics.emotionCounts');

    const total = await EmotionSession.countDocuments(query);

    res.json({
      sessions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get emotions error:', error);
    res.status(500).json({
      message: 'Error fetching emotion history',
      error: error.message
    });
  }
});

// Get user's favorite emotions
router.get('/favorites', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Get emotion frequency from sessions
    const emotionFrequency = await EmotionSession.aggregate([
      { $match: { userId: req.user.userId } },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: '$emotions.emotion',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      preferences: user.preferences,
      emotionFrequency,
      favoriteEmotion: user.statistics.favoriteEmotion
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      message: 'Error fetching favorites',
      error: error.message
    });
  }
});

// Admin: Get all users (admin only)
router.get('/all', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// Admin: Get user by ID (admin only)
router.get('/:userId', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      user
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      message: 'Error fetching user',
      error: error.message
    });
  }
});

// Admin: Update user (admin only)
router.put('/:userId', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive, role } = req.body;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Update allowed fields
    if (typeof isActive === 'boolean') user.isActive = isActive;
    if (role && ['user', 'admin'].includes(role)) user.role = role;

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: user.getProfile()
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      message: 'Error updating user',
      error: error.message
    });
  }
});

// Admin: Delete user (admin only)
router.delete('/:userId', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Delete user's sessions
    await EmotionSession.deleteMany({ userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    res.json({
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      message: 'Error deleting user',
      error: error.message
    });
  }
});

// Get user analytics data
router.get('/analytics', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Get total sessions
    const totalSessions = await EmotionSession.countDocuments({ userId: req.user.userId });

    // Get total detections
    const sessions = await EmotionSession.find({ userId: req.user.userId });
    const totalDetections = sessions.reduce((sum, session) => sum + session.emotions.length, 0);

    // Get favorite emotion
    const emotionCounts = {};
    sessions.forEach(session => {
      session.emotions.forEach(emotion => {
        emotionCounts[emotion.emotion] = (emotionCounts[emotion.emotion] || 0) + 1;
      });
    });
    const favoriteEmotion = Object.keys(emotionCounts).reduce((a, b) => 
      emotionCounts[a] > emotionCounts[b] ? a : b, 'neutral'
    );

    // Get emotion distribution
    const emotionDistribution = Object.entries(emotionCounts).map(([emotion, count]) => ({
      emotion,
      count,
      percentage: (count / totalDetections * 100).toFixed(1)
    }));

    // Get recent sessions
    const recentSessions = await EmotionSession.find({ userId: req.user.userId })
      .sort({ startTime: -1 })
      .limit(5)
      .select('sessionId startTime duration statistics');

    res.json({
      totalSessions,
      totalDetections,
      favoriteEmotion,
      tracksPlayed: 0, // This would need to be tracked separately
      emotionDistribution,
      recentSessions
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      message: 'Error fetching analytics data',
      error: error.message
    });
  }
});

// Get user dashboard data
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Get recent sessions
    const recentSessions = await EmotionSession.find({ userId: req.user.userId })
      .sort({ startTime: -1 })
      .limit(5)
      .select('sessionId startTime duration statistics');

    // Get emotion trends for last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const emotionTrends = await EmotionSession.aggregate([
      { $match: { userId: req.user.userId, startTime: { $gte: sevenDaysAgo } } },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$emotions.timestamp' } },
            emotion: '$emotions.emotion'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    res.json({
      user: user.getProfile(),
      recentSessions,
      emotionTrends
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
});

module.exports = router; 