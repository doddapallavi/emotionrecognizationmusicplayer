import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Health check
  getHealth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }

  // Test backend connection (public - no auth required)
  testBackend(): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/test`, {});
  }

  // Start public emotion session (no auth required)
  startPublicEmotionSession(): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/session/start/public`, {});
  }

  // Authentication
  register(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, user);
  }

  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, credentials);
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/logout`, {}, { headers: this.getHeaders() });
  }

  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/profile`, { headers: this.getHeaders() });
  }

  // Emotion sessions
  startEmotionSession(): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/session/start`, {}, { headers: this.getHeaders() });
  }

  endEmotionSession(sessionData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/session/end`, sessionData, { headers: this.getHeaders() });
  }

  recordEmotionDetection(detection: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/detect`, detection, { headers: this.getHeaders() });
  }

  // Python detector controls (public for local use)
  startPythonDetector(): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/python/start`, {});
  }

  stopPythonDetector(): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/python/stop`, {});
  }

  getPythonDetections(): Observable<any> {
    return this.http.get(`${this.apiUrl}/emotions/python/detections`);
  }

  getEmotionSessions(): Observable<any> {
    return this.http.get(`${this.apiUrl}/emotions/sessions`, { headers: this.getHeaders() });
  }

  getEmotionAnalytics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/emotions/analytics`, { headers: this.getHeaders() });
  }

  // Music
  getAllMusic(): Observable<any> {
    return this.http.get(`${this.apiUrl}/music`, { headers: this.getHeaders() });
  }

  getMusicByEmotion(emotion: string, language?: string): Observable<any> {
    let url = `${this.apiUrl}/music/emotion/${emotion}`;
    if (language) {
      url += `?language=${language}`;
    }
    return this.http.get(url, { headers: this.getHeaders() });
  }

  getRandomMusic(): Observable<any> {
    return this.http.get(`${this.apiUrl}/music/random`, { headers: this.getHeaders() });
  }

  searchMusic(query: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/music/search?q=${query}`, { headers: this.getHeaders() });
  }

  recordMusicPlayback(playback: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/music/playback`, playback, { headers: this.getHeaders() });
  }

  rateMusic(rating: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/music/rate`, rating, { headers: this.getHeaders() });
  }

  uploadMusic(formData: FormData): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
    return this.http.post(`${this.apiUrl}/music/upload`, formData, { headers });
  }

  // User analytics
  getUserAnalytics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/analytics`, { headers: this.getHeaders() });
  }

  getUserStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/stats`, { headers: this.getHeaders() });
  }

  updateProfile(profile: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/profile`, profile, { headers: this.getHeaders() });
  }

  // Enhanced Python detector methods
  
  // Get detection history
  getDetectionHistory(limit: number = 20): Observable<any> {
    return this.http.get(`${this.apiUrl}/emotions/python/history?limit=${limit}`)
      .pipe(catchError(this.handleError));
  }

  // Get session statistics
  getSessionStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/emotions/python/session-stats`)
      .pipe(catchError(this.handleError));
  }

  // Reset detection session
  resetDetectionSession(): Observable<any> {
    return this.http.post(`${this.apiUrl}/emotions/python/reset`, {})
      .pipe(catchError(this.handleError));
  }

  // Enhanced error handling
  private handleError(error: any): Observable<never> {
    console.error('API Error:', error);
    let errorMessage = 'An error occurred';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return throwError(() => new Error(errorMessage));
  }
} 