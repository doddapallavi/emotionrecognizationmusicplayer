import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmotionRecognitionController } from '../../controllers/emotion-recognition.controller';
import { MusicPlayerController } from '../../controllers/music-player.controller';
import { EmotionDetection, EmotionSession } from '../../models/emotion.model';
import { Music } from '../../models/music.model';

@Component({
  selector: 'app-emotion-recognition',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="emotion-container">
      <div class="video-section">
        <h2>Emotion Recognition</h2>
        
        <div class="video-container">
          <video #videoElement 
                 [class.hidden]="!isStreaming" 
                 autoplay 
                 playsinline
                 width="640" 
                 height="480">
          </video>
          
          <canvas #canvasElement 
                  [class.hidden]="!isStreaming"
                  width="640" 
                  height="480">
          </canvas>
          
          <div *ngIf="!isStreaming" class="placeholder">
            <p>Click "Start Camera" to begin emotion recognition with Python detector</p>
          </div>
          
          <!-- Face detection status overlay -->
          <div class="detection-overlay" *ngIf="isStreaming">
            <div class="detection-status" [ngClass]="{'status-detected': currentEmotion, 'status-not-detected': !currentEmotion}">
              <span *ngIf="currentEmotion">Face Detected ✓</span>
              <span *ngIf="!currentEmotion">No Face Detected - Please position yourself in front of the camera</span>
            </div>
          </div>
          
          <!-- Real-time status indicator -->
          <div class="status-indicator" *ngIf="isStreaming">
            <div class="status-item">
              <span class="status-label">Face:</span>
              <span class="status-value" [class]="'status-' + (currentEmotion ? 'detected' : 'searching')">
                {{ currentEmotion ? 'Detected' : 'Searching...' }}
              </span>
            </div>
            <div class="status-item">
              <span class="status-label">Emotion:</span>
              <span class="status-value emotion-status" [class]="'emotion-' + (currentEmotion ? currentEmotion.toLowerCase() : 'none')">
                {{ currentEmotion || 'None' }}
              </span>
            </div>
            <div class="status-item">
              <span class="status-label">Confidence:</span>
              <span class="status-value">
                {{ (confidence * 100).toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
        
        <div class="controls">
          <button 
            *ngIf="!isStreaming" 
            (click)="startCamera()" 
            class="btn btn-primary"
            [disabled]="loading">
            {{ loading ? 'Starting...' : 'Start Emotion Detector' }}
          </button>
          
          <div *ngIf="!isStreaming && !modelsLoaded" class="model-loading-message">
            <p>Loading emotion recognition models...</p>
          </div>
          
          <div *ngIf="!isStreaming && modelsLoaded" class="model-ready-message">
            <p>✅ Models loaded successfully!</p>
          </div>
          
          <button 
            *ngIf="isStreaming" 
            (click)="stopCamera()" 
            class="btn btn-danger">
            Stop Detector
          </button>
          
          <!-- Restart Detector button -->
          <button 
            *ngIf="isStreaming" 
            (click)="restartCamera()" 
            class="btn btn-secondary">
            Restart Detector
          </button>
          
          <button 
            *ngIf="isStreaming" 
            (click)="startSession()" 
            class="btn btn-success"
            [disabled]="sessionActive">
            {{ sessionActive ? 'Session Active' : 'Start Session' }}
          </button>
          
          <button 
            *ngIf="isStreaming" 
            (click)="endSession()" 
            class="btn btn-warning">
            End Session
          </button>
          
          <!-- Debug button -->
          <button 
            *ngIf="isStreaming" 
            (click)="debugEmotionDetection()" 
            class="btn btn-info">
            Debug Detection
          </button>
        </div>
        
        <!-- Troubleshooting Tips -->
        <div *ngIf="isStreaming && !currentEmotion" class="troubleshooting-tips">
          <h4>Troubleshooting Tips:</h4>
          <ul>
            <li>Make sure your face is clearly visible in the Python detector window</li>
            <li>Ensure you have good lighting on your face</li>
            <li>Try moving closer to the camera</li>
            <li>Adjust your position to face the camera directly</li>
            <li>If problems persist, try the "Restart Detector" button</li>
            <li>Check that the Python detector window is open and running</li>
          </ul>
        </div>
        
        <!-- Model loading status -->
        <div *ngIf="!modelsLoaded" class="model-status">
          <div class="loading-spinner"></div>
          <p>Loading emotion recognition models...</p>
          <button (click)="retryModelLoading()" class="btn btn-secondary">
            Retry Loading
          </button>
        </div>
        
        <!-- Error message -->
        <div *ngIf="errorMessage" class="error-message">
          <p>{{ errorMessage }}</p>
          <button (click)="clearError()" class="btn btn-secondary">Clear Error</button>
        </div>
      </div>
      
      <!-- Session Statistics -->
      <div *ngIf="sessionActive && currentSession" class="session-stats">
        <h3>Session Statistics</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">Duration:</span>
            <span class="stat-value">{{ getSessionDuration() }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Detections:</span>
            <span class="stat-value">{{ currentSession.statistics.totalDetections }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Dominant Emotion:</span>
            <span class="stat-value">{{ currentSession.statistics.dominantEmotion }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Avg Confidence:</span>
            <span class="stat-value">{{ (currentSession.statistics.averageConfidence * 100).toFixed(1) }}%</span>
          </div>
        </div>
      </div>
      
      <!-- Music Recommendations -->
      <div *ngIf="currentEmotion && musicRecommendations.length > 0" class="music-section">
        <h3>Music Recommendations for {{ currentEmotion }}</h3>
        <div class="music-grid">
          <div *ngFor="let music of musicRecommendations" class="music-card">
            <h4>{{ music.title }}</h4>
            <p>{{ music.artist }} - {{ music.genre }}</p>
            <button (click)="playMusic(music)" class="btn btn-primary">
              Play
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./emotion-recognition.component.scss']
})
export class EmotionRecognitionComponent implements OnInit, OnDestroy {
  @ViewChild('videoElement', { static: false }) videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement', { static: false }) canvasElement!: ElementRef<HTMLCanvasElement>;

  // View properties (MVC - View)
  isStreaming = false;
  loading = false;
  errorMessage = '';
  currentSession: EmotionSession | null = null;
  musicRecommendations: Music[] = [];

  // Enhanced session tracking
  sessionStats: any = null;
  detectionHistory: any[] = [];
  sessionId: string | null = null;
  sessionDuration: number = 0;

  // Private properties
  private stream: MediaStream | null = null;
  private statsInterval: any = null;

  constructor(
    private emotionController: EmotionRecognitionController,
    private musicController: MusicPlayerController
  ) {}

  ngOnInit(): void {
    this.checkBrowserCompatibility();
    this.loadModels();
  }

  ngOnDestroy(): void {
    this.stopStatsPolling();
    this.stopCamera();
    this.musicController.destroy();
  }

  // Model Management (delegated to Controller)
  async loadModels(): Promise<void> {
    this.loading = true;
    try {
      const success = await this.emotionController.loadModels();
      if (!success) {
        this.errorMessage = 'Failed to load emotion recognition models. Please refresh the page.';
      }
    } catch (error) {
      this.errorMessage = 'Error loading models: ' + error;
    } finally {
      this.loading = false;
    }
  }

  // Getters for controller state
  get modelsLoaded(): boolean {
    return this.emotionController.isModelsLoaded();
  }

  get sessionActive(): boolean {
    return this.emotionController.isSessionActiveStatus();
  }

  get currentEmotion(): string {
    return this.emotionController.getLatestEmotion() || '';
  }

  get confidence(): number {
    return this.emotionController.getLatestConfidence();
  }

  // Enhanced session statistics getters
  get sessionEmotionCounts(): any {
    return this.sessionStats?.emotionCounts || {};
  }

  get dominantEmotion(): string {
    return this.sessionStats?.dominantEmotion || 'none';
  }

  get averageConfidence(): number {
    return this.sessionStats?.averageConfidence || 0;
  }

  get totalDetections(): number {
    return this.sessionStats?.totalDetections || 0;
  }

  async retryModelLoading(): Promise<void> {
    this.errorMessage = '';
    await this.loadModels();
  }

  // Camera Management (View logic)
  async startCamera(): Promise<void> {
    try {
      console.log('🚀 Starting Python emotion detector...');
      this.loading = true;
      this.errorMessage = '';
      
      // Initialize video and canvas elements first
      if (this.videoElement && this.canvasElement) {
        console.log('📹 Initializing video and canvas elements...');
        const videoInitialized = await this.emotionController.initializeVideoCanvas(
          this.videoElement.nativeElement, 
          this.canvasElement.nativeElement
        );
        
        if (!videoInitialized) {
          throw new Error('Failed to initialize video and canvas elements');
        }
        console.log('✅ Video and canvas elements initialized successfully');
      } else {
        throw new Error('Video or canvas elements not found in DOM');
      }
      
      // Retry mechanism with exponential backoff
      let retries = 3;
      let delay = 1000; // Start with 1 second delay
      
      while (retries > 0) {
        try {
          const detectorStarted = await this.emotionController.startPythonDetector();
          
          if (detectorStarted) {
            console.log('✅ Python emotion detector started successfully');
            this.isStreaming = true;
            
            // Wait a bit for detector to initialize, then start session
            setTimeout(async () => {
              console.log('⏳ Starting emotion session...');
              await this.startSession();
              
              // Start polling for session stats
              this.startStatsPolling();
            }, 2000);
            
            return; // Success, exit the retry loop
          } else {
            throw new Error('Detector failed to start');
          }
        } catch (error: any) {
          retries--;
          
          if (error.status === 429 && retries > 0) {
            console.warn(`⚠️ Rate limited, retrying in ${delay}ms... (${retries} retries left)`);
            this.errorMessage = `Rate limited, retrying... (${retries} retries left)`;
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2; // Exponential backoff
          } else {
            throw error; // Re-throw if not rate limited or no retries left
          }
        }
      }
      
      // If we get here, all retries failed
      console.error('❌ Failed to start Python emotion detector after retries');
      this.errorMessage = 'Failed to start emotion detector after multiple attempts. Please check if Python and required dependencies are installed.';
      
    } catch (error: any) {
      console.error('❌ Error starting emotion detector:', error);
      this.errorMessage = `Error starting emotion detector: ${error.message || 'Unknown error'}`;
    } finally {
      this.loading = false;
    }
  }

  async stopCamera(): Promise<void> {
    try {
      // Stop stats polling first
      this.stopStatsPolling();
      
      // Stop the Python emotion detector
      await this.emotionController.stopPythonDetector();
      this.isStreaming = false;
      
      // Clear session data
      this.sessionStats = null;
      this.detectionHistory = [];
      this.sessionId = null;
      this.sessionDuration = 0;
      
      console.log('✅ Python emotion detector stopped');
    } catch (error: any) {
      console.error('❌ Error stopping emotion detector:', error);
      this.isStreaming = false;
    }
  }
  
  // Restart emotion detector to fix detection issues
  async restartCamera(): Promise<void> {
    console.log('🔄 Restarting emotion detector...');
    await this.stopCamera();
    
    // Short delay to ensure detector is fully stopped
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Restart detector
    await this.startCamera();
    console.log('✅ Emotion detector restarted');
  }

  // Session Management (delegated to Controller)
  async startSession(): Promise<void> {
    if (!this.isStreaming) {
      alert('❌ Please start camera first');
      return;
    }

    try {
      console.log('🎬 Starting emotion recognition session...');
      const sessionStarted = await this.emotionController.startSession();
      
      if (sessionStarted) {
        console.log('✅ Session started successfully');
        this.currentSession = this.emotionController.getCurrentSession();
      } else {
        console.error('❌ Failed to start session');
        alert('Failed to start session. Please check backend connection.');
      }
    } catch (error: any) {
      console.error('❌ Error starting session:', error);
      alert(`Error starting session: ${error.message || 'Unknown error'}`);
    }
  }

  async endSession(): Promise<void> {
    try {
      const success = await this.emotionController.endSession();
      if (success) {
        this.currentSession = null;
        this.errorMessage = '';
      }
    } catch (error) {
      this.errorMessage = 'Failed to end session: ' + error;
    }
  }

  // Music Management (delegated to Controller)
  async playMusic(music: Music): Promise<void> {
    this.musicController.setCurrentMusic(music);
    this.musicController.play();
  }

  // Utility Methods (View logic)
  checkBrowserCompatibility(): void {
    if (!this.emotionController.checkBrowserCompatibility()) {
      this.errorMessage = 'Browser not compatible with camera access.';
    }
  }

  clearError(): void {
    this.errorMessage = '';
  }

  getSessionDuration(): string {
    if (!this.currentSession) return '00:00';
    
    const start = new Date(this.currentSession.startTime);
    const end = this.currentSession.endTime || new Date();
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000);
    
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  // Enhanced session management methods
  
  async fetchSessionStats(): Promise<void> {
    try {
      const stats = await this.emotionController.apiService.getSessionStats().toPromise();
      if (stats && stats.success) {
        this.sessionStats = stats;
        this.sessionId = stats.sessionId;
        this.sessionDuration = stats.duration || 0;
      }
    } catch (error) {
      console.warn('Failed to fetch session stats:', error);
    }
  }

  async fetchDetectionHistory(): Promise<void> {
    try {
      const history = await this.emotionController.apiService.getDetectionHistory(10).toPromise();
      if (history && history.success) {
        this.detectionHistory = history.history || [];
      }
    } catch (error) {
      console.warn('Failed to fetch detection history:', error);
    }
  }

  startStatsPolling(): void {
    // Poll session stats every 3 seconds
    this.statsInterval = setInterval(async () => {
      if (this.isStreaming) {
        await this.fetchSessionStats();
        await this.fetchDetectionHistory();
      }
    }, 3000);
  }

  stopStatsPolling(): void {
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
      this.statsInterval = null;
    }
  }

  // Debug method
  debugEmotionDetection(): void {
    console.log('Current session:', this.currentSession);
    console.log('Models loaded:', this.modelsLoaded);
    console.log('Session active:', this.emotionController.isSessionActiveStatus());
  }
}