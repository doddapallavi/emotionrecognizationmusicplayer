import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { EmotionDetection, EmotionSession, EmotionThresholds } from '../models/emotion.model';
import { Music } from '../models/music.model';
import { ApiService } from '../services/api.service';

@Injectable({
  providedIn: 'root'
})
export class EmotionRecognitionController {
  private modelsLoaded = false;
  private isSessionActive = false;
  private currentSession: EmotionSession | null = null;
  private detectionInterval: any = 2000; // Detection interval in milliseconds - Reduced frequency to prevent rate limiting
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private latestEmotion: string | null = null;
  private latestConfidence: number = 0;

  // Emotion thresholds - Lowered for better detection
  private emotionThresholds: EmotionThresholds = {
    happy: 0.15,
    sad: 0.15,
    angry: 0.15,
    fearful: 0.15,
    disgusted: 0.15,
    surprised: 0.15,
    neutral: 0.15
  };

  constructor(public apiService: ApiService) {}

  // Model Management - Skip frontend models, use Python TensorFlow model only
  async loadModels(): Promise<boolean> {
    try {
      console.log('🔄 Using Python TensorFlow model only - skipping frontend model loading...');
      
      // Since we're using Python backend for all emotion detection,
      // we don't need to load OpenCV.js or face-api.js models
      // The Python detector handles everything
      
      console.log('✅ Model loading skipped - using Python TensorFlow model on backend');
      this.modelsLoaded = true; // Always true since we're not loading frontend models
      return true;
    } catch (error: any) {
      console.error('❌ Error in model loading setup:', error);
      this.modelsLoaded = false;
      return false;
    }
  }

  isModelsLoaded(): boolean {
    return this.modelsLoaded;
  }

  // Session Management
  async startSession(): Promise<boolean> {
    if (!this.modelsLoaded) {
      alert('❌ Models not loaded. Please wait for models to load.');
      return false;
    }

    try {
      console.log('🔄 Testing backend connection...');
      // Test backend connection first
      const backendTest = await firstValueFrom(this.apiService.testBackend());
      console.log('✅ Backend connection successful:', backendTest);
      
      console.log('🔄 Starting public emotion session...');
      // Start public session
      const sessionData = await firstValueFrom(this.apiService.startPublicEmotionSession());
      console.log('✅ Public session started:', sessionData);
      
      this.currentSession = {
        id: sessionData.sessionId,
        userId: sessionData.userId,
        startTime: new Date(),
        emotions: [],
        statistics: {
          dominantEmotion: 'neutral',
          totalDetections: 0,
          averageConfidence: 0
        }
      };

      this.isSessionActive = true;
      // Start Python-based detector on backend and poll dominant emotion
      try {
        await firstValueFrom(this.apiService.startPythonDetector());
        console.log('🐍 Python detector started');
      } catch (e) {
        console.warn('Unable to start Python detector:', e);
      }
      this.startDetection();
      console.log('🎬 Session started successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Failed to start session:', error);
      console.error('Error status:', error.status);
      console.error('Error message:', error.message);
      
      if (error.status === 403) {
        alert('❌ Access forbidden. Please check authentication.');
      } else if (error.status === 404) {
        alert('❌ Session endpoint not found. Please check backend.');
      } else if (error.status === 500) {
        alert('❌ Server error. Please try again later.');
      } else {
        alert(`❌ Failed to start session: ${error.message || 'Unknown error'}`);
      }
      return false;
    }
  }

