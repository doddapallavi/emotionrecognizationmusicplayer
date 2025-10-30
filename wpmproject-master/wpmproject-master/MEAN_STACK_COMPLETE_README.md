# Emotion Recognition Music Player - MEAN Stack

A full-stack web application that uses real-time emotion recognition to recommend and play music based on your current emotional state. Built with the MEAN stack (MongoDB, Express.js, Angular, Node.js) and TensorFlow.js for emotion detection.

## 🎯 Features

### Core Features
- **Real-time Emotion Recognition**: Uses webcam and TensorFlow.js to detect 7 emotions (Happy, Sad, Angry, Fear, Surprise, Disgust, Neutral)
- **Emotion-Based Music Recommendation**: Automatically suggests music based on detected emotions
- **User Authentication**: Secure login/register system with JWT tokens
- **Session Tracking**: Records emotion detection sessions with analytics
- **Music Player**: Full-featured music player with playlist management
- **Analytics Dashboard**: Visual charts showing emotion patterns and music preferences

### Technical Features
- **MEAN Stack Architecture**: MongoDB, Express.js, Angular, Node.js
- **Real-time Webcam Processing**: TensorFlow.js with BlazeFace for face detection
- **Responsive Design**: Works on desktop and mobile devices
- **RESTful API**: Complete backend API with authentication and data management
- **Database Storage**: MongoDB for users, sessions, and music metadata

## 🏗️ Architecture

```
Frontend (Angular)
├── Authentication Components (Login/Register)
├── Dashboard Component
├── Emotion Recognition Component
├── Music Player Component
└── Analytics Component

Backend (Node.js + Express)
├── Authentication Routes
├── Emotion Session Routes
├── Music Management Routes
├── User Analytics Routes
└── MongoDB Models

Database (MongoDB)
├── Users Collection
├── Emotion Sessions Collection
└── Music Collection
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Angular CLI (`npm install -g @angular/cli`)

### 1. Clone and Setup
```bash
git clone <repository-url>
cd Music_player_with_Emotions_recognition
```

### 2. Backend Setup
```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start backend server
npm run dev
```

### 3. Frontend Setup
```bash
cd client

# Install dependencies
npm install

# Start Angular development server
ng serve
```

### 4. Access the Application
- Frontend: http://localhost:4200
- Backend API: http://localhost:5000

## 📁 Project Structure

```
Music_player_with_Emotions_recognition/
├── client/                          # Angular Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── auth/            # Login/Register components
│   │   │   │   ├── dashboard/       # Main dashboard
│   │   │   │   ├── emotion-recognition/  # Webcam emotion detection
│   │   │   │   └── music-player/    # Music player interface
│   │   │   ├── services/
│   │   │   │   └── api.service.ts   # API communication
│   │   │   └── app.routes.ts        # Routing configuration
│   │   └── main.ts                  # Application entry point
│   └── package.json
├── models/                          # MongoDB Schemas
│   ├── User.js
│   ├── EmotionSession.js
│   └── Music.js
├── routes/                          # Express.js Routes
│   ├── auth.js
│   ├── emotions.js
│   ├── music.js
│   └── users.js
├── server.js                        # Main server file
├── package.json
└── .env                            # Environment variables
```

## 🔧 Configuration

### Environment Variables (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/emotion-music-player
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=development
```

### MongoDB Collections

#### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String (hashed),
  preferences: {
    favoriteEmotions: [String],
    musicGenres: [String]
  },
  stats: {
    totalSessions: Number,
    totalDetections: Number,
    favoriteEmotion: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### Emotion Sessions Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  startTime: Date,
  endTime: Date,
  duration: Number,
  detections: [{
    emotion: String,
    confidence: Number,
    timestamp: Date
  }],
  primaryEmotion: String,
  detectionCount: Number
}
```

#### Music Collection
```javascript
{
  _id: ObjectId,
  title: String,
  artist: String,
  emotion: String,
  genre: String,
  duration: Number,
  filePath: String,
  albumArt: String,
  description: String,
  playCount: Number,
  rating: Number,
  uploadedBy: ObjectId
}
```

## 🎭 Emotion Recognition

### Supported Emotions
- **Happy** 😊 - Upbeat, cheerful music
- **Sad** 😢 - Soothing, melancholic music
- **Angry** 😠 - Intense, energetic music
- **Fear** 😨 - Calming, ambient music
- **Surprise** 😲 - Exciting, dynamic music
- **Disgust** 🤢 - Industrial, experimental music
- **Neutral** 😐 - Peaceful, meditative music

### Technical Implementation
- Uses TensorFlow.js for browser-based machine learning
- BlazeFace model for real-time face detection
- Simulated emotion detection (can be replaced with trained model)
- Real-time webcam processing with 30fps detection

## 🎵 Music Player Features

### Core Functionality
- **Emotion-Based Playlists**: Automatically generated based on detected emotions
- **Playback Controls**: Play, pause, next, previous, volume control
- **Progress Tracking**: Real-time playback progress
- **Playlist Management**: Browse and select tracks
- **Music Filtering**: Filter by emotion, genre, or search

### Music Categories
Each emotion has curated music:
- **Happy**: Pop, upbeat, cheerful songs
- **Sad**: Ambient, classical, melancholic pieces
- **Angry**: Rock, metal, intense tracks
- **Fear**: Horror, ambient, calming music
- **Surprise**: Electronic, dynamic, exciting songs
- **Disgust**: Industrial, experimental, dark music
- **Neutral**: Meditation, peaceful, zen music

## 📊 Analytics Dashboard

### Statistics Displayed
- **Total Sessions**: Number of emotion detection sessions
- **Total Detections**: Total emotion detections recorded
- **Favorite Emotion**: Most frequently detected emotion
- **Tracks Played**: Total music tracks played

### Visual Charts
- **Emotion Distribution**: Bar chart showing emotion frequency
- **Recent Sessions**: Timeline of recent emotion sessions
- **Music Preferences**: Most played music by emotion

## 🔐 Authentication & Security

### Features
- **JWT Token Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Route Protection**: Protected routes requiring authentication
- **Session Management**: Automatic token refresh and logout

### API Security
- **CORS Configuration**: Cross-origin resource sharing setup
- **Rate Limiting**: API rate limiting to prevent abuse
- **Input Validation**: Request validation and sanitization
- **Error Handling**: Comprehensive error handling and logging

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile

### Emotion Sessions
- `POST /api/emotions/start` - Start emotion session
- `POST /api/emotions/end` - End emotion session
- `POST /api/emotions/detect` - Record emotion detection
- `GET /api/emotions/sessions` - Get user sessions
- `GET /api/emotions/analytics` - Get emotion analytics

### Music Management
- `GET /api/music` - Get all music
- `GET /api/music/emotion/:emotion` - Get music by emotion
- `GET /api/music/random` - Get random music
- `GET /api/music/search` - Search music
- `POST /api/music/playback` - Record music playback
- `POST /api/music/rate` - Rate music
- `POST /api/music/upload` - Upload music file

### User Analytics
- `GET /api/users/analytics` - Get user analytics
- `GET /api/users/stats` - Get user statistics
- `PUT /api/users/profile` - Update user profile

## 🚀 Deployment

### Backend Deployment (Heroku)
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create Heroku app
heroku create your-app-name

# Add MongoDB addon
heroku addons:create mongolab

# Deploy
git push heroku main
```

### Frontend Deployment (Netlify)
```bash
# Build Angular app
ng build --prod

# Deploy to Netlify
netlify deploy --prod --dir=dist/client
```

## 🔧 Development

### Adding New Features
1. **Backend**: Add routes in `/routes/` directory
2. **Frontend**: Create components in `/client/src/app/components/`
3. **Database**: Update schemas in `/models/` directory
4. **API**: Update service methods in `/client/src/app/services/`

### Testing
```bash
# Backend tests
npm test

# Frontend tests
cd client
ng test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- TensorFlow.js for browser-based machine learning
- BlazeFace for real-time face detection
- Angular team for the amazing framework
- MongoDB for the flexible database
- Express.js for the robust backend framework

## 📞 Support

For support and questions:
- Create an issue in the repository
- Email: support@emotionmusicplayer.com
- Documentation: [Wiki](https://github.com/your-repo/wiki)

---

**Built with ❤️ using the MEAN Stack** 