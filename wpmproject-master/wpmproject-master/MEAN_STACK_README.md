# 🎵 Emotion Recognition Music Player - MEAN Stack Version

A full-stack web application that uses **MongoDB, Express.js, Angular, and Node.js** to create a powerful emotion recognition music player with user management, analytics, and real-time features.

## 🏗️ **MEAN Stack Architecture**

### **M** - MongoDB (Database)
- **User Management**: Authentication, profiles, preferences
- **Emotion Sessions**: Real-time emotion detection tracking
- **Music Library**: Song metadata, play counts, ratings
- **Analytics**: User statistics, emotion trends, session data

### **E** - Express.js (Backend API)
- **RESTful APIs**: Complete CRUD operations
- **Authentication**: JWT-based security
- **File Upload**: Music file management
- **Real-time Data**: Session tracking and analytics

### **A** - Angular (Frontend)
- **Modern UI**: Responsive, component-based design
- **Real-time Updates**: Live emotion detection display
- **User Dashboard**: Analytics and statistics
- **Music Player**: Integrated audio playback

### **N** - Node.js (Runtime)
- **Server**: High-performance backend
- **WebSocket**: Real-time communication
- **File Processing**: Audio file handling
- **Security**: Rate limiting, CORS, helmet

## 🚀 **Features**

### **Core Functionality**
- ✅ **Real-time Emotion Detection** using webcam
- ✅ **Face Recognition** with TensorFlow.js
- ✅ **Emotion-Based Music Selection** (Happy, Sad, Angry, Fear)
- ✅ **User Authentication** with JWT tokens
- ✅ **Session Management** with analytics
- ✅ **Music Upload & Management**
- ✅ **Real-time Analytics** and statistics

### **Advanced Features**
- 🔐 **User Registration & Login**
- 📊 **Emotion Analytics Dashboard**
- 🎵 **Music Library Management**
- 📈 **Session History & Trends**
- ⭐ **Music Rating System**
- 🔍 **Search & Filter Capabilities**
- 📱 **Responsive Design**
- 🔄 **Real-time Updates**

## 📁 **Project Structure**

```
emotion-music-player-mean/
├── server.js                 # Main server file
├── package.json              # Dependencies
├── .env                      # Environment variables
├── models/                   # MongoDB schemas
│   ├── User.js              # User model
│   ├── EmotionSession.js    # Session tracking
│   └── Music.js             # Music library
├── routes/                   # API endpoints
│   ├── auth.js              # Authentication
│   ├── emotions.js          # Emotion detection
│   ├── music.js             # Music management
│   └── users.js             # User management
├── uploads/                  # File storage
│   └── music/               # Music files
├── client/                   # Angular frontend
│   ├── src/
│   ├── package.json
│   └── angular.json
└── docs/                     # Documentation
```

## 🛠️ **Installation & Setup**

### **Prerequisites**
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- Angular CLI (v12 or higher)

### **Backend Setup**

1. **Install Dependencies**
```bash
npm install
```

2. **Environment Configuration**
Create `.env` file:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/emotion-music-player
JWT_SECRET=your-super-secret-jwt-key
```

3. **Start MongoDB**
```bash
# Start MongoDB service
mongod
```

4. **Run Backend Server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

### **Frontend Setup**

1. **Navigate to Client Directory**
```bash
cd client
```

2. **Install Dependencies**
```bash
npm install
```

3. **Run Angular Development Server**
```bash
ng serve
```

4. **Build for Production**
```bash
ng build --prod
```

## 🗄️ **Database Models**

### **User Model**
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  firstName: String,
  lastName: String,
  preferences: {
    favoriteEmotions: [String],
    musicGenres: [String],
    autoPlay: Boolean,
    detectionSensitivity: Number
  },
  statistics: {
    totalSessions: Number,
    totalDetections: Number,
    favoriteEmotion: String,
    lastActive: Date
  }
}
```

### **EmotionSession Model**
```javascript
{
  userId: ObjectId,
  sessionId: String,
  startTime: Date,
  endTime: Date,
  duration: Number,
  emotions: [{
    emotion: String,
    confidence: Number,
    timestamp: Date,
    faceCoordinates: Object
  }],
  musicPlayed: [{
    songTitle: String,
    artist: String,
    emotion: String,
    playTime: Date
  }],
  statistics: {
    totalDetections: Number,
    emotionCounts: Object,
    dominantEmotion: String,
    averageConfidence: Number
  }
}
```

### **Music Model**
```javascript
{
  title: String,
  artist: String,
  album: String,
  emotion: String,
  genre: String,
  duration: Number,
  filePath: String,
  fileSize: Number,
  statistics: {
    playCount: Number,
    skipCount: Number,
    averageRating: Number,
    totalRatings: Number
  },
  uploadedBy: ObjectId
}
```

## 🔌 **API Endpoints**

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - User logout

### **Emotion Detection**
- `POST /api/emotions/session/start` - Start session
- `POST /api/emotions/session/end` - End session
- `POST /api/emotions/detect` - Record emotion
- `GET /api/emotions/sessions` - Get sessions
- `GET /api/emotions/analytics` - Get analytics

### **Music Management**
- `POST /api/music/upload` - Upload music
- `GET /api/music/emotion/:emotion` - Get by emotion
- `GET /api/music/random/:emotion` - Random selection
- `POST /api/music/play` - Record playback
- `POST /api/music/rate/:id` - Rate music

### **User Management**
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/stats` - Get statistics
- `GET /api/users/dashboard` - Dashboard data

## 🎯 **Key Features Explained**

### **Real-time Emotion Detection**
- Uses TensorFlow.js for face detection
- Processes webcam feed in real-time
- Stores emotion data with timestamps
- Calculates confidence scores

### **Session Management**
- Tracks user sessions with unique IDs
- Records emotion detection history
- Calculates session statistics
- Supports session export

### **Music Intelligence**
- Emotion-based music selection
- Play count tracking
- User rating system
- Genre and tag filtering

### **Analytics Dashboard**
- Emotion frequency charts
- Session duration statistics
- Music preference analysis
- Real-time data visualization

## 🔒 **Security Features**

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt encryption
- **Rate Limiting**: API request throttling
- **CORS Protection**: Cross-origin security
- **Input Validation**: Request sanitization
- **File Upload Security**: Type and size validation

## 📊 **Performance Optimizations**

- **Database Indexing**: Optimized queries
- **Caching**: Session data caching
- **Compression**: Response compression
- **Pagination**: Large dataset handling
- **Lazy Loading**: Component-based loading

## 🚀 **Deployment**

### **Local Development**
```bash
# Backend
npm run dev

# Frontend
cd client && ng serve
```

### **Production Deployment**
```bash
# Build frontend
cd client && ng build --prod

# Start production server
npm start
```

### **Docker Deployment**
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

## 🧪 **Testing**

### **API Testing**
```bash
# Test authentication
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"password123"}'

# Test emotion detection
curl -X POST http://localhost:5000/api/emotions/detect \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"emotion":"happy","confidence":0.85}'
```

## 📈 **Analytics & Insights**

The application provides comprehensive analytics:

- **User Engagement**: Session frequency and duration
- **Emotion Patterns**: Most detected emotions
- **Music Preferences**: Popular songs by emotion
- **Performance Metrics**: Detection accuracy trends
- **User Behavior**: Usage patterns and preferences

## 🔮 **Future Enhancements**

- **Machine Learning**: Improved emotion detection
- **Social Features**: User sharing and recommendations
- **Mobile App**: React Native or Flutter
- **Voice Integration**: Speech emotion recognition
- **AI Recommendations**: Personalized music suggestions
- **Multi-language Support**: Internationalization
- **Advanced Analytics**: Predictive insights

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 **License**

This project is licensed under the MIT License.

## 🆘 **Support**

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the API endpoints

---

**Transform your emotion recognition music player into a powerful, scalable web application with the MEAN stack!** 🎵✨ 