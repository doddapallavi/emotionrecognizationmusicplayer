export interface Emotion {
  name: string;
  confidence: number;
  threshold: number;
}

export interface EmotionDetection {
  emotion: string;
  confidence: number;
  timestamp: Date;
}

export interface EmotionSession {
  id?: string;
  userId?: string;
  startTime: Date;
  endTime?: Date;
  emotions: EmotionDetection[];
  statistics: {
    dominantEmotion: string;
    totalDetections: number;
    averageConfidence: number;
  };
}

export interface EmotionThresholds {
  happy: number;
  sad: number;
  angry: number;
  fearful: number;
  disgusted: number;
  surprised: number;
  neutral: number;
}
