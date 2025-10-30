import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EmotionRecognitionComponent } from '../emotion-recognition/emotion-recognition.component';
import { MusicPlayerComponent } from '../music-player/music-player.component';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, EmotionRecognitionComponent, MusicPlayerComponent],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="header-content">
          <h1>Emotion Recognition Music Player</h1>
          <div class="user-info" *ngIf="user">
            <span>Welcome, {{ user.name }}</span>
            <button (click)="logout()" class="logout-btn">Logout</button>
          </div>
        </div>
      </header>
      
      <nav class="dashboard-nav">
        <button 
          (click)="setActiveTab('emotion')" 
          class="nav-btn"
          [class.active]="activeTab === 'emotion'">
          🎭 Emotion Recognition
        </button>
        <button 
          (click)="setActiveTab('music')" 
          class="nav-btn"
          [class.active]="activeTab === 'music'">
          🎵 Music Player
        </button>
        <button 
          (click)="setActiveTab('analytics')" 
          class="nav-btn"
          [class.active]="activeTab === 'analytics'">
          📊 Analytics
        </button>
      </nav>
      
      <main class="dashboard-main">
        <div class="tab-content" [ngClass]="'tab-' + activeTab">
          
          <!-- Emotion Recognition Tab -->
          <div *ngIf="activeTab === 'emotion'" class="emotion-tab">
            <app-emotion-recognition>
            </app-emotion-recognition>
          </div>
          
          <!-- Music Player Tab -->
          <div *ngIf="activeTab === 'music'" class="music-tab">
            <app-music-player>
            </app-music-player>
          </div>
          
          <!-- Analytics Tab -->
          <div *ngIf="activeTab === 'analytics'" class="analytics-tab">
            <div class="analytics-container">
              <h2>Your Emotion & Music Analytics</h2>
              
              <div class="stats-grid">
                <div class="stat-card">
                  <h3>Total Sessions</h3>
                  <div class="stat-value">{{ analytics.totalSessions }}</div>
                </div>
                
                <div class="stat-card">
                  <h3>Total Detections</h3>
                  <div class="stat-value">{{ analytics.totalDetections }}</div>
                </div>
                
                <div class="stat-card">
                  <h3>Favorite Emotion</h3>
                  <div class="stat-value">{{ analytics.favoriteEmotion }}</div>
                </div>
                
                <div class="stat-card">
                  <h3>Tracks Played</h3>
                  <div class="stat-value">{{ analytics.tracksPlayed }}</div>
                </div>
              </div>
              
              <div class="charts-section">
                <div class="chart-container">
                  <h3>Emotion Distribution</h3>
                  <div class="emotion-chart">
                    <div 
                      *ngFor="let emotion of analytics.emotionDistribution" 
                      class="emotion-bar"
                      [style.height.%]="emotion.percentage">
                      <span class="emotion-label">{{ emotion.emotion }}</span>
                      <span class="emotion-count">{{ emotion.count }}</span>
                    </div>
                  </div>
                </div>
                
                <div class="chart-container">
                  <h3>Recent Sessions</h3>
                  <div class="sessions-list">
                    <div 
                      *ngFor="let session of analytics.recentSessions" 
                      class="session-item">
                      <div class="session-date">
                        {{ session.date | date:'MMM dd, yyyy' }}
                      </div>
                      <div class="session-duration">
                        {{ session.duration }}s
                      </div>
                      <div class="session-emotion">
                        {{ session.primaryEmotion }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }
    
    .dashboard-header {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      padding: 1rem 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .header-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .dashboard-header h1 {
      color: white;
      margin: 0;
      font-size: 1.8rem;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      color: white;
    }
    
    .logout-btn {
      padding: 0.5rem 1rem;
      border: 1px solid rgba(255, 255, 255, 0.3);
      background: transparent;
      color: white;
      border-radius: 5px;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .logout-btn:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    
    .dashboard-nav {
      background: white;
      padding: 1rem 0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    
    .dashboard-nav {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      gap: 1rem;
    }
    
    .nav-btn {
      padding: 0.75rem 1.5rem;
      border: none;
      background: transparent;
      color: #666;
      border-radius: 5px;
      cursor: pointer;
      transition: all 0.3s;
      font-size: 1rem;
    }
    
    .nav-btn:hover {
      background: #f8f9fa;
    }
    
    .nav-btn.active {
      background: #667eea;
      color: white;
    }
    
    .dashboard-main {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem;
    }
    
    .tab-content {
      background: white;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      overflow: hidden;
    }
    
    .emotion-tab, .music-tab {
      padding: 0;
    }
    
    .analytics-tab {
      padding: 2rem;
    }
    
    .analytics-container h2 {
      text-align: center;
      margin-bottom: 2rem;
      color: #333;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }
    
    .stat-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem;
      border-radius: 15px;
      text-align: center;
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    
    .stat-card h3 {
      margin: 0 0 1rem 0;
      font-size: 1rem;
      opacity: 0.9;
    }
    
    .stat-value {
      font-size: 2.5rem;
      font-weight: bold;
    }
    
    .charts-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
    }
    
    .chart-container {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 10px;
    }
    
    .chart-container h3 {
      margin: 0 0 1rem 0;
      color: #333;
    }
    
    .emotion-chart {
      display: flex;
      align-items: end;
      gap: 0.5rem;
      height: 200px;
    }
    
    .emotion-bar {
      flex: 1;
      background: linear-gradient(to top, #667eea, #764ba2);
      border-radius: 5px 5px 0 0;
      position: relative;
      min-width: 40px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      align-items: center;
      padding-bottom: 0.5rem;
      color: white;
      font-size: 0.8rem;
    }
    
    .emotion-label {
      font-weight: bold;
      margin-bottom: 0.25rem;
    }
    
    .emotion-count {
      opacity: 0.8;
    }
    
    .sessions-list {
      max-height: 300px;
      overflow-y: auto;
    }
    
    .session-item {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem;
      border-bottom: 1px solid #eee;
    }
    
    .session-item:last-child {
      border-bottom: none;
    }
    
    .session-date {
      font-weight: 500;
    }
    
    .session-duration {
      color: #666;
    }
    
    .session-emotion {
      padding: 0.25rem 0.5rem;
      background: #667eea;
      color: white;
      border-radius: 10px;
      font-size: 0.8rem;
    }
    
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }
      
      .dashboard-nav {
        flex-direction: column;
      }
      
      .charts-section {
        grid-template-columns: 1fr;
      }
      
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  activeTab = 'emotion';
  user: any = null;
  analytics = {
    totalSessions: 0,
    totalDetections: 0,
    favoriteEmotion: 'Neutral',
    tracksPlayed: 0,
    emotionDistribution: [] as Array<{emotion: string, count: number, percentage: number}>,
    recentSessions: [] as Array<{date: Date, duration: number, primaryEmotion: string}>
  };

  constructor(
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkAuth();
    this.loadAnalytics();
  }

  checkAuth() {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      this.router.navigate(['/login']);
      return;
    }
    
    try {
      this.user = JSON.parse(userStr);
    } catch (error) {
      this.router.navigate(['/login']);
    }
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  loadAnalytics() {
    // Load user analytics from backend
    this.api.getUserAnalytics().subscribe({
      next: (data) => {
        this.analytics = {
          totalSessions: data.totalSessions || 0,
          totalDetections: data.totalDetections || 0,
          favoriteEmotion: data.favoriteEmotion || 'Neutral',
          tracksPlayed: data.tracksPlayed || 0,
          emotionDistribution: data.emotionDistribution || [],
          recentSessions: data.recentSessions || []
        };
      },
      error: (error) => {
        console.error('Error loading analytics:', error);
        // Set default values
        this.analytics = {
          totalSessions: 5,
          totalDetections: 150,
          favoriteEmotion: 'Happy',
          tracksPlayed: 25,
          emotionDistribution: [
            { emotion: 'Happy', count: 45, percentage: 30 },
            { emotion: 'Sad', count: 30, percentage: 20 },
            { emotion: 'Angry', count: 20, percentage: 13 },
            { emotion: 'Fear', count: 15, percentage: 10 },
            { emotion: 'Surprise', count: 25, percentage: 17 },
            { emotion: 'Disgust', count: 10, percentage: 7 },
            { emotion: 'Neutral', count: 5, percentage: 3 }
          ],
          recentSessions: [
            { date: new Date(), duration: 300, primaryEmotion: 'Happy' },
            { date: new Date(Date.now() - 86400000), duration: 240, primaryEmotion: 'Sad' },
            { date: new Date(Date.now() - 172800000), duration: 180, primaryEmotion: 'Angry' }
          ]
        };
      }
    });
  }
} 