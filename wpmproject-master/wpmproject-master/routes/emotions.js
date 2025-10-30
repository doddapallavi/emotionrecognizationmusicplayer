const express = require('express');
const jwt = require('jsonwebtoken');
const EmotionSession = require('../models/EmotionSession');
const User = require('../models/User');
const router = express.Router();
const mongoose = require('mongoose'); // Added missing import
const { spawn } = require('child_process');
const path = require('path');

// Enhanced Python detector manager with better state tracking
let pythonProc = null;
let pythonRunning = false;
let latestDetectionData = null;
let lastUpdateTs = null;
let detectionHistory = []; // Store recent detection results
let sessionId = null;
let startTime = null;

function resetPythonState() {
  pythonProc = null;
  pythonRunning = false;
  latestDetectionData = null;
  lastUpdateTs = null;
  detectionHistory = [];
  sessionId = null;
  startTime = null;
}

async function startPythonDetector() {
  if (pythonRunning) {
    return { started: false, message: 'Detector already running' };
  }
  
  try {
    // Generate session ID and track start time
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    startTime = new Date();
    
    const scriptPath = path.resolve(process.cwd(), 'emotion_counter.py');
    const pythonCmd = process.env.PYTHON || 'python';
    
    console.log(`Starting Python detector: ${pythonCmd} ${scriptPath} --api`);
    
    pythonProc = spawn(pythonCmd, [scriptPath, '--api'], { 
      stdio: ['ignore', 'pipe', 'pipe'],
      cwd: process.cwd()
    });
    
    console.log('Python process spawned:', pythonProc ? 'Yes' : 'No');
    console.log('Python process PID:', pythonProc ? pythonProc.pid : 'None');
    
    if (!pythonProc) {
      throw new Error('Failed to spawn Python process');
    }
    
    // Wait a moment for the process to initialize
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check if process is still alive
    if (!pythonProc || pythonProc.killed) {
      throw new Error('Python process died immediately after spawn');
    }
    
    // Set up event handlers immediately after spawn
    try {
      pythonProc.stdout.on('data', (data) => {
        const lines = data.toString().split('\n');
        for (const line of lines) {
          if (line.trim()) {
            try {
              const detectionData = JSON.parse(line);
              
              // Add session metadata
              detectionData.sessionId = sessionId;
              detectionData.serverTimestamp = new Date();
              detectionData.duration = startTime ? (new Date() - startTime) / 1000 : 0;
              
              // Store latest detection
              latestDetectionData = detectionData;
              lastUpdateTs = new Date();
              
              // Add to history (keep last 50 detections)
              detectionHistory.push(detectionData);
              if (detectionHistory.length > 50) {
                detectionHistory.shift();
              }
              
              console.log(`[${sessionId}] Emotion detected:`, detectionData.dominant_emotion, 
                         `(confidence: ${detectionData.detections?.[0]?.confidence?.toFixed(2) || 'N/A'})`);
            } catch (e) {
              // Skip non-JSON lines (like print statements)
              console.log('Python output:', line);
            }
          }
        }
      });

      pythonProc.stderr.on('data', (data) => {
        console.error('Python stderr:', data.toString());
      });

      pythonProc.on('error', (error) => {
        console.error('Python process error:', error);
        pythonRunning = false;
        pythonProc = null;
      });

      pythonProc.on('exit', (code) => {
        console.log(`Python process exited with code: ${code}`);
        pythonRunning = false;
        pythonProc = null;
      });
    } catch (handlerError) {
      console.error('Error setting up Python process handlers:', handlerError);
      throw new Error(`Failed to set up process handlers: ${handlerError.message}`);
    }

    // Set running state after setting up handlers
    pythonRunning = true;
    resetPythonState();

    console.log('Python detector setup complete, running:', pythonRunning);
    
    // Check if process is still alive after a short delay
    setTimeout(() => {
      if (pythonProc && !pythonProc.killed) {
        console.log('Python process is still alive after 2 seconds');
      } else {
        console.log('Python process died within 2 seconds');
        pythonRunning = false;
      }
    }, 2000);
    
    return { started: true, running: pythonRunning };
  } catch (error) {
    console.error('Error starting Python detector:', error);
    pythonRunning = false;
    pythonProc = null;
    return { started: false, error: error.message };
  }
}

function stopPythonDetector() {
  if (pythonProc) {
    try {
      pythonProc.kill('SIGTERM');
    } catch (_) {}
  }
  pythonProc = null;
  pythonRunning = false;
  return { stopped: true };
}

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Public test route - no authentication required
router.post('/test', async (req, res) => {
  try {
    res.json({
      message: 'Backend is working! Emotion recognition API is accessible.',
      timestamp: new Date(),
      status: 'success'
    });
  } catch (error) {
    console.error('Test route error:', error);
    res.status(500).json({
      message: 'Test route failed',
      error: error.message
    });
  }
});

