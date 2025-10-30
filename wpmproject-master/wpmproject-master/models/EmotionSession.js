const mongoose = require('mongoose');

const emotionSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },
  endTime: {
    type: Date,
    default: null
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  emotions: [{
    emotion: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'fear'],
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 1
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    faceCoordinates: {
      x: Number,
      y: Number,
      width: Number,
      height: Number
    }
  }],
  musicPlayed: [{
    songTitle: String,
    artist: String,
    emotion: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'fear']
    },
    playTime: Date,
    duration: Number // in seconds
  }],
  statistics: {
    totalDetections: {
      type: Number,
      default: 0
    },
    emotionCounts: {
      happy: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
      fear: { type: Number, default: 0 }
    },
    dominantEmotion: {
      type: String,
      enum: ['happy', 'sad', 'angry', 'fear'],
      default: null
    },
    averageConfidence: {
      type: Number,
      default: 0
    },
    songsPlayed: {
      type: Number,
      default: 0
    }
  },
  deviceInfo: {
    userAgent: String,
    screenResolution: String,
    cameraResolution: String,
    platform: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Calculate session statistics
emotionSessionSchema.methods.calculateStats = function() {
  if (this.emotions.length === 0) return;

  // Count emotions
  const emotionCounts = {};
  let totalConfidence = 0;
  
  this.emotions.forEach(emotion => {
    emotionCounts[emotion.emotion] = (emotionCounts[emotion.emotion] || 0) + 1;
    totalConfidence += emotion.confidence;
  });

  // Find dominant emotion
  let dominantEmotion = null;
  let maxCount = 0;
  
  Object.keys(emotionCounts).forEach(emotion => {
    if (emotionCounts[emotion] > maxCount) {
      maxCount = emotionCounts[emotion];
      dominantEmotion = emotion;
    }
  });

  // Update statistics
  this.statistics = {
    totalDetections: this.emotions.length,
    emotionCounts: emotionCounts,
    dominantEmotion: dominantEmotion,
    averageConfidence: totalConfidence / this.emotions.length,
    songsPlayed: this.musicPlayed.length
  };
};

// End session
emotionSessionSchema.methods.endSession = function() {
  this.endTime = new Date();
  this.duration = (this.endTime - this.startTime) / 1000; // Convert to seconds
  this.isActive = false;
  this.calculateStats();
};

// Add emotion detection
emotionSessionSchema.methods.addEmotion = function(emotion, confidence, faceCoordinates = null) {
  this.emotions.push({
    emotion,
    confidence,
    timestamp: new Date(),
    faceCoordinates
  });
  
  // Update emotion counts
  if (!this.statistics.emotionCounts[emotion]) {
    this.statistics.emotionCounts[emotion] = 0;
  }
  this.statistics.emotionCounts[emotion]++;
  this.statistics.totalDetections++;
};

// Add music played
emotionSessionSchema.methods.addMusic = function(songTitle, artist, emotion) {
  this.musicPlayed.push({
    songTitle,
    artist,
    emotion,
    playTime: new Date()
  });
  this.statistics.songsPlayed++;
};

// Index for better query performance
emotionSessionSchema.index({ userId: 1, startTime: -1 });
emotionSessionSchema.index({ sessionId: 1 });
emotionSessionSchema.index({ 'emotions.timestamp': -1 });

module.exports = mongoose.model('EmotionSession', emotionSessionSchema); 