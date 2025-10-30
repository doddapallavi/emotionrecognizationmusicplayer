// Sample music data for the emotion recognition music player
// Run this script to populate the database with sample music
// Now includes songs in multiple languages for global appeal

const sampleMusic = [
  // ENGLISH SONGS
  {
    title: "Happy Days",
    artist: "Joyful Beats",
    emotion: "happy",
    genre: "Pop",
    duration: 180,
    filePath: "/music/happy-days.mp3",
    fileSize: 4200000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "English"
    },
    tags: ["upbeat", "cheerful", "pop", "english"],
    mood: {
      energy: 0.8,
      valence: 0.9,
      tempo: 130
    },
    description: "An upbeat and cheerful song perfect for happy moments"
  },
  {
    title: "Sunshine Smile",
    artist: "Bright Melodies",
    emotion: "happy",
    genre: "Pop",
    duration: 210,
    filePath: "/music/sunshine-smile.mp3",
    fileSize: 5000000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "English"
    },
    tags: ["radiant", "positive", "pop", "english"],
    mood: {
      energy: 0.7,
      valence: 0.8,
      tempo: 125
    },
    description: "Radiant and positive vibes to lift your spirits"
  },
  {
    title: "Rainy Night",
    artist: "Melancholy Sounds",
    emotion: "sad",
    genre: "Ambient",
    duration: 240,
    filePath: "/music/rainy-night.mp3",
    fileSize: 5500000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "English"
    },
    tags: ["gentle", "soothing", "ambient", "english"],
    mood: {
      energy: 0.3,
      valence: 0.2,
      tempo: 80
    },
    description: "Gentle and soothing music for sad moments"
  },
  {
    title: "Rage Against",
    artist: "Thunder Rock",
    emotion: "angry",
    genre: "Rock",
    duration: 165,
    filePath: "/music/rage-against.mp3",
    fileSize: 3800000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "English"
    },
    tags: ["intense", "rock", "angry", "english"],
    mood: {
      energy: 0.9,
      valence: 0.1,
      tempo: 160
    },
    description: "Intense rock music for angry emotions"
  },
  {
    title: "Dark Shadows",
    artist: "Horror Sounds",
    emotion: "fear",
    genre: "Ambient",
    duration: 225,
    filePath: "/music/dark-shadows.mp3",
    fileSize: 5200000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "English"
    },
    tags: ["eerie", "ambient", "horror", "english"],
    mood: {
      energy: 0.2,
      valence: 0.1,
      tempo: 70
    },
    description: "Eerie ambient music for fearful moments"
  },

  // SPANISH SONGS
  {
    title: "Días Felices",
    artist: "Ritmos Alegres",
    emotion: "happy",
    genre: "Latin Pop",
    duration: 195,
    filePath: "/music/dias-felices.mp3",
    fileSize: 4500000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Spanish"
    },
    tags: ["alegre", "latin", "pop", "spanish"],
    mood: {
      energy: 0.8,
      valence: 0.9,
      tempo: 135
    },
    description: "Canción alegre y animada perfecta para momentos felices"
  },
  {
    title: "Noche Triste",
    artist: "Sonidos Melancólicos",
    emotion: "sad",
    genre: "Flamenco",
    duration: 220,
    filePath: "/music/noche-triste.mp3",
    fileSize: 5100000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Spanish"
    },
    tags: ["melancólico", "flamenco", "triste", "spanish"],
    mood: {
      energy: 0.4,
      valence: 0.2,
      tempo: 90
    },
    description: "Música flamenca melancólica para momentos tristes"
  },
  {
    title: "Furia Incontrolable",
    artist: "Tormenta Rock",
    emotion: "angry",
    genre: "Metal",
    duration: 175,
    filePath: "/music/furia-incontrolable.mp3",
    fileSize: 4000000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Spanish"
    },
    tags: ["furioso", "metal", "intenso", "spanish"],
    mood: {
      energy: 0.95,
      valence: 0.05,
      tempo: 170
    },
    description: "Metal furioso para canalizar la ira"
  },

  // FRENCH SONGS
  {
    title: "Jours Heureux",
    artist: "Mélodies Joyeuses",
    emotion: "happy",
    genre: "Chanson",
    duration: 200,
    filePath: "/music/jours-heureux.mp3",
    fileSize: 4600000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "French"
    },
    tags: ["joyeux", "chanson", "français", "french"],
    mood: {
      energy: 0.7,
      valence: 0.8,
      tempo: 120
    },
    description: "Chanson joyeuse et optimiste pour des moments heureux"
  },
  {
    title: "Nuit de Peur",
    artist: "Sons Étranges",
    emotion: "fear",
    genre: "Electronic",
    duration: 210,
    filePath: "/music/nuit-peur.mp3",
    fileSize: 4800000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "French"
    },
    tags: ["étrange", "électronique", "peur", "french"],
    mood: {
      energy: 0.3,
      valence: 0.1,
      tempo: 85
    },
    description: "Musique électronique étrange pour moments de peur"
  },

  // HINDI SONGS
  {
    title: "खुशी के गीत",
    artist: "आनंद की धुनें",
    emotion: "happy",
    genre: "Bollywood",
    duration: 225,
    filePath: "/music/khushi-ke-geet.mp3",
    fileSize: 5200000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Hindi"
    },
    tags: ["खुशी", "बॉलीवुड", "हिंदी", "hindi"],
    mood: {
      energy: 0.8,
      valence: 0.9,
      tempo: 140
    },
    description: "खुशी भरे बॉलीवुड गाने खुशनुमा पलों के लिए"
  },
  {
    title: "दुख की रात",
    artist: "उदास स्वर",
    emotion: "sad",
    genre: "Ghazal",
    duration: 260,
    filePath: "/music/dukh-ki-raat.mp3",
    fileSize: 6000000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Hindi"
    },
    tags: ["उदास", "ग़ज़ल", "हिंदी", "hindi"],
    mood: {
      energy: 0.3,
      valence: 0.2,
      tempo: 75
    },
    description: "उदासी भरी ग़ज़ल दुखद पलों के लिए"
  },
  {
    title: "क्रोध की आग",
    artist: "प्रचंड ध्वनि",
    emotion: "angry",
    genre: "Rock",
    duration: 190,
    filePath: "/music/krodh-ki-aag.mp3",
    fileSize: 4400000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Hindi"
    },
    tags: ["क्रोध", "रॉक", "हिंदी", "hindi"],
    mood: {
      energy: 0.9,
      valence: 0.1,
      tempo: 155
    },
    description: "क्रोध की आग को व्यक्त करने के लिए प्रचंड रॉक"
  },

  // CHINESE SONGS
  {
    title: "快乐时光",
    artist: "欢快旋律",
    emotion: "happy",
    genre: "Mandopop",
    duration: 205,
    filePath: "/music/kuaile-shiguang.mp3",
    fileSize: 4700000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Chinese"
    },
    tags: ["快乐", "华语流行", "中文", "chinese"],
    mood: {
      energy: 0.8,
      valence: 0.9,
      tempo: 128
    },
    description: "欢快的中文流行歌曲，适合快乐时光"
  },
  {
    title: "恐惧之夜",
    artist: "神秘音效",
    emotion: "fear",
    genre: "Ambient",
    duration: 235,
    filePath: "/music/kongju-zhiye.mp3",
    fileSize: 5400000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Chinese"
    },
    tags: ["恐惧", "环境音乐", "中文", "chinese"],
    mood: {
      energy: 0.2,
      valence: 0.1,
      tempo: 65
    },
    description: "神秘的环境音乐，营造恐惧氛围"
  },

  // JAPANESE SONGS
  {
    title: "幸せな日々",
    artist: "喜びのメロディー",
    emotion: "happy",
    genre: "J-Pop",
    duration: 195,
    filePath: "/music/shiawase-na-hibi.mp3",
    fileSize: 4500000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Japanese"
    },
    tags: ["幸せ", "J-Pop", "日本語", "japanese"],
    mood: {
      energy: 0.7,
      valence: 0.8,
      tempo: 125
    },
    description: "幸せな瞬間にぴったりのJ-Popソング"
  },
  {
    title: "悲しい夜",
    artist: "憂鬱な音色",
    emotion: "sad",
    genre: "Ballad",
    duration: 245,
    filePath: "/music/kanashii-yoru.mp3",
    fileSize: 5600000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Japanese"
    },
    tags: ["悲しい", "バラード", "日本語", "japanese"],
    mood: {
      energy: 0.3,
      valence: 0.2,
      tempo: 80
    },
    description: "悲しい瞬間に寄り添うバラード"
  },

  // KOREAN SONGS
  {
    title: "행복한 날들",
    artist: "기쁨의 멜로디",
    emotion: "happy",
    genre: "K-Pop",
    duration: 210,
    filePath: "/music/haengbokhan-naldeul.mp3",
    fileSize: 4800000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Korean"
    },
    tags: ["행복", "케이팝", "한국어", "korean"],
    mood: {
      energy: 0.8,
      valence: 0.9,
      tempo: 132
    },
    description: "행복한 순간에 어울리는 케이팝 곡"
  },
  {
    title: "분노의 불꽃",
    artist: "격렬한 사운드",
    emotion: "angry",
    genre: "Rock",
    duration: 180,
    filePath: "/music/bunno-ui-bulkkoch.mp3",
    fileSize: 4100000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Korean"
    },
    tags: ["분노", "록", "한국어", "korean"],
    mood: {
      energy: 0.9,
      valence: 0.1,
      tempo: 165
    },
    description: "분노의 감정을 표현하는 격렬한 록 음악"
  },

  // ARABIC SONGS
  {
    title: "أيام سعيدة",
    artist: "ألحان الفرح",
    emotion: "happy",
    genre: "Arabic Pop",
    duration: 220,
    filePath: "/music/ayam-saida.mp3",
    fileSize: 5000000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Arabic"
    },
    tags: ["سعيد", "بوب عربي", "عربي", "arabic"],
    mood: {
      energy: 0.7,
      valence: 0.8,
      tempo: 120
    },
    description: "أغنية عربية سعيدة ومتفائلة للأوقات المبهجة"
  },
  {
    title: "ليلة الحزن",
    artist: "أصوات حزينة",
    emotion: "sad",
    genre: "Arabic Classical",
    duration: 280,
    filePath: "/music/laylat-al-huzn.mp3",
    fileSize: 6400000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Arabic"
    },
    tags: ["حزين", "كلاسيكي عربي", "عربي", "arabic"],
    mood: {
      energy: 0.3,
      valence: 0.2,
      tempo: 70
    },
    description: "موسيقى عربية كلاسيكية حزينة للأوقات الحزينة"
  },

  // PORTUGUESE SONGS
  {
    title: "Dias Felizes",
    artist: "Ritmos Alegres",
    emotion: "happy",
    genre: "Bossa Nova",
    duration: 190,
    filePath: "/music/dias-felizes-pt.mp3",
    fileSize: 4300000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Portuguese"
    },
    tags: ["alegre", "bossa nova", "português", "portuguese"],
    mood: {
      energy: 0.6,
      valence: 0.8,
      tempo: 110
    },
    description: "Bossa nova alegre para momentos felizes"
  },

  // GERMAN SONGS
  {
    title: "Glückliche Tage",
    artist: "Fröhliche Melodien",
    emotion: "happy",
    genre: "Pop",
    duration: 200,
    filePath: "/music/glueckliche-tage.mp3",
    fileSize: 4600000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "German"
    },
    tags: ["glücklich", "pop", "deutsch", "german"],
    mood: {
      energy: 0.7,
      valence: 0.8,
      tempo: 125
    },
    description: "Fröhlicher deutscher Pop für glückliche Momente"
  },
  {
    title: "Wut und Zorn",
    artist: "Metal Sturm",
    emotion: "angry",
    genre: "Metal",
    duration: 170,
    filePath: "/music/wut-und-zorn.mp3",
    fileSize: 3900000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "German"
    },
    tags: ["wütend", "metal", "deutsch", "german"],
    mood: {
      energy: 0.9,
      valence: 0.1,
      tempo: 160
    },
    description: "Deutscher Metal für wütende Emotionen"
  },

  // TELUGU SONGS
  {
    title: "ఆనంద గీతం",
    artist: "సంతోష స్వరాలు",
    emotion: "happy",
    genre: "Tollywood",
    duration: 220,
    filePath: "/music/ananda-geetham.mp3",
    fileSize: 5000000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Telugu"
    },
    tags: ["ఆనందం", "టాలీవుడ్", "తెలుగు", "telugu"],
    mood: {
      energy: 0.8,
      valence: 0.9,
      tempo: 135
    },
    description: "ఆనందకరమైన తెలుగు గీతం సంతోషకరమైన క్షణాలకు"
  },
  {
    title: "విషాద రాగం",
    artist: "దుఃఖపు ధ్వనులు",
    emotion: "sad",
    genre: "Tollywood Ballad",
    duration: 260,
    filePath: "/music/vishada-ragam.mp3",
    fileSize: 5800000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Telugu"
    },
    tags: ["విషాదం", "బాలాడ్", "తెలుగు", "telugu"],
    mood: {
      energy: 0.3,
      valence: 0.2,
      tempo: 75
    },
    description: "విషాదకరమైన తెలుగు బాలాడ్ దుఃఖకరమైన క్షణాలకు"
  },
  {
    title: "కోప జ్వాల",
    artist: "క్రోధ స్వరాలు",
    emotion: "angry",
    genre: "Tollywood Rock",
    duration: 185,
    filePath: "/music/kopa-jwala.mp3",
    fileSize: 4200000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Telugu"
    },
    tags: ["కోపం", "రాక్", "తెలుగు", "telugu"],
    mood: {
      energy: 0.9,
      valence: 0.1,
      tempo: 165
    },
    description: "కోపాన్ని వ్యక్తపరిచే తీవ్రమైన తెలుగు రాక్ గీతం"
  },
  {
    title: "భయానక రాత్రి",
    artist: "భీకర శబ్దాలు",
    emotion: "fear",
    genre: "Tollywood Ambient",
    duration: 240,
    filePath: "/music/bhayanaka-ratri.mp3",
    fileSize: 5400000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Telugu"
    },
    tags: ["భయం", "అంబియంట్", "తెలుగు", "telugu"],
    mood: {
      energy: 0.2,
      valence: 0.1,
      tempo: 70
    },
    description: "భయానక క్షణాలకు భయంకరమైన తెలుగు అంబియంట్ ట్రాక్"
  },
  {
    title: "ఆనంద లోకం",
    artist: "ప్రసన్న మంద్రం",
    emotion: "happy",
    genre: "Tollywood Pop",
    duration: 205,
    filePath: "/music/ananda-lokam.mp3",
    fileSize: 4600000,
    fileFormat: "mp3",
    metadata: {
      bitrate: 192,
      sampleRate: 44100,
      channels: 2,
      year: 2023,
      language: "Telugu"
    },
    tags: ["ఆనందం", "పాప్", "తెలుగు", "telugu"],
    mood: {
      energy: 0.7,
      valence: 0.8,
      tempo: 125
    },
    description: "ఆనందకరమైన తెలుగు పాప్ గీతం"
  }
];

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = sampleMusic;
}

// For browser use
if (typeof window !== 'undefined') {
  window.sampleMusic = sampleMusic;
}

console.log('Sample music data loaded:', sampleMusic.length, 'tracks'); 