  async endSession(): Promise<boolean> {
    if (!this.isSessionActive || !this.currentSession) {
      return false;
    }

    try {
      this.stopDetection();
      try {
        await firstValueFrom(this.apiService.stopPythonDetector());
        console.log('🛑 Python detector stopped');
      } catch (e) {
        console.warn('Unable to stop Python detector:', e);
      }
      
      this.currentSession.endTime = new Date();
      
      // Calculate final statistics
      if (this.currentSession.emotions.length > 0) {
        const totalConfidence = this.currentSession.emotions.reduce((sum, e) => sum + e.confidence, 0);
        this.currentSession.statistics.averageConfidence = totalConfidence / this.currentSession.emotions.length;
        this.currentSession.statistics.totalDetections = this.currentSession.emotions.length;
      }

      // Save session to backend
      await firstValueFrom(this.apiService.endEmotionSession(this.currentSession));
      
      this.isSessionActive = false;
      this.currentSession = null;
      console.log('🏁 Session ended successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Failed to end session:', error);
      if (error.status === 403) {
        alert('❌ Access forbidden. Please check authentication.');
      } else if (error.status === 404) {
        alert('❌ Session endpoint not found. Please check backend.');
      } else if (error.status === 500) {
        alert('❌ Server error. Please try again later.');
      } else {
        alert('❌ Failed to end session. Please try again.');
      }
      return false;
    }
  }

  isSessionActiveStatus(): boolean {
    return this.isSessionActive;
  }

  getCurrentSession(): EmotionSession | null {
    return this.currentSession;
  }

  // Detection Logic
  private startDetection(): void {
    if (!this.video || !this.canvas) return;

    // Clear any existing interval
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
    }
    