// Python detector controls (public for local use)
router.post('/python/start', async (req, res) => {
  try {
    const result = await startPythonDetector();
    res.json({ running: pythonRunning, ...result });
  } catch (e) {
    res.status(500).json({ message: 'Failed to start Python detector', error: e.message });
  }
});

router.post('/python/stop', async (req, res) => {
  try {
    const result = stopPythonDetector();
    res.json({ running: pythonRunning, ...result });
  } catch (e) {
    res.status(500).json({ message: 'Failed to stop Python detector', error: e.message });
  }
});

router.get('/python/status', async (req, res) => {
  res.json({ 
    running: pythonRunning, 
    latestDetectionData, 
    lastUpdateTs 
  });
});

router.get('/python/detections', async (req, res) => {
  res.json({ 
    running: pythonRunning,
    detections: latestDetectionData?.detections || [],
    dominant_emotion: latestDetectionData?.dominant_emotion || null,
    total_detections: latestDetectionData?.total_detections || 0,
    timestamp: latestDetectionData?.timestamp || null,
    lastUpdateTs 
  });
});

router.get('/python/dominant', async (req, res) => {
  const dominant = latestDetectionData?.dominant_emotion || null;
  const count = latestDetectionData?.total_detections || 0;
  res.json({ 
    dominant, 
    count, 
    running: pythonRunning, 
    detections: latestDetectionData?.detections || [],
    lastUpdateTs 
  });
});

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

// Enhanced API endpoints for better integration

// Get detection history
router.get('/python/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const recentHistory = detectionHistory.slice(-limit);
    
    res.json({
      success: true,
      sessionId: sessionId,
      startTime: startTime,
      duration: startTime ? (new Date() - startTime) / 1000 : 0,
      totalDetections: detectionHistory.length,
      history: recentHistory
    });
  } catch (error) {
    console.error('Error getting detection history:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving detection history',
      error: error.message
    });
  }
});

// Get session statistics
router.get('/python/session-stats', async (req, res) => {
  try {
    if (!pythonRunning || !sessionId) {
      return res.json({
        success: false,
        message: 'No active session'
      });
    }

    // Calculate statistics from detection history
    const emotionCounts = {};
    let totalDetections = 0;
    let totalConfidence = 0;

    detectionHistory.forEach(detection => {
      if (detection.dominant_emotion) {
        emotionCounts[detection.dominant_emotion] = (emotionCounts[detection.dominant_emotion] || 0) + 1;
        totalDetections++;
      }
      
      if (detection.detections && detection.detections.length > 0) {
        totalConfidence += detection.detections[0].confidence || 0;
      }
    });

    const averageConfidence = totalDetections > 0 ? totalConfidence / totalDetections : 0;
    const dominantEmotion = Object.keys(emotionCounts).reduce((a, b) => 
      emotionCounts[a] > emotionCounts[b] ? a : b, 'none'
    );

    res.json({
      success: true,
      sessionId: sessionId,
      startTime: startTime,
      duration: startTime ? (new Date() - startTime) / 1000 : 0,
      totalDetections: totalDetections,
      dominantEmotion: dominantEmotion,
      averageConfidence: averageConfidence,
      emotionCounts: emotionCounts,
      isRunning: pythonRunning
    });
  } catch (error) {
    console.error('Error getting session stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving session statistics',
      error: error.message
    });
  }
});

// Reset detection session
router.post('/python/reset', async (req, res) => {
  try {
    if (pythonRunning) {
      return res.status(400).json({
        success: false,
        message: 'Cannot reset while detector is running. Stop detector first.'
      });
    }

    resetPythonState();
    
    res.json({
      success: true,
      message: 'Detection session reset successfully'
    });
  } catch (error) {
    console.error('Error resetting session:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting session',
      error: error.message
    });
  }
});

