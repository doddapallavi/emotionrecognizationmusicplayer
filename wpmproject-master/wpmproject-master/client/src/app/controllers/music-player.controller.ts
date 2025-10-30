import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Music } from '../models/music.model';
import { ApiService } from '../services/api.service';

@Injectable({
  providedIn: 'root'
})
export class MusicPlayerController {
  private currentMusic: Music | null = null;
  private isPlaying = false;
  private audio: HTMLAudioElement | null = null;
  private playlist: Music[] = [];

  constructor(private apiService: ApiService) {}

  // Music Management
  async getMusicByEmotion(emotion: string): Promise<Music[]> {
    try {
      const music = await firstValueFrom(this.apiService.getMusicByEmotion(emotion));
      this.playlist = music;
      return music;
    } catch (error) {
      console.error('❌ Failed to get music by emotion:', error);
      return [];
    }
  }

  setCurrentMusic(music: Music): void {
    this.currentMusic = music;
    this.initializeAudio();
  }

  getCurrentMusic(): Music | null {
    return this.currentMusic;
  }

  getPlaylist(): Music[] {
    return this.playlist;
  }

  // Audio Control
  private initializeAudio(): void {
    if (this.currentMusic && this.currentMusic.url) {
      this.audio = new Audio(this.currentMusic.url);
      this.audio.addEventListener('ended', () => this.onMusicEnd());
      this.audio.addEventListener('error', (error) => this.onMusicError(error));
    }
  }

  play(): void {
    if (this.audio && this.currentMusic) {
      this.audio.play();
      this.isPlaying = true;
    }
  }

  pause(): void {
    if (this.audio) {
      this.audio.pause();
      this.isPlaying = false;
    }
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.isPlaying = false;
    }
  }

  setVolume(volume: number): void {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  seek(time: number): void {
    if (this.audio) {
      this.audio.currentTime = time;
    }
  }

  // Playlist Management
  nextTrack(): void {
    if (this.playlist.length > 0 && this.currentMusic) {
      const currentIndex = this.playlist.findIndex(m => m.id === this.currentMusic?.id);
      const nextIndex = (currentIndex + 1) % this.playlist.length;
      this.setCurrentMusic(this.playlist[nextIndex]);
      if (this.isPlaying) {
        this.play();
      }
    }
  }

  previousTrack(): void {
    if (this.playlist.length > 0 && this.currentMusic) {
      const currentIndex = this.playlist.findIndex(m => m.id === this.currentMusic?.id);
      const previousIndex = currentIndex === 0 ? this.playlist.length - 1 : currentIndex - 1;
      this.setCurrentMusic(this.playlist[previousIndex]);
      if (this.isPlaying) {
        this.play();
      }
    }
  }

  // Status
  isPlayingStatus(): boolean {
    return this.isPlaying;
  }

  getCurrentTime(): number {
    return this.audio ? this.audio.currentTime : 0;
  }

  getDuration(): number {
    return this.audio ? this.audio.duration : 0;
  }

  // Event Handlers
  private onMusicEnd(): void {
    this.isPlaying = false;
    // Auto-play next track if available
    this.nextTrack();
  }

  private onMusicError(error: Event): void {
    console.error('❌ Audio playback error:', error);
    this.isPlaying = false;
  }

  // Cleanup
  destroy(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
    this.currentMusic = null;
    this.isPlaying = false;
  }
}
