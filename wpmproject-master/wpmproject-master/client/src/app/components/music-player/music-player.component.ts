import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MusicPlayerController } from '../../controllers/music-player.controller';
import { Music } from '../../models/music.model';
import { ApiService } from '../../services/api.service';

interface EmotionCategory {
  name: string;
  emoji: string;
  songs: Music[];
  expanded: boolean;
}

interface LanguageFlag {
  [key: string]: string;
}

@Component({
  selector: 'app-music-player',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="music-player-container">
      <div class="player-header">
        <h2>🎵 Music Player</h2>
        <p *ngIf="!currentMusic">Select a song from the emotion categories below to start playing</p>
      </div>

      <!-- Current Track Display -->
      <div *ngIf="currentMusic" class="current-track">
        <div class="track-info">
          <h3>{{ currentMusic.title }}</h3>
          <p class="artist">{{ currentMusic.artist }}</p>
          <p class="genre">{{ currentMusic.genre }}</p>
          <div class="track-meta">
            <span class="language-flag">{{ getLanguageFlag(currentMusic.metadata?.language) }}</span>
            <span class="language-name">{{ currentMusic.metadata?.language || 'Unknown' }}</span>
            <span class="emotion-tag">{{ getEmotionEmoji(currentMusic.emotion) }} {{ currentMusic.emotion }}</span>
          </div>
        </div>
        
        <div class="track-controls">
          <button (click)="previousTrack()" class="btn btn-secondary">
            ⏮ Previous
          </button>
          <button (click)="togglePlayPause()" class="btn btn-primary">
            {{ isPlaying ? '⏸ Pause' : '▶ Play' }}
          </button>
          <button (click)="nextTrack()" class="btn btn-secondary">
            Next ⏭
          </button>
        </div>
      </div>

      <!-- Progress Bar -->
      <div *ngIf="currentMusic" class="progress-section">
        <div class="time-display">
          <span>{{ formatTime(currentTime) }}</span>
          <span>{{ formatTime(duration) }}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="progressPercentage"></div>
          <input 
            type="range" 
            [min]="0" 
            [max]="duration" 
            [value]="currentTime"
            (input)="seek($event)"
            class="progress-slider"
          >
        </div>
      </div>

      <!-- Volume Control -->
      <div *ngIf="currentMusic" class="volume-control">
        <label for="volume">🔊 Volume:</label>
        <input 
          type="range" 
          id="volume"
          [min]="0" 
          [max]="100" 
          [value]="volume * 100"
          (input)="setVolume($event)"
          class="volume-slider"
        >
        <span>{{ (volume * 100).toFixed(0) }}%</span>
      </div>

      <!-- Emotion Categories -->
      <div class="emotion-categories">
        <h3>🎭 Browse by Emotion</h3>
        <div class="categories-grid">
          <div 
            *ngFor="let category of emotionCategories" 
            class="emotion-category"
            [class.expanded]="category.expanded"
          >
            <div class="category-header" (click)="toggleCategory(category)">
              <div class="category-title">
                <span class="emotion-emoji">{{ category.emoji }}</span>
                <span class="emotion-name">{{ category.name }}</span>
                <span class="song-count">({{ category.songs.length }} songs)</span>
              </div>
              <div class="expand-icon">{{ category.expanded ? '▼' : '▶' }}</div>
            </div>
            
            <div *ngIf="category.expanded" class="category-songs">
              <div 
                *ngFor="let song of category.songs" 
                class="song-item"
                [class.active]="currentMusic?.id === song.id"
                (click)="selectTrack(song)"
              >
                <div class="song-info">
                  <div class="song-title">{{ song.title }}</div>
                  <div class="song-artist">{{ song.artist }}</div>
                  <div class="song-meta">
                    <span class="song-language">
                      {{ getLanguageFlag(song.metadata?.language) }} {{ song.metadata?.language || 'Unknown' }}
                    </span>
                    <span class="song-genre">{{ song.genre }}</span>
                    <span class="song-duration">{{ formatTime(song.duration) }}</span>
                  </div>
                </div>
                <div class="song-play-icon">▶</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading multilingual songs...</p>
      </div>

      <!-- No Music Message -->
      <div *ngIf="!loading && allSongs.length === 0" class="no-music">
        <p>🎵 No music available. Please check your database connection or populate the database with songs.</p>
        <button (click)="loadAllMusic()" class="btn btn-primary">🔄 Refresh</button>
      </div>
    </div>
  `,
  styleUrls: ['./music-player.component.scss']
})
export class MusicPlayerComponent implements OnInit, OnDestroy {
  // View properties (MVC - View)
  currentMusic: Music | null = null;
  isPlaying = false;
  currentTime = 0;
  duration = 0;
  volume = 0.7;
  playlist: Music[] = [];
  allSongs: Music[] = [];
  emotionCategories: EmotionCategory[] = [];
  loading = false;

  // Private properties
  private timeUpdateInterval: any;

  // Language flags mapping
  private languageFlags: LanguageFlag = {
    'English': '🇺🇸',
    'Spanish': '🇪🇸',
    'French': '🇫🇷',
    'Hindi': '🇮🇳',
    'Chinese': '🇨🇳',
    'Japanese': '🇯🇵',
    'Korean': '🇰🇷',
    'Arabic': '🇸🇦',
    'Portuguese': '🇵🇹',
    'German': '🇩🇪',
    'Telugu': '🇮🇳'
  };

  // Emotion emojis mapping
  private emotionEmojis: { [key: string]: string } = {
    'happy': '😊',
    'sad': '😢',
    'angry': '😠',
    'fear': '😨'
  };

  constructor(
    private musicController: MusicPlayerController,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.startTimeUpdate();
    this.initializeEmotionCategories();
    this.loadAllMusic();
  }

  ngOnDestroy(): void {
    this.stopTimeUpdate();
    this.musicController.destroy();
  }

  // Music Control Methods (delegated to Controller)
  togglePlayPause(): void {
    if (this.isPlaying) {
      this.musicController.pause();
    } else {
      this.musicController.play();
    }
    this.isPlaying = this.musicController.isPlayingStatus();
  }

  previousTrack(): void {
    this.musicController.previousTrack();
    this.updateCurrentTrack();
  }

  nextTrack(): void {
    this.musicController.nextTrack();
    this.updateCurrentTrack();
  }

  selectTrack(track: Music): void {
    this.musicController.setCurrentMusic(track);
    this.updateCurrentTrack();
    if (this.isPlaying) {
      this.musicController.play();
    }
  }

  seek(event: Event): void {
    const target = event.target as HTMLInputElement;
    const time = parseFloat(target.value);
    this.musicController.seek(time);
    this.currentTime = time;
  }

  setVolume(event: Event): void {
    const target = event.target as HTMLInputElement;
    const volumeValue = parseFloat(target.value) / 100;
    this.volume = volumeValue;
    this.musicController.setVolume(volumeValue);
  }

  // Utility Methods (View logic)
  private updateCurrentTrack(): void {
    this.currentMusic = this.musicController.getCurrentMusic();
    this.playlist = this.musicController.getPlaylist();
    this.isPlaying = this.musicController.isPlayingStatus();
  }

  private startTimeUpdate(): void {
    this.timeUpdateInterval = setInterval(() => {
      if (this.currentMusic) {
        this.currentTime = this.musicController.getCurrentTime();
        this.duration = this.musicController.getDuration();
        this.isPlaying = this.musicController.isPlayingStatus();
      }
    }, 100);
  }

  private stopTimeUpdate(): void {
    if (this.timeUpdateInterval) {
      clearInterval(this.timeUpdateInterval);
      this.timeUpdateInterval = null;
    }
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds) || seconds === 0) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  get progressPercentage(): number {
    if (this.duration === 0) return 0;
    return (this.currentTime / this.duration) * 100;
  }

  // Public method to set playlist from emotion recognition
  setPlaylist(musicList: Music[]): void {
    this.playlist = musicList;
    if (musicList.length > 0) {
      this.selectTrack(musicList[0]);
    }
  }

  // New methods for emotion categories and multilingual support
  initializeEmotionCategories(): void {
    this.emotionCategories = [
      { name: 'Happy', emoji: '😊', songs: [], expanded: false },
      { name: 'Sad', emoji: '😢', songs: [], expanded: false },
      { name: 'Angry', emoji: '😠', songs: [], expanded: false },
      { name: 'Fear', emoji: '😨', songs: [], expanded: false }
    ];
  }

  async loadAllMusic(): Promise<void> {
    this.loading = true;
    try {
      // Try to get all music from the API
      const response = await this.apiService.getAllMusic().toPromise();
      if (response && response.music) {
        this.allSongs = response.music;
        this.organizeSongsByEmotion();
      } else {
        // Fallback: try to load sample music for each emotion
        await this.loadSampleMusic();
      }
    } catch (error) {
      console.error('Error loading music:', error);
      // Fallback to sample music
      await this.loadSampleMusic();
    } finally {
      this.loading = false;
    }
  }

  private async loadSampleMusic(): Promise<void> {
    const emotions = ['happy', 'sad', 'angry', 'fear'];
    
    for (const emotion of emotions) {
      try {
        const response = await this.apiService.getMusicByEmotion(emotion).toPromise();
        if (response && response.music) {
          this.allSongs = [...this.allSongs, ...response.music];
        }
      } catch (error) {
        console.error(`Error loading ${emotion} music:`, error);
      }
    }
    
    if (this.allSongs.length === 0) {
      // Create sample music if no data is available
      this.createSampleMusicData();
    }
    
    this.organizeSongsByEmotion();
  }

  private createSampleMusicData(): void {
    // Using free sample audio from various sources for demo purposes
    this.allSongs = [
      {
        id: '1',
        title: 'Happy Days',
        artist: 'Joyful Beats',
        genre: 'Pop',
        emotion: 'happy',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 180,
        metadata: { language: 'English' }
      },
      {
        id: '2',
        title: 'Días Felices',
        artist: 'Ritmos Alegres',
        genre: 'Latin Pop',
        emotion: 'happy',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 195,
        metadata: { language: 'Spanish' }
      },
      {
        id: '3',
        title: 'खुशी के गीत',
        artist: 'आनंद की धुनें',
        genre: 'Bollywood',
        emotion: 'happy',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 225,
        metadata: { language: 'Hindi' }
      },
      {
        id: '4',
        title: 'Rainy Night',
        artist: 'Melancholy Sounds',
        genre: 'Ambient',
        emotion: 'sad',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 240,
        metadata: { language: 'English' }
      },
      {
        id: '5',
        title: 'Noche Triste',
        artist: 'Sonidos Melancólicos',
        genre: 'Flamenco',
        emotion: 'sad',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 220,
        metadata: { language: 'Spanish' }
      },
      {
        id: '6',
        title: 'Rage Against',
        artist: 'Thunder Rock',
        genre: 'Rock',
        emotion: 'angry',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 165,
        metadata: { language: 'English' }
      },
      {
        id: '7',
        title: 'Furia Incontrolable',
        artist: 'Tormenta Rock',
        genre: 'Metal',
        emotion: 'angry',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 175,
        metadata: { language: 'Spanish' }
      },
      {
        id: '8',
        title: 'Dark Shadows',
        artist: 'Horror Sounds',
        genre: 'Ambient',
        emotion: 'fear',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 225,
        metadata: { language: 'English' }
      },
      {
        id: '9',
        title: 'Nuit de Peur',
        artist: 'Sons Étranges',
        genre: 'Electronic',
        emotion: 'fear',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 210,
        metadata: { language: 'French' }
      },
      {
        id: '10',
        title: '快乐时光',
        artist: '欢快旋律',
        genre: 'Mandopop',
        emotion: 'happy',
        url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        duration: 205,
        metadata: { language: 'Chinese' }
      }
    ];
  }

  organizeSongsByEmotion(): void {
    this.emotionCategories.forEach(category => {
      const emotionKey = category.name.toLowerCase();
      category.songs = this.allSongs.filter(song => 
        song.emotion === emotionKey
      );
    });
  }

  toggleCategory(category: EmotionCategory): void {
    category.expanded = !category.expanded;
  }

  getLanguageFlag(language: string | undefined): string {
    if (!language) return '🌍';
    return this.languageFlags[language] || '🌍';
  }

  getEmotionEmoji(emotion: string | undefined): string {
    if (!emotion) return '🎵';
    return this.emotionEmojis[emotion.toLowerCase()] || '🎵';
  }
} 