// Start new emotion detection session (PUBLIC - for testing)
router.post('/session/start/public', async (req, res) => {
  try {
    const { deviceInfo } = req.body;
    
    // Generate unique session ID
    const sessionId = `public_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create a temporary session with valid schema values
    const session = new EmotionSession({
      userId: new mongoose.Types.ObjectId(), // Generate a valid ObjectId
      sessionId,
      deviceInfo: deviceInfo || {},
      isActive: true,
      statistics: {
        totalDetections: 0,
        emotionCounts: {
          happy: 0,
          sad: 0,
          angry: 0,
          fear: 0
        },
        dominantEmotion: 'happy', // Set a valid default instead of null
        averageConfidence: 0,
        songsPlayed: 0
      }
    });

    await session.save();

    res.status(201).json({
      message: 'Public session started successfully',
      sessionId,
      session: session
    });

  } catch (error) {
    console.error('Public session start error:', error);
    res.status(500).json({
      message: 'Error starting public session',
      error: error.message
    });
  }
});

// Start new emotion detection session
router.post('/session/start', authenticateToken, async (req, res) => {
  try {
    const { deviceInfo } = req.body;
    
    // Generate unique session ID
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const session = new EmotionSession({
      userId: req.user.userId,
      sessionId,
      deviceInfo: deviceInfo || {}
    });

    await session.save();

    // Update user statistics
    const user = await User.findById(req.user.userId);
    if (user) {
      user.statistics.totalSessions++;
      await user.save();
    }

    res.status(201).json({
      message: 'Session started successfully',
      sessionId,
      session: session
    });

  } catch (error) {
    console.error('Session start error:', error);
    res.status(500).json({
      message: 'Error starting session',
      error: error.message
    });
  }
});

// End emotion detection session
router.post('/session/end', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.body;
    
    const session = await EmotionSession.findOne({
      sessionId,
      userId: req.user.userId,
      isActive: true
    });

    if (!session) {
      return res.status(404).json({
        message: 'Session not found or already ended'
      });
    }

    session.endSession();
    await session.save();

    res.json({
      message: 'Session ended successfully',
      session: session
    });

  } catch (error) {
    console.error('Session end error:', error);
    res.status(500).json({
      message: 'Error ending session',
      error: error.message
    });
  }
});

// Add emotion detection to session
router.post('/detect', authenticateToken, async (req, res) => {
  try {
    const { sessionId, emotion, confidence, faceCoordinates } = req.body;
    
    const session = await EmotionSession.findOne({
      sessionId,
      userId: req.user.userId,
      isActive: true
    });

    if (!session) {
      return res.status(404).json({
        message: 'Active session not found'
      });
    }

    // Add emotion detection
    session.addEmotion(emotion, confidence, faceCoordinates);
    await session.save();

    // Update user statistics
    const user = await User.findById(req.user.userId);
    if (user) {
      user.updateStats(emotion);
      await user.save();
    }

    res.json({
      message: 'Emotion detection recorded',
      emotion,
      confidence,
      sessionStats: session.statistics
    });

  } catch (error) {
    console.error('Emotion detection error:', error);
    res.status(500).json({
      message: 'Error recording emotion detection',
      error: error.message
    });
  }
});

// Get user's emotion sessions
router.get('/sessions', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, emotion } = req.query;
    
    const query = { userId: req.user.userId };
    if (emotion) {
      query['emotions.emotion'] = emotion;
    }

    const sessions = await EmotionSession.find(query)
      .sort({ startTime: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('userId', 'username firstName lastName');

    const total = await EmotionSession.countDocuments(query);

    res.json({
      sessions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });

  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      message: 'Error fetching sessions',
      error: error.message
    });
  }
});

// Get specific session details
router.get('/session/:sessionId', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await EmotionSession.findOne({
      sessionId,
      userId: req.user.userId
    }).populate('userId', 'username firstName lastName');

    if (!session) {
      return res.status(404).json({
        message: 'Session not found'
      });
    }

    res.json({
      session
    });

  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({
      message: 'Error fetching session',
      error: error.message
    });
  }
});

// Get user emotion analytics
router.get('/analytics', authenticateToken, async (req, res) => {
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

    // Get emotion counts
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

    // Get daily emotion trends
    const dailyTrends = await EmotionSession.aggregate([
      { $match: { userId: req.user.userId, startTime: dateFilter } },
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
      {
        $group: {
          _id: '$_id.date',
          emotions: {
            $push: {
              emotion: '$_id.emotion',
              count: '$count'
            }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      emotionStats,
      sessionStats: sessionStats[0] || {},
      dailyTrends
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      message: 'Error fetching analytics',
      error: error.message
    });
  }
});

// Get real-time emotion data (for WebSocket)
router.get('/realtime/:sessionId', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await EmotionSession.findOne({
      sessionId,
      userId: req.user.userId,
      isActive: true
    });

    if (!session) {
      return res.status(404).json({
        message: 'Active session not found'
      });
    }

    // Get recent emotions (last 10)
    const recentEmotions = session.emotions.slice(-10);

    res.json({
      sessionId,
      recentEmotions,
      totalDetections: session.statistics.totalDetections,
      emotionCounts: session.statistics.emotionCounts
    });

  } catch (error) {
    console.error('Real-time data error:', error);
    res.status(500).json({
      message: 'Error fetching real-time data',
      error: error.message
    });
  }
});

// Export session data
router.get('/export/:sessionId', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await EmotionSession.findOne({
      sessionId,
      userId: req.user.userId
    });

    if (!session) {
      return res.status(404).json({
        message: 'Session not found'
      });
    }

    // Format data for export
    const exportData = {
      sessionId: session.sessionId,
      startTime: session.startTime,
      endTime: session.endTime,
      duration: session.duration,
      statistics: session.statistics,
      emotions: session.emotions.map(e => ({
        emotion: e.emotion,
        confidence: e.confidence,
        timestamp: e.timestamp
      })),
      musicPlayed: session.musicPlayed
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=session_${sessionId}.json`);
    res.json(exportData);

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      message: 'Error exporting session data',
      error: error.message
    });
  }
});

module.exports = router; 