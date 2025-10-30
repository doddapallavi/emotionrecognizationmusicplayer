export interface Music {
  id: string;
  title: string;
  artist: string;
  genre: string;
  emotion: string;
  url: string;
  duration: number;
  metadata?: {
    language?: string;
    bitrate?: number;
    sampleRate?: number;
    channels?: number;
    year?: number;
  };
  tags?: string[];
  mood?: {
    energy?: number;
    valence?: number;
    tempo?: number;
  };
}

export interface MusicRecommendation {
  emotion: string;
  music: Music[];
}
