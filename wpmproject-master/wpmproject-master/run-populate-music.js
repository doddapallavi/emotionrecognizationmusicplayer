#!/usr/bin/env node

/**
 * Simple script to run the database population
 * Usage: node run-populate-music.js
 */

const populateDatabase = require('./populate-multilingual-music');

console.log('🚀 Starting multilingual music database population...');
console.log('This will add songs in multiple languages to your emotion music player.\n');

populateDatabase()
  .then(() => {
    console.log('\n✨ All done! Your emotion music player now has songs in multiple languages.');
    console.log('You can now run your application and enjoy multilingual music based on detected emotions!');
  })
  .catch((error) => {
    console.error('💥 Failed to populate database:', error.message);
    process.exit(1);
  });






