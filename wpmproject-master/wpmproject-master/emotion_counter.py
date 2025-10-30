import os
import cv2
import numpy as np
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array
import pickle
from collections import deque, Counter
import time
import json
import sys

# Suppress TensorFlow warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

class EmotionCounter:
    def __init__(self, model_path="improved_emotion_model.keras", label_encoder_path="label_encoder.pkl"):
        """Initialize the emotion counter detector"""
        self.model = None
        self.label_encoder = None
        self.face_cascade = None
        self.emotion_history = deque(maxlen=10)  # Keep last 10 predictions for smoothing
        self.confidence_history = deque(maxlen=10)
        
        # Emotion counting
        self.emotion_counts = Counter()
        self.session_start_time = time.time()
        self.total_detections = 0
        
        # Emotion labels
        self.emotions = ['angry', 'disgust', 'fear', 'happy', 'neutral', 'sad', 'surprise']
        
        # Output mode for API integration
        self.api_mode = '--api' in sys.argv
        
        # Load model and label encoder
        self.load_model(model_path, label_encoder_path)
        
        # Load face detection cascade
        self.load_face_cascade()
        
    def load_model(self, model_path, label_encoder_path):
        """Load the trained model and label encoder"""
        try:
            print("Loading emotion detection model...")
            if os.path.exists(model_path):
                self.model = load_model(model_path)
                print(f"Model loaded from {model_path}")
            elif os.path.exists('facialemotionmodel.h5'):
                self.model = load_model('facialemotionmodel.h5')
                print("Model loaded from facialemotionmodel.h5")
            else:
                raise FileNotFoundError("No model file found.")

            if os.path.exists(label_encoder_path):
                with open(label_encoder_path, 'rb') as f:
                    self.label_encoder = pickle.load(f)
                print(f"Label encoder loaded from {label_encoder_path}")
            else:
                raise FileNotFoundError("Label encoder file not found.")

        except Exception as e:
            print(f"Error loading model or label encoder: {e}")
            exit()

    def load_face_cascade(self):
        """Load Haar cascade for face detection"""
        try:
            haar_file = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
            if not os.path.exists(haar_file):
                raise FileNotFoundError("Haar cascade file not found.")
            self.face_cascade = cv2.CascadeClassifier(haar_file)
            print("Face cascade loaded successfully!")
        except Exception as e:
            print(f"Error loading face cascade: {e}")
            exit()
    
    def enhanced_preprocessing(self, face_roi):
        """Enhanced preprocessing for better emotion detection"""
        # Resize to model input size
        face_resized = cv2.resize(face_roi, (48, 48))
        
        # Apply histogram equalization for better contrast
        face_equalized = cv2.equalizeHist(face_resized)
        
        # Apply Gaussian blur to reduce noise
        face_blurred = cv2.GaussianBlur(face_equalized, (3, 3), 0)
        
        # Convert to float and normalize
        face_normalized = face_blurred.astype(np.float32) / 255.0
        
        # Reshape for model input
        face_reshaped = face_normalized.reshape(1, 48, 48, 1)
        
        return face_reshaped
    
    def predict_emotion(self, face_roi):
        """Predict emotion with confidence smoothing"""
        # Enhanced preprocessing
        processed_face = self.enhanced_preprocessing(face_roi)
        
        # Get prediction
        prediction = self.model.predict(processed_face, verbose=0)
        
        # Get emotion with highest probability
        emotion_idx = np.argmax(prediction[0])
        confidence = prediction[0][emotion_idx]
        
        # Add to history for smoothing
        self.emotion_history.append(emotion_idx)
        self.confidence_history.append(confidence)
        
        # Use most frequent emotion from recent history (majority voting)
        if len(self.emotion_history) >= 3:
            emotion_idx = max(set(self.emotion_history), key=list(self.emotion_history).count)
            confidence = np.mean(list(self.confidence_history))
        
        emotion = self.emotions[emotion_idx]
        
        return emotion, confidence
    
    def draw_emotion_info(self, frame, emotion, confidence, x, y, w, h):
        """Draw emotion information on frame with counting display"""
        # Draw rectangle around face
        cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
        
        # Prepare text
        text = f"{emotion.upper()}"
        confidence_text = f"Confidence: {confidence:.2f}"
        
        # Get text size for background
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.8
        thickness = 2
        
        (text_width, text_height), _ = cv2.getTextSize(text, font, font_scale, thickness)
        (conf_width, conf_height), _ = cv2.getTextSize(confidence_text, font, font_scale-0.2, thickness-1)
        
        # Draw background rectangle
        cv2.rectangle(frame, (x, y-40), (x + max(text_width, conf_width) + 10, y), (0, 0, 0), -1)
        
        # Draw emotion text
        cv2.putText(frame, text, (x+5, y-20), font, font_scale, (0, 255, 0), thickness)
        
        # Draw confidence text
        cv2.putText(frame, confidence_text, (x+5, y-5), font, font_scale-0.2, (255, 255, 255), thickness-1)
        
        # Draw confidence bar
        bar_width = 100
        bar_height = 8
        bar_x = x + w - bar_width - 5
        bar_y = y - 35
        
        # Background bar
        cv2.rectangle(frame, (bar_x, bar_y), (bar_x + bar_width, bar_y + bar_height), (50, 50, 50), -1)
        
        # Confidence bar
        confidence_width = int(bar_width * confidence)
        color = (0, 255, 0) if confidence > 0.7 else (0, 255, 255) if confidence > 0.5 else (0, 0, 255)
        cv2.rectangle(frame, (bar_x, bar_y), (bar_x + confidence_width, bar_y + bar_height), color, -1)
    
    def draw_counting_info(self, frame):
        """Draw emotion counting information on frame"""
        # Calculate session duration
        session_duration = time.time() - self.session_start_time
        
        # Get current most frequent emotion
        if self.emotion_counts:
            most_common_emotion, most_common_count = self.emotion_counts.most_common(1)[0]
            most_common_percentage = (most_common_count / self.total_detections) * 100
        else:
            most_common_emotion = "None"
            most_common_count = 0
            most_common_percentage = 0
        
        # Draw session info
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.6
        thickness = 1
        
        # Session duration
        duration_text = f"Session: {session_duration:.0f}s"
        cv2.putText(frame, duration_text, (10, 30), font, font_scale, (255, 255, 255), thickness)
        
        # Total detections
        detections_text = f"Detections: {self.total_detections}"
        cv2.putText(frame, detections_text, (10, 50), font, font_scale, (255, 255, 255), thickness)
        
        # Most common emotion
        common_text = f"Most Common: {most_common_emotion} ({most_common_count})"
        cv2.putText(frame, common_text, (10, 70), font, font_scale, (0, 255, 255), thickness)
        
        # Percentage
        percentage_text = f"Percentage: {most_common_percentage:.1f}%"
        cv2.putText(frame, percentage_text, (10, 90), font, font_scale, (0, 255, 255), thickness)
        
        # Draw emotion counts bar chart
        if self.emotion_counts:
            self.draw_emotion_bar_chart(frame)
    
    def draw_emotion_bar_chart(self, frame):
        """Draw a simple bar chart of emotion counts"""
        if not self.emotion_counts:
            return
        
        # Chart dimensions
        chart_x = 10
        chart_y = frame.shape[0] - 150
        chart_width = 200
        chart_height = 120
        
        # Draw chart background
        cv2.rectangle(frame, (chart_x, chart_y), (chart_x + chart_width, chart_y + chart_height), (50, 50, 50), -1)
        cv2.rectangle(frame, (chart_x, chart_y), (chart_x + chart_width, chart_y + chart_height), (255, 255, 255), 1)
        
        # Chart title
        cv2.putText(frame, "Emotion Counts", (chart_x + 5, chart_y - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 255, 255), 1)
        
        # Get max count for scaling
        max_count = max(self.emotion_counts.values()) if self.emotion_counts else 1
        
        # Draw bars for each emotion
        bar_width = chart_width // len(self.emotions)
        colors = [(255, 0, 0), (0, 255, 0), (0, 0, 255), (255, 255, 0), (255, 0, 255), (0, 255, 255), (128, 128, 128)]
        
        for i, emotion in enumerate(self.emotions):
            count = self.emotion_counts.get(emotion, 0)
            bar_height = int((count / max_count) * (chart_height - 20))
            
            # Draw bar
            bar_x = chart_x + i * bar_width + 2
            bar_y = chart_y + chart_height - bar_height - 10
            cv2.rectangle(frame, (bar_x, bar_y), (bar_x + bar_width - 4, chart_y + chart_height - 10), colors[i], -1)
            
            # Draw emotion label
            cv2.putText(frame, emotion[:3], (bar_x + 2, chart_y + chart_height - 5), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.3, (255, 255, 255), 1)
            
            # Draw count
            cv2.putText(frame, str(count), (bar_x + 2, bar_y - 2), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.3, (255, 255, 255), 1)
    
    def print_final_summary(self):
        """Print final emotion summary"""
        print("\n" + "="*60)
        print("EMOTION DETECTION SESSION SUMMARY")
        print("="*60)
        
        session_duration = time.time() - self.session_start_time
        print(f"Session Duration: {session_duration:.1f} seconds")
        print(f"Total Detections: {self.total_detections}")
        
        if self.emotion_counts:
            print("\nEmotion Counts:")
            print("-" * 30)
            for emotion, count in self.emotion_counts.most_common():
                percentage = (count / self.total_detections) * 100
                print(f"{emotion:12}: {count:4d} ({percentage:5.1f}%)")
            
            # Most frequent emotion
            most_common_emotion, most_common_count = self.emotion_counts.most_common(1)[0]
            most_common_percentage = (most_common_count / self.total_detections) * 100
            
            print("\n" + "="*60)
            print(f"🎯 MOST FREQUENT EMOTION: {most_common_emotion.upper()}")
            print(f"   Count: {most_common_count}")
            print(f"   Percentage: {most_common_percentage:.1f}%")
            print("="*60)
        else:
            print("No emotions detected during the session.")
    
    def run_emotion_counting(self):
        """Run real-time emotion detection with counting"""
        print("Initializing emotion counter...")
        webcam = cv2.VideoCapture(0)
        
        # Set camera properties for better quality
        webcam.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        webcam.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        webcam.set(cv2.CAP_PROP_FPS, 30)
        
        if not webcam.isOpened():
            print("Error: Could not open webcam")
            return
        
        if self.api_mode:
            print("API mode: Outputting JSON data to stdout")
        else:
            print("Emotion counting started!")
            print("Press 'q' to quit, 'ESC' to quit")
            print("Press 'r' to reset counters")
            print("Press 's' to show current summary")
        
        fps_counter = 0
        start_time = time.time()
        last_detection_time = 0
        detection_interval = 0.5  # Detect emotion every 0.5 seconds
        
        while True:
            ret, frame = webcam.read()
            
            if not ret:
                print("Error: Could not read frame from webcam")
                break
            
            # Flip frame horizontally for mirror effect
            frame = cv2.flip(frame, 1)
            
            # Convert to grayscale for face detection
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # Detect faces with improved parameters
            faces = self.face_cascade.detectMultiScale(
                gray, 
                scaleFactor=1.1, 
                minNeighbors=5, 
                minSize=(30, 30),
                flags=cv2.CASCADE_SCALE_IMAGE
            )
            
            current_time = time.time()
            
            # Process each detected face
            detections = []
            for (x, y, w, h) in faces:
                # Extract face region
                face_roi = gray[y:y+h, x:x+w]
                
                # Predict emotion (with time interval)
                if current_time - last_detection_time >= detection_interval:
                    emotion, confidence = self.predict_emotion(face_roi)
                    
                    # Only count if confidence is above threshold
                    if confidence > 0.3:  # Lower threshold for counting
                        self.emotion_counts[emotion] += 1
                        self.total_detections += 1
                        last_detection_time = current_time
                        if not self.api_mode:
                            print(f"Detected: {emotion} (confidence: {confidence:.2f})")
                else:
                    # Still show the last detected emotion
                    if self.emotion_history:
                        emotion_idx = max(set(self.emotion_history), key=list(self.emotion_history).count)
                        emotion = self.emotions[emotion_idx]
                        confidence = np.mean(list(self.confidence_history))
                    else:
                        emotion = "neutral"
                        confidence = 0.5
                
                # Store detection data
                detections.append({
                    'x': int(x), 'y': int(y), 'w': int(w), 'h': int(h),
                    'emotion': emotion, 'confidence': float(confidence)
                })
                
                # Draw emotion information (only in non-API mode)
                if not self.api_mode:
                    self.draw_emotion_info(frame, emotion, confidence, x, y, w, h)
            
            # Output JSON data in API mode
            if self.api_mode:
                output_data = {
                    'timestamp': current_time,
                    'detections': detections,
                    'dominant_emotion': self.get_dominant_emotion(),
                    'total_detections': self.total_detections
                }
                print(json.dumps(output_data))
                sys.stdout.flush()
            else:
                # Draw counting information
                self.draw_counting_info(frame)
                
                # Calculate and display FPS
                fps_counter += 1
                if fps_counter % 30 == 0:
                    elapsed_time = time.time() - start_time
                    fps = fps_counter / elapsed_time
                    cv2.putText(frame, f"FPS: {fps:.1f}", (frame.shape[1] - 100, 30), 
                               cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
                
                # Display instructions
                cv2.putText(frame, "Press 'q' to quit, 'r' to reset, 's' for summary", (10, frame.shape[0] - 20), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
                
                # Display the frame
                cv2.imshow('Emotion Counter', frame)
            
            # Check for key presses (only in non-API mode)
            if not self.api_mode:
                key = cv2.waitKey(1) & 0xFF
                if key == ord('q') or key == 27:  # 'q' or ESC key
                    break
                elif key == ord('r'):  # Reset counters
                    self.emotion_counts.clear()
                    self.total_detections = 0
                    self.session_start_time = time.time()
                    self.emotion_history.clear()
                    self.confidence_history.clear()
                    print("Counters reset!")
                elif key == ord('s'):  # Show current summary
                    self.print_final_summary()
            else:
                # In API mode, just wait a bit
                time.sleep(0.1)
        
        # Clean up
        webcam.release()
        if not self.api_mode:
            cv2.destroyAllWindows()
        
        # Print final summary (only in non-API mode)
        if not self.api_mode:
            self.print_final_summary()
    
    def get_dominant_emotion(self):
        """Get the most frequent emotion"""
        if self.emotion_counts:
            return self.emotion_counts.most_common(1)[0][0]
        return None

def main():
    """Main function"""
    detector = EmotionCounter()
    detector.run_emotion_counting()

if __name__ == "__main__":
    main()
