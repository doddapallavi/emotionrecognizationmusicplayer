# 🌍 Multilingual Music Database

This document describes the multilingual music feature added to your Emotion Recognition Music Player.

## 📋 Overview

Your music player now supports songs in multiple languages, making it accessible to users worldwide. The system includes songs in 11 different languages, each categorized by emotion.

## 🌐 Supported Languages

| Language | Code | Sample Songs | Genres |
|----------|------|--------------|---------|
| **English** | `en` | Happy Days, Rage Against | Pop, Rock, Ambient |
| **Spanish** | `es` | Días Felices, Furia Incontrolable | Latin Pop, Flamenco, Metal |
| **French** | `fr` | Jours Heureux, Nuit de Peur | Chanson, Electronic |
| **Hindi** | `hi` | खुशी के गीत, क्रोध की आग | Bollywood, Ghazal, Rock |
| **Chinese** | `zh` | 快乐时光, 恐惧之夜 | Mandopop, Ambient |
| **Japanese** | `ja` | 幸せな日々, 悲しい夜 | J-Pop, Ballad |
| **Korean** | `ko` | 행복한 날들, 분노의 불꽃 | K-Pop, Rock |
| **Arabic** | `ar` | أيام سعيدة, ليلة الحزن | Arabic Pop, Classical |
| **Portuguese** | `pt` | Dias Felizes | Bossa Nova |
| **German** | `de` | Glückliche Tage, Wut und Zorn | Pop, Metal |
| **Telugu** | `te` | ఆనంద గీతం, కోప జ్వాల | Tollywood, Rock, Ballad |

## 🎭 Emotions Covered

Each language includes songs for the core emotions:

- **😊 Happy** - Upbeat, cheerful music
- **😢 Sad** - Melancholic, soothing music  
- **😠 Angry** - Intense, energetic music
- **😨 Fear** - Eerie, ambient music

## 🗄️ Database Structure

The music database uses the following structure with language information:

```javascript
{
  title: "Song Title",
  artist: "Artist Name", 
  emotion: "happy|sad|angry|fear",
  genre: "Genre Name",
  duration: 180, // seconds
  metadata: {
    language: "English", // Language name
    bitrate: 192,
    sampleRate: 44100,
    channels: 2,
    year: 2023
  },
  tags: ["tag1", "tag2", "language-code"],
  mood: {
    energy: 0.8,    // 0-1 scale
    valence: 0.9,   // 0-1 scale  
    tempo: 130      // BPM
  }
}
```

## 🚀 How to Populate Database

### Method 1: Using the Population Script

```bash
# Run the population script
node run-populate-music.js
```

### Method 2: Manual Population

```bash
# Run the detailed population script
node populate-multilingual-music.js
```

### Method 3: Using Sample Data Directly

```javascript
const sampleMusic = require('./sample-music-data');
// Use sampleMusic array in your application
```

## 📊 Database Statistics

After running the population script, you'll have:

- **Total Songs**: 29+ multilingual tracks
- **Languages**: 11 different languages
- **Emotions**: 4 core emotions per language
- **Genres**: Diverse genres including Pop, Rock, Classical, Electronic, Tollywood, etc.

## 🎵 Sample Songs by Language

### English
- Happy Days by Joyful Beats (Pop)
- Rage Against by Thunder Rock (Rock)

### Spanish  
- Días Felices by Ritmos Alegres (Latin Pop)
- Furia Incontrolable by Tormenta Rock (Metal)

### Hindi
- खुशी के गीत by आनंद की धुनें (Bollywood)
- क्रोध की आग by प्रचंड ध्वनि (Rock)

### Chinese
- 快乐时光 by 欢快旋律 (Mandopop)
- 恐惧之夜 by 神秘音效 (Ambient)

### Japanese
- 幸せな日々 by 喜びのメロディー (J-Pop)
- 悲しい夜 by 憂鬱な音色 (Ballad)

### Korean
- 행복한 날들 by 기쁨의 멜로디 (K-Pop)
- 분노의 불꽃 by 격렬한 사운드 (Rock)

### Arabic
- أيام سعيدة by ألحان الفرح (Arabic Pop)
- ليلة الحزن by أصوات حزينة (Classical)

### Portuguese
- Dias Felizes by Ritmos Alegres (Bossa Nova)

### German
- Glückliche Tage by Fröhliche Melodien (Pop)
- Wut und Zorn by Metal Sturm (Metal)

### Telugu
- ఆనంద గీతం by సంతోష స్వరాలు (Tollywood)
- కోప జ్వాల by క్రోధ స్వరాలు (Tollywood Rock)

### French
- Jours Heureux by Mélodies Joyeuses (Chanson)
- Nuit de Peur by Sons Étranges (Electronic)

## 🔧 API Usage

### Get Music by Emotion and Language

```javascript
// Get happy songs in Spanish
GET /api/music/emotion/happy?language=Spanish

// Get all sad songs
GET /api/music/emotion/sad

// Search by language
GET /api/music/search?q=spanish&language=Spanish
```

### Filter by Language in Frontend

```typescript
// Filter songs by language
const spanishHappySongs = songs.filter(song => 
  song.emotion === 'happy' && 
  song.metadata.language === 'Spanish'
);
```

## 🌟 Features

1. **Global Appeal**: Songs in 10 major world languages
2. **Cultural Diversity**: Authentic genres from each culture
3. **Emotion Mapping**: Each language covers all core emotions
4. **Rich Metadata**: Detailed mood, tempo, and cultural tags
5. **Search Support**: Search by language, emotion, or genre
6. **Scalable**: Easy to add more languages and songs

## 🔮 Future Enhancements

- Add more languages (Italian, Russian, etc.)
- Regional variations (British vs American English)
- Language detection based on user preferences
- Cultural context for emotion interpretation
- Multilingual lyrics support
- Language-specific mood characteristics

## 📝 Notes

- All song titles and artists are fictional for demo purposes
- File paths are placeholders - replace with actual audio files
- Language field is stored in metadata.language for easy querying
- Tags include both native language and English terms for search
- Mood characteristics vary by cultural musical traditions

---

**🎶 Enjoy your multilingual emotion-driven music experience!**
