const mongoose = require('mongoose');

const musicSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true,
    trim: true
  },
  album: {
    type: String,
    trim: true
  },
  emotion: {
    type: String,
    enum: ['happy', 'sad', 'angry', 'fear'],
    required: true
  },
  genre: {
    type: String,
    trim: true
  },
  duration: {
    type: Number, // in seconds
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number, // in bytes
    required: true
  },
  fileFormat: {
    type: String,
    enum: ['mp3', 'wav', 'flac', 'aac'],
    default: 'mp3'
  },
  metadata: {
    bitrate: Number,
    sampleRate: Number,
    channels: Number,
    year: Number,
    language: String
  },
  tags: [String],
  mood: {
    energy: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },
    valence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.5
    },
    tempo: {
      type: Number,
      min: 0,
      max: 200,
      default: 120
    }
  },
  statistics: {
    playCount: {
      type: Number,
      default: 0
    },
    skipCount: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalRatings: {
      type: Number,
      default: 0
    },
    lastPlayed: {
      type: Date,
      default: null
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploadDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
musicSchema.index({ emotion: 1, genre: 1 });
musicSchema.index({ title: 1, artist: 1 });
musicSchema.index({ 'statistics.playCount': -1 });
musicSchema.index({ uploadedBy: 1 });

// Virtual for formatted duration
musicSchema.virtual('formattedDuration').get(function() {
  const minutes = Math.floor(this.duration / 60);
  const seconds = this.duration % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Virtual for file size in MB
musicSchema.virtual('fileSizeMB').get(function() {
  return (this.fileSize / (1024 * 1024)).toFixed(2);
});

// Virtual for URL (used by frontend)
musicSchema.virtual('url').get(function() {
  return this.filePath;
});

// Method to increment play count
musicSchema.methods.incrementPlayCount = function() {
  this.statistics.playCount++;
  this.statistics.lastPlayed = new Date();
  return this.save();
};

// Method to add rating
musicSchema.methods.addRating = function(rating) {
  if (rating < 0 || rating > 5) {
    throw new Error('Rating must be between 0 and 5');
  }
  
  const currentTotal = this.statistics.averageRating * this.statistics.totalRatings;
  this.statistics.totalRatings++;
  this.statistics.averageRating = (currentTotal + rating) / this.statistics.totalRatings;
  
  return this.save();
};

// Static method to get music by emotion
musicSchema.statics.getByEmotion = function(emotion, limit = 10) {
  return this.find({ 
    emotion, 
    isActive: true 
  })
  .sort({ 'statistics.playCount': -1 })
  .limit(limit);
};

// Static method to get random music by emotion
musicSchema.statics.getRandomByEmotion = function(emotion) {
  return this.aggregate([
    { $match: { emotion, isActive: true } },
    { $sample: { size: 1 } }
  ]);
};

// Static method to search music
musicSchema.statics.search = function(query, emotion = null) {
  const searchQuery = {
    isActive: true,
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { artist: { $regex: query, $options: 'i' } },
      { album: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ]
  };
  
  if (emotion) {
    searchQuery.emotion = emotion;
  }
  
  return this.find(searchQuery).sort({ 'statistics.playCount': -1 });
};

module.exports = mongoose.model('Music', musicSchema); 