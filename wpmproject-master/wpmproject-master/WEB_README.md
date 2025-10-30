# 🎵 Emotion Recognition Music Player - Web Version

A modern web-based emotion recognition music player that detects your emotions through your webcam and plays music accordingly!

## ✨ Features

- **Real-time Emotion Detection** - Uses your webcam to detect emotions
- **Face Recognition** - Powered by TensorFlow.js and BlazeFace
- **Emotion-Based Music Selection** - Automatically selects music based on detected emotions
- **Beautiful UI** - Modern, responsive design with smooth animations
- **Emotion Tracking** - Visual charts showing emotion detection history
- **Music Controls** - Play, pause, next, previous controls
- **Cross-Platform** - Works on any modern browser

## 🚀 Quick Start

### Option 1: Using Python Server (Recommended)
```bash
python server.py
```
This will automatically open your browser to `http://localhost:8000`

### Option 2: Using Any Web Server
Simply open `index.html` in your web browser or serve the files using any web server.

## 🎯 How It Works

1. **Camera Access** - Click "Start Camera" to enable webcam
2. **Face Detection** - The app detects faces in real-time
3. **Emotion Recognition** - Analyzes facial expressions to determine emotions
4. **Music Selection** - Automatically selects appropriate music based on emotion
5. **Playback** - Plays music with emotion-specific tones

## 🎭 Supported Emotions

- **😊 Happy** - Upbeat, positive music
- **😢 Sad** - Calming, melancholic music  
- **😠 Angry** - Intense, energetic music
- **😨 Fear** - Dark, atmospheric music

## 🛠️ Technical Details

### Technologies Used
- **HTML5** - Structure and semantic markup
- **CSS3** - Modern styling with gradients and animations
- **JavaScript (ES6+)** - Interactive functionality
- **TensorFlow.js** - Machine learning in the browser
- **BlazeFace** - Real-time face detection
- **Web Audio API** - Audio generation and playback
- **MediaDevices API** - Camera access

### Browser Requirements
- Modern browser with WebRTC support
- Camera permissions enabled
- JavaScript enabled

## 📱 Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+

## 🎵 Music Features

### Current Implementation
- **Simulated Audio** - Generates emotion-specific tones
- **Playlist Display** - Shows emotion-based song suggestions
- **Music Controls** - Basic playback controls

### Future Enhancements
- Real audio file playback
- Integration with music streaming services
- Custom playlist upload
- Volume and equalizer controls

## 🔧 Customization

### Adding New Emotions
1. Update the emotion arrays in `script.js`
2. Add corresponding CSS styles  
3. Update the emotion emojis and colors
4. Add appropriate song suggestions for the new emotion

### Modifying Music Selection
Edit the `emotionSongs` object in `script.js` to change the song suggestions for each emotion.

### Styling Changes
Modify `style.css` to customize the appearance and layout.

## 🐛 Troubleshooting

### Camera Not Working
- Check browser permissions for camera access
- Ensure no other applications are using the camera
- Try refreshing the page

### Models Not Loading
- Check internet connection (models are loaded from CDN)
- Try refreshing the page
- Check browser console for errors

### Audio Not Playing
- Check browser audio permissions
- Ensure system volume is not muted
- Try clicking on the page first (some browsers require user interaction)

## 📊 Performance Tips

- Close other browser tabs to free up memory
- Ensure good lighting for better face detection
- Use a modern device for optimal performance
- Keep the browser window active for continuous detection

## 🔒 Privacy

- All processing happens locally in your browser
- No video or audio data is sent to external servers
- Camera access is only used for emotion detection
- No personal data is stored or transmitted

## 🎨 UI Features

- **Responsive Design** - Works on desktop, tablet, and mobile
- **Dark/Light Theme** - Beautiful gradient backgrounds
- **Smooth Animations** - CSS transitions and keyframes
- **Real-time Feedback** - Visual indicators for emotion detection
- **Interactive Elements** - Hover effects and button states

## 🚀 Deployment

### Local Development
```bash
python server.py
```

### Production Deployment
1. Upload files to any web hosting service
2. Ensure HTTPS is enabled for camera access
3. Configure proper CORS headers if needed

## 📝 License

This project is open source and available under the same license as the original Python version.

## 🤝 Contributing

Feel free to contribute by:
- Adding new features
- Improving the UI/UX
- Fixing bugs
- Adding more emotion categories
- Enhancing the music selection algorithm

## 📞 Support

If you encounter any issues:
1. Check the browser console for error messages
2. Ensure all files are in the same directory
3. Try using a different browser
4. Check that your device supports the required APIs

---

**Enjoy your emotion-driven music experience! 🎵✨** 