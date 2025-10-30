#!/usr/bin/env node

/**
 * Script to populate the database with multilingual music data
 * Run this script to add songs in different languages to your emotion music player
 */

const mongoose = require('mongoose');
const Music = require('./models/Music');
const User = require('./models/User');
const sampleMusic = require('./sample-music-data');

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/emotion-music-player';

async function populateDatabase() {
  try {
    console.log('🎵 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB successfully');

    // Find or create a default user for uploadedBy field
    let defaultUser = await User.findOne({ email: 'admin@emotionmusic.com' });
    
    if (!defaultUser) {
      console.log('👤 Creating default admin user...');
      defaultUser = new User({
        username: 'admin',
        email: 'admin@emotionmusic.com',
        password: 'admin123', // In production, this should be hashed
        firstName: 'Admin',
        lastName: 'User',
        preferences: {
          favoriteEmotions: ['happy', 'sad'],
          musicGenres: ['Pop', 'Rock', 'Classical'],
          autoPlay: true,
          detectionSensitivity: 0.7
        }
      });
      await defaultUser.save();
      console.log('✅ Default admin user created');
    }

    console.log('🎶 Starting to populate database with multilingual music...');

    // Clear existing music data (optional - comment out if you want to keep existing data)
    const existingCount = await Music.countDocuments();
    if (existingCount > 0) {
      console.log(`🗑️  Clearing ${existingCount} existing music records...`);
      await Music.deleteMany({});
      console.log('✅ Existing music records cleared');
    }

    // Add uploadedBy field to all sample music
    const musicWithUser = sampleMusic.map(song => ({
      ...song,
      uploadedBy: defaultUser._id,
      // Ensure emotion is lowercase to match schema enum
      emotion: song.emotion.toLowerCase()
    }));

    console.log(`📝 Inserting ${musicWithUser.length} multilingual songs...`);

    // Insert all songs
    const insertedMusic = await Music.insertMany(musicWithUser);
    
    console.log('✅ Successfully populated database with multilingual music!');
    console.log('\n📊 Database Statistics:');
    console.log(`   Total songs: ${insertedMusic.length}`);
    
    // Group by language
    const languageStats = {};
    insertedMusic.forEach(song => {
      const lang = song.metadata.language;
      languageStats[lang] = (languageStats[lang] || 0) + 1;
    });
    
    console.log('\n🌍 Songs by Language:');
    Object.entries(languageStats).forEach(([language, count]) => {
      console.log(`   ${language}: ${count} songs`);
    });

    // Group by emotion
    const emotionStats = {};
    insertedMusic.forEach(song => {
      const emotion = song.emotion;
      emotionStats[emotion] = (emotionStats[emotion] || 0) + 1;
    });
    
    console.log('\n😊 Songs by Emotion:');
    Object.entries(emotionStats).forEach(([emotion, count]) => {
      console.log(`   ${emotion}: ${count} songs`);
    });

    console.log('\n🎯 Sample songs by language and emotion:');
    const sampleByLang = {};
    insertedMusic.forEach(song => {
      const lang = song.metadata.language;
      if (!sampleByLang[lang]) {
        sampleByLang[lang] = [];
      }
      if (sampleByLang[lang].length < 2) {
        sampleByLang[lang].push(`${song.title} by ${song.artist} (${song.emotion})`);
      }
    });

    Object.entries(sampleByLang).forEach(([language, songs]) => {
      console.log(`\n   ${language}:`);
      songs.forEach(song => console.log(`     • ${song}`));
    });

  } catch (error) {
    console.error('❌ Error populating database:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    console.log('🎉 Database population completed!');
  }
}

// Run the script
if (require.main === module) {
  populateDatabase();
}

module.exports = populateDatabase;






