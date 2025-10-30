const express = require('express');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Music = require('../models/Music');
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

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/music';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp3|wav|flac|aac/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

// Upload music file
router.post('/upload', authenticateToken, upload.single('musicFile'), async (req, res) => {
  try {
    const { title, artist, album, emotion, genre, tags } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        message: 'No music file uploaded'
      });
    }

    // Get file stats
    const stats = fs.statSync(req.file.path);
    
    const music = new Music({
      title,
      artist,
      album,
      emotion,
      genre,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      duration: 0, // Would need audio processing to get actual duration
      filePath: req.file.path,
      fileSize: stats.size,
      fileFormat: path.extname(req.file.originalname).substring(1),
      uploadedBy: req.user.userId
    });

    await music.save();

    res.status(201).json({
      message: 'Music uploaded successfully',
      music: music
    });

  } catch (error) {
    console.error('Music upload error:', error);
    res.status(500).json({
      message: 'Error uploading music',
      error: error.message
    });
  }
});

// Get music by emotion
router.get('/emotion/:emotion', authenticateToken, async (req, res) => {
  try {
    const { emotion } = req.params;
    const { limit = 10, page = 1, language } = req.query;

    const query = { 
      emotion, 
      isActive: true 
    };
    if (language) {
      query['metadata.language'] = language.toLowerCase();
    }

    const music = await Music.find(query)
      .sort({ 'statistics.playCount': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('uploadedBy', 'username');

    const total = await Music.countDocuments(query);

    res.json({
      music,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get music by emotion error:', error);
    res.status(500).json({
      message: 'Error fetching music',
      error: error.message
    });
  }
});

// Get random music by emotion
router.get('/random/:emotion', authenticateToken, async (req, res) => {
  try {
    const { emotion } = req.params;
    
    const music = await Music.getRandomByEmotion(emotion);
    
    if (music.length === 0) {
      return res.status(404).json({
        message: 'No music found for this emotion'
      });
    }

    res.json({
      music: music[0]
    });

  } catch (error) {
    console.error('Get random music error:', error);
    res.status(500).json({
      message: 'Error fetching random music',
      error: error.message
    });
  }
});

// Search music
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q, emotion, limit = 20 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        message: 'Search query is required'
      });
    }

    const music = await Music.search(q, emotion);
    
    res.json({
      music: music.slice(0, limit),
      total: music.length
    });

  } catch (error) {
    console.error('Search music error:', error);
    res.status(500).json({
      message: 'Error searching music',
      error: error.message
    });
  }
});

// Record music playback
router.post('/play', authenticateToken, async (req, res) => {
  try {
    const { musicId, sessionId, emotion } = req.body;
    
    const music = await Music.findById(musicId);
    if (!music) {
      return res.status(404).json({
        message: 'Music not found'
      });
    }

    // Increment play count
    await music.incrementPlayCount();

    // Add to session if provided
    if (sessionId) {
      const session = await EmotionSession.findOne({
        sessionId,
        userId: req.user.userId,
        isActive: true
      });

      if (session) {
        session.addMusic(music.title, music.artist, emotion || music.emotion);
        await session.save();
      }
    }

    res.json({
      message: 'Playback recorded',
      music: music
    });

  } catch (error) {
    console.error('Record playback error:', error);
    res.status(500).json({
      message: 'Error recording playback',
      error: error.message
    });
  }
});

// Rate music
router.post('/rate/:musicId', authenticateToken, async (req, res) => {
  try {
    const { musicId } = req.params;
    const { rating } = req.body;
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5'
      });
    }

    const music = await Music.findById(musicId);
    if (!music) {
      return res.status(404).json({
        message: 'Music not found'
      });
    }

    await music.addRating(rating);

    res.json({
      message: 'Rating added successfully',
      music: music
    });

  } catch (error) {
    console.error('Rate music error:', error);
    res.status(500).json({
      message: 'Error adding rating',
      error: error.message
    });
  }
});

// Get user's uploaded music
router.get('/my-uploads', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const music = await Music.find({ 
      uploadedBy: req.user.userId 
    })
    .sort({ uploadDate: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const total = await Music.countDocuments({ uploadedBy: req.user.userId });

    res.json({
      music,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get uploads error:', error);
    res.status(500).json({
      message: 'Error fetching uploads',
      error: error.message
    });
  }
});

// Get music statistics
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

    // Get play count by emotion
    const emotionStats = await Music.aggregate([
      { $match: { isActive: true, 'statistics.lastPlayed': dateFilter } },
      {
        $group: {
          _id: '$emotion',
          totalPlays: { $sum: '$statistics.playCount' },
          avgRating: { $avg: '$statistics.averageRating' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get top played music
    const topMusic = await Music.find({ isActive: true })
      .sort({ 'statistics.playCount': -1 })
      .limit(10)
      .select('title artist emotion statistics.playCount');

    res.json({
      emotionStats,
      topMusic
    });

  } catch (error) {
    console.error('Music stats error:', error);
    res.status(500).json({
      message: 'Error fetching music statistics',
      error: error.message
    });
  }
});

// Delete music (only by uploader or admin)
router.delete('/:musicId', authenticateToken, async (req, res) => {
  try {
    const { musicId } = req.params;
    
    const music = await Music.findById(musicId);
    if (!music) {
      return res.status(404).json({
        message: 'Music not found'
      });
    }

    // Check if user is uploader or admin
    if (music.uploadedBy.toString() !== req.user.userId) {
      return res.status(403).json({
        message: 'Not authorized to delete this music'
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(music.filePath)) {
      fs.unlinkSync(music.filePath);
    }

    await Music.findByIdAndDelete(musicId);

    res.json({
      message: 'Music deleted successfully'
    });

  } catch (error) {
    console.error('Delete music error:', error);
    res.status(500).json({
      message: 'Error deleting music',
      error: error.message
    });
  }
});

module.exports = router; 