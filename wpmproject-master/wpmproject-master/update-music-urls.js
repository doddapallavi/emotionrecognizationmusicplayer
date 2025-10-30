#!/usr/bin/env node

/**
 * Script to update music URLs in the database with working audio URLs
 * This will allow songs to actually play in the browser
 */

const mongoose = require('mongoose');
const Music = require('./models/Music');

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/emotion-music-player';

// Working audio URLs for demo purposes
const audioUrls = [
  // Happy songs
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  
  // Sad songs
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  
  // Angry songs
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  
  // Fear songs
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
  'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'
];

async function updateMusicUrls() {
  try {
    console.log('🎵 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB successfully');

    // Get all music from database
    const allMusic = await Music.find({});
    console.log(`📝 Found ${allMusic.length} songs to update`);

    if (allMusic.length === 0) {
      console.log('❌ No songs found in database. Please run the population script first.');
      return;
    }

    // Update each song with a working audio URL
    for (let i = 0; i < allMusic.length; i++) {
      const song = allMusic[i];
      const audioUrl = audioUrls[i % audioUrls.length]; // Cycle through URLs
      
      // Update the filePath to be a working URL
      song.filePath = audioUrl;
      song.metadata = song.metadata || {};
      
      await song.save();
      console.log(`✅ Updated: ${song.title} by ${song.artist} (${song.metadata.language})`);
    }

    console.log('\n🎉 Successfully updated all music URLs!');
    console.log('🎵 Songs should now be playable in the browser');

  } catch (error) {
    console.error('❌ Error updating music URLs:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the script
if (require.main === module) {
  updateMusicUrls();
}

module.exports = updateMusicUrls;