    this.detectionInterval = setInterval(async () => {
      // Poll detection data from Python backend
      try {
        const detectionData = await firstValueFrom(this.apiService.getPythonDetections());
        if (detectionData && detectionData.running) {
          // Update latest emotion and confidence
          if (detectionData.dominant_emotion) {
            this.latestEmotion = detectionData.dominant_emotion;
            this.latestConfidence = 0.8; // Assume high confidence from Python model
          }
          
          // Draw face boxes on canvas if detections exist
          if (detectionData.detections && detectionData.detections.length > 0) {
            this.drawFaceBoxes(detectionData.detections);
          }
          
          // Update session statistics
          if (this.currentSession && detectionData.dominant_emotion) {
            const emotionDetection: any = {
              emotion: detectionData.dominant_emotion,
              confidence: this.latestConfidence,
              timestamp: new Date()
            };
            this.currentSession.emotions.push(emotionDetection);
            this.updateSessionStatistics(detectionData.dominant_emotion, this.latestConfidence);
          }
        }
      } catch (error: any) {
        // Handle rate limiting gracefully
        if (error.status === 429) {
          console.warn('⚠️ Rate limited, reducing polling frequency...');
          // Temporarily increase interval to reduce load
          clearInterval(this.detectionInterval);
          this.detectionInterval = setInterval(arguments.callee, 5000); // 5 second interval
        } else {
          console.warn('⚠️ Detection polling error:', error.message);
        }
      }
    }, this.detectionInterval);
  }

  private stopDetection(): void {
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }
  }

  private async detectEmotion(): Promise<void> {
    if (!this.video || !this.canvas || !this.currentSession || !this.modelsLoaded) {
      console.log('⚠️ Detection skipped: Missing video, canvas, session, or models not loaded');
      return;
    }
    
    try {
      // Use Face API directly; avoid OpenCV path which may be unavailable in some builds
      // Emotion detection is now handled by Python backend polling
      console.log('🔍 Emotion detection handled by Python backend');
    } catch (error) {
      console.error('❌ Error in face detection:', error);
    }
  }
  
  private async detectEmotionWithFaceAPI(): Promise<void> {
    if (!this.video || !this.canvas || !this.currentSession) {
      console.log('⚠️ Emotion detection skipped: Missing video, canvas, or session');
      return;
    }

    try {
      // Check if video is ready and has valid dimensions
      if (!this.video.readyState || this.video.readyState < 2) {
        console.log('⏳ Video not ready yet, waiting...');
        return;
      }

      if (this.video.videoWidth === 0 || this.video.videoHeight === 0) {
        console.warn('⚠️ Video dimensions are zero, video may not be fully loaded');
        console.warn('Video element:', this.video);
        console.warn('Video ready state:', this.video.readyState);
        return;
      }

      if (this.canvas.width === 0 || this.canvas.height === 0) {
        console.warn('⚠️ Canvas dimensions are zero, setting from video...');
        this.canvas.width = this.video.videoWidth || 640;
        this.canvas.height = this.video.videoHeight || 480;
        console.log(`🖼️ Canvas dimensions updated: ${this.canvas.width}x${this.canvas.height}`);
      }

      console.log('🔍 Starting emotion detection...');
      console.log(`📹 Video dimensions: ${this.video.videoWidth}x${this.video.videoHeight}`);
      console.log(`🖼️ Canvas dimensions: ${this.canvas.width}x${this.canvas.height}`);
      
      // All emotion detection is now handled by Python backend
      console.log('✅ Emotion detection delegated to Python backend');
      
    } catch (error: any) {
      console.error('❌ Error during emotion detection:', error);
      console.error('Error details:', error.message || 'Unknown error');
      console.error('Error stack:', error.stack);
    }
  }

  private processEmotions(expressions: any): any[] {
    // Ensure expressions object is valid
    if (!expressions || typeof expressions !== 'object') {
      console.error('Invalid expressions object:', expressions);
      return [];
    }
    
    // Lower thresholds to improve detection sensitivity
    const lowerThresholds: EmotionThresholds = {
      happy: 0.15,
      sad: 0.15,
      angry: 0.15,
      fearful: 0.15,
      disgusted: 0.15,
      surprised: 0.15,
      neutral: 0.15
    };
    
    const emotions = [
      { name: 'happy', confidence: expressions.happy || 0 },
      { name: 'sad', confidence: expressions.sad || 0 },
      { name: 'angry', confidence: expressions.angry || 0 },
      { name: 'fearful', confidence: expressions.fearful || 0 },
      { name: 'disgusted', confidence: expressions.disgusted || 0 },
      { name: 'surprised', confidence: expressions.surprised || 0 },
      { name: 'neutral', confidence: expressions.neutral || 0 }
    ];

    // If no emotion is above threshold, return the highest one anyway
    const sortedEmotions = emotions.sort((a, b) => b.confidence - a.confidence);
    const aboveThreshold = sortedEmotions
      .filter(e => e.confidence > lowerThresholds[e.name as keyof EmotionThresholds]);
      
    return aboveThreshold.length > 0 ? aboveThreshold : [sortedEmotions[0]];
  }

  private updateSessionStatistics(emotion: string, confidence: number): void {
    if (!this.currentSession) return;

    this.currentSession.statistics.totalDetections++;
    this.currentSession.statistics.dominantEmotion = emotion;

    // Calculate average confidence
    const currentTotalConfidence = this.currentSession.emotions.reduce((sum, e) => sum + e.confidence, 0);
    this.currentSession.statistics.averageConfidence = (currentTotalConfidence + confidence) / this.currentSession.statistics.totalDetections;
  }

  private async recordEmotionToBackend(emotionDetection: EmotionDetection): Promise<void> {
    try {
      await firstValueFrom(this.apiService.recordEmotionDetection(emotionDetection));
    } catch (error) {
      console.error('❌ Failed to record emotion to backend:', error);
    }
  }

  // Video Management
  setVideoElement(video: HTMLVideoElement): void {
    this.video = video;
    console.log('📹 Video element set:', video);
  }

  setCanvasElement(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    console.log('🖼️ Canvas element set:', canvas);
  }

  // Initialize video and canvas
  async initializeVideoCanvas(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<boolean> {
    return this.initializeVideo(video, canvas);
  }
  
  // Initialize video and canvas
  async initializeVideo(video: HTMLVideoElement, canvas: HTMLCanvasElement): Promise<boolean> {
    try {
      this.video = video;
      this.canvas = canvas;
      
      // Set initial canvas dimensions to match video container
      this.canvas.width = this.video.clientWidth || 640;
      this.canvas.height = this.video.clientHeight || 480;
      
      console.log(`🖼️ Initial canvas dimensions set to: ${this.canvas.width}x${this.canvas.height}`);
      
      // Check if models are loaded
      if (!this.modelsLoaded) {
        console.warn('⚠️ Models not loaded yet, attempting to load...');
        const modelsLoaded = await this.loadModels();
        if (!modelsLoaded) {
          console.error('❌ Failed to load models during video initialization');
          return false;
        }
      }
      
      console.log('✅ Video and canvas initialized successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Error initializing video:', error);
      console.error('Error details:', error.message || 'Unknown error');
      return false;
    }
  }

  // Camera Management
  async startCamera(): Promise<boolean> {
    if (!this.video || !this.canvas) {
      console.error('❌ Video or canvas element not initialized.');
      this.showErrorMessage('Video or canvas element not initialized.');
      return false;
    }

    if (!this.checkBrowserCompatibility()) {
      return false;
    }

    try {
      console.log('🚀 Requesting camera access...');
      
      // Request camera with specific constraints and improved settings for face detection
      console.log('📊 Setting camera constraints...');
      const constraints = { 
        video: { 
          width: { min: 320, ideal: 640, max: 1280 },
          height: { min: 240, ideal: 480, max: 720 },
          facingMode: 'user',
          frameRate: { min: 15, ideal: 30 },
          aspectRatio: { ideal: 1.33333 }, // 4:3 aspect ratio
        } 
      };
      console.log('📊 Camera constraints:', constraints);
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      console.log('📹 Camera stream obtained:', stream);
      
      // Get video tracks and log capabilities
      const videoTracks = stream.getVideoTracks();
      if (videoTracks.length > 0) {
        const capabilities = videoTracks[0].getCapabilities();
        console.log('📹 Camera capabilities:', capabilities);
        
        // Log camera capabilities but don't apply custom constraints
        // as they may not be supported across all browsers
        console.log('✅ Using default camera settings');
      }
      
      // Set video source
      this.video.srcObject = stream;
      
      // Wait for video to be ready
      return new Promise<boolean>((resolve) => {
        this.video!.onloadedmetadata = () => {
          console.log('🎥 Video metadata loaded successfully');
          console.log(`📐 Video dimensions: ${this.video!.videoWidth}x${this.video!.videoHeight}`);
          
          // Set canvas dimensions to match video
          this.canvas!.width = this.video!.videoWidth || 640;
          this.canvas!.height = this.video!.videoHeight || 480;
          
          console.log(`🖼️ Canvas dimensions set to: ${this.canvas!.width}x${this.canvas!.height}`);
          
          // Canvas dimensions set - no faceapi needed
          console.log('Canvas dimensions set for Python backend');
          
          // Add a video event listener to handle potential video size changes
          this.video!.addEventListener('resize', () => {
            console.log('📐 Video size changed, updating canvas dimensions');
            this.canvas!.width = this.video!.videoWidth || 640;
            this.canvas!.height = this.video!.videoHeight || 480;
            // Canvas dimensions updated for Python backend
            console.log('Canvas dimensions updated for Python backend');
          });
          
          // Start video playback
          this.video!.play().then(() => {
            console.log('▶️ Video playback started');
            // Start detection if session is active
            if (this.isSessionActive && this.modelsLoaded) {
              this.startDetection();
            }
            resolve(true);
          }).catch((playError) => {
            console.error('❌ Failed to start video playback:', playError);
            resolve(false);
          });
        };
        
        this.video!.onerror = (error) => {
          console.error('❌ Video error:', error);
          resolve(false);
        };
        
        // Set a timeout in case metadata never loads (reduced from 10000 to 5000)
        setTimeout(() => {
          console.warn('⚠️ Video metadata loading timeout');
          resolve(false);
        }, 5000);
      });
      
    } catch (error: any) {
      console.error('❌ Failed to start camera:', error);
      this.showErrorMessage(`Failed to start camera: ${error.message || error}. Please ensure camera permissions are granted.`);
      return false;
    }
  }

  // Music Recommendation
  async getMusicByEmotion(emotion: string): Promise<Music[]> {
    try {
      const music = await firstValueFrom(this.apiService.getMusicByEmotion(emotion));
      return music;
    } catch (error) {
      console.error('❌ Failed to get music by emotion:', error);
      return [];
    }
  }

  // Browser Compatibility
  checkBrowserCompatibility(): boolean {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('❌ Your browser does not support camera access. Please use a modern browser.');
      return false;
    }
    return true;
  }

  // Test Backend Connection
  async testBackendConnection(): Promise<boolean> {
    try {
      console.log('🧪 Testing backend connection...');
      const result = await firstValueFrom(this.apiService.testBackend());
      console.log('✅ Backend test successful:', result);
      return true;
    } catch (error: any) {
      console.error('❌ Backend test failed:', error);
      return false;
    }
  }

  // Python Detector Management
  async startPythonDetector(): Promise<boolean> {
    try {
      console.log('🐍 Starting Python emotion detector...');
      
      // First start the frontend camera so user can see the feed
      console.log('📹 Starting frontend camera...');
      const cameraStarted = await this.startCamera();
      if (!cameraStarted) {
        console.error('❌ Failed to start frontend camera');
        return false;
      }
      
      // Then start the Python backend detector
      const result = await firstValueFrom(this.apiService.startPythonDetector());
      console.log('✅ Python detector started:', result);
      
      return result.started || result.running;
    } catch (error: any) {
      console.error('❌ Failed to start Python detector:', error);
      
      // Provide specific error messages based on error type
      if (error.status === 429) {
        console.error('❌ Rate limited - too many requests. Please wait a moment and try again.');
      } else if (error.status === 500) {
        console.error('❌ Server error - Python detector may not be properly configured.');
      } else if (error.status === 0) {
        console.error('❌ Network error - cannot connect to backend server.');
      }
      
      return false;
    }
  }

  async stopPythonDetector(): Promise<boolean> {
    try {
      console.log('🛑 Stopping Python emotion detector...');
      
      // Stop the Python backend detector
      const result = await firstValueFrom(this.apiService.stopPythonDetector());
      console.log('✅ Python detector stopped:', result);
      
      // Stop the frontend camera
      console.log('📹 Stopping frontend camera...');
      this.stopCamera();
      
      return true;
    } catch (error: any) {
      console.error('❌ Failed to stop Python detector:', error);
      return false;
    }
  }

  // Camera Management
  stopCamera(): void {
    if (this.video && this.video.srcObject) {
      const stream = this.video.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => {
        track.stop();
        console.log('📹 Camera track stopped:', track.kind);
      });
      this.video.srcObject = null;
      console.log('📹 Camera stopped successfully');
    }
  }

  // Error Handling
  showErrorMessage(message: string): void {
    alert(message);
  }

  getLatestEmotion(): string | null {
    return this.latestEmotion;
  }

  getLatestConfidence(): number {
    return this.latestConfidence;
  }

  private drawFaceBoxes(detections: any[]): void {
    if (!this.canvas || !this.video) return;
    
    const context = this.canvas.getContext('2d');
    if (!context) return;
    
    // Clear canvas
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Draw video frame
    context.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
    
    // Draw face boxes
    detections.forEach(detection => {
      const { x, y, w, h, emotion, confidence } = detection;
      
      // Draw green rectangle around face
      context.strokeStyle = '#00FF00';
      context.lineWidth = 3;
      context.strokeRect(x, y, w, h);
      
      // Draw emotion label background
      context.fillStyle = 'rgba(0, 0, 0, 0.7)';
      context.fillRect(x, y - 30, Math.max(120, emotion.length * 8), 25);
      
      // Draw emotion text
      context.fillStyle = '#FFFFFF';
      context.font = 'bold 16px Arial';
      context.fillText(`${emotion} (${(confidence * 100).toFixed(0)}%)`, x + 5, y - 10);
    });
  }
}
