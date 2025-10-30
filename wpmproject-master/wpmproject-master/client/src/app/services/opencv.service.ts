import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

declare const cv: any;

@Injectable({
  providedIn: 'root'
})
export class OpenCVService {
  private isOpenCVLoadedSubject = new BehaviorSubject<boolean>(false);
  public isOpenCVLoaded$ = this.isOpenCVLoadedSubject.asObservable();

  // Cache the cascade so we don't reload it every frame
  private faceCascade: any | null = null;
  private cascadeLoaded = false;

  constructor() {
    this.loadOpenCV();
  }

  private loadOpenCV(): void {
    const script = document.createElement('script');
    script.src = 'assets/js/opencv.js';
    script.async = true;
    script.type = 'text/javascript';
    script.onload = () => {
      console.log('OpenCV.js loaded successfully');
      this.isOpenCVLoadedSubject.next(true);
    };
    script.onerror = (err) => {
      console.error('Failed to load OpenCV.js', err);
      this.isOpenCVLoadedSubject.next(false);
    };
    document.body.appendChild(script);
  }

  public isOpenCVReady(): Observable<boolean> {
    return this.isOpenCVLoaded$;
  }
  
  /**
   * Check if OpenCV is loaded and ready to use
   * @returns true if OpenCV is loaded, false otherwise
   */
  public isReady(): boolean {
    return this.isOpenCVLoadedSubject.value;
  }

  public detectFace(videoElement: HTMLVideoElement, canvasElement: HTMLCanvasElement): boolean {
    if (!this.isOpenCVLoadedSubject.value) {
      console.error('OpenCV is not loaded yet');
      return false;
    }

    try {
      // Ensure cascade is loaded once
      if (!this.cascadeLoaded) {
        this.loadCascade();
        if (!this.cascadeLoaded) {
          return false;
        }
      }
      // Get canvas context
      const context = canvasElement.getContext('2d');
      if (!context) {
        console.error('Could not get canvas context');
        return false;
      }

      // Draw video frame to canvas
      context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

      // Convert canvas to OpenCV format
      const src = cv.imread(canvasElement);
      const gray = new cv.Mat();
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

      // Use the cached classifier
      const faceCascade = this.faceCascade;

      // Detect faces with more sensitive parameters
      const faces = new cv.RectVector();
      
      // Apply Gaussian blur to reduce noise and improve detection
      const blurred = new cv.Mat();
      cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT);
      
      // Enhance contrast using histogram equalization
      cv.equalizeHist(blurred, blurred);
      
      // Parameters: image, objects, scaleFactor, minNeighbors, flags, minSize, maxSize
      // Using more aggressive parameters for better detection
      faceCascade.detectMultiScale(
        blurred,
        faces,
        1.05,  // Lower scale factor to detect more faces
        3,     // Higher minNeighbors for more reliable detection
        0,
        new cv.Size(30, 30),
        new cv.Size(0, 0)
      );
      
      // Clean up the temporary Mat
      blurred.delete();

      const detectedCount = faces.size();
      console.log(`Detected ${detectedCount} faces`);

      // Draw rectangles around detected faces with improved visualization
      for (let i = 0; i < faces.size(); ++i) {
        const face = faces.get(i);
        const point1 = new cv.Point(face.x, face.y);
        const point2 = new cv.Point(face.x + face.width, face.y + face.height);
        
        // Draw a more visible rectangle
        cv.rectangle(src, point1, point2, [0, 255, 0, 255], 3);
        
        // Add a background for the text for better visibility
        const textSize = cv.getTextSize('Face Detected', cv.FONT_HERSHEY_SIMPLEX, 0.7, 2);
        cv.rectangle(src, 
                    new cv.Point(face.x, face.y - 30), 
                    new cv.Point(face.x + textSize.width, face.y), 
                    [0, 0, 0, 200], 
                    cv.FILLED);
        
        // Add text label with better visibility
        const text = 'Face Detected';
        cv.putText(src, text, new cv.Point(face.x, face.y - 10),
                  cv.FONT_HERSHEY_SIMPLEX, 0.7, [255, 255, 255, 255], 2);
      }

      // Display the result
      cv.imshow(canvasElement, src);

      // Clean up
      src.delete();
      gray.delete();
      const hasFace = detectedCount > 0;
      faces.delete();

      return hasFace;
    } catch (error) {
      console.error('Error in face detection:', error);
      return false;
    }
  }
  
  /**
   * Detects faces and returns their coordinates for further processing
   * @param videoElement The video element to capture from
   * @returns An array of face rectangles or null if no faces detected
   */
  public getFaceCoordinates(videoElement: HTMLVideoElement): { x: number, y: number, width: number, height: number }[] | null {
    if (!this.isOpenCVLoadedSubject.value) {
      console.error('OpenCV is not loaded yet');
      return null;
    }

    try {
      // Ensure cascade is loaded once
      if (!this.cascadeLoaded) {
        this.loadCascade();
        if (!this.cascadeLoaded) {
          return null;
        }
      }
      // Create a temporary canvas to process the video frame
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = videoElement.videoWidth;
      tempCanvas.height = videoElement.videoHeight;
      const context = tempCanvas.getContext('2d');
      
      if (!context) {
        console.error('Could not get canvas context');
        return null;
      }
      
      // Draw video frame to canvas
      context.drawImage(videoElement, 0, 0, tempCanvas.width, tempCanvas.height);
      
      // Convert canvas to OpenCV format
      const src = cv.imread(tempCanvas);
      const gray = new cv.Mat();
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
      
      // Apply Gaussian blur to reduce noise
      const blurred = new cv.Mat();
      cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT);
      
      // Enhance contrast using histogram equalization
      cv.equalizeHist(blurred, blurred);
      
      // Create a new Mat for detected faces
      const faces = new cv.RectVector();
      const faceCoordinates: { x: number, y: number, width: number, height: number }[] = [];
      
      // Use cached classifier
      const faceCascade = this.faceCascade;
      
      // Detect faces
      faceCascade.detectMultiScale(
        blurred,
        faces,
        1.05,  // Lower scale factor to detect more faces
        3,     // Higher minNeighbors for more reliable detection
        0,
        new cv.Size(30, 30),
        new cv.Size(0, 0)
      );
      
      // Extract face coordinates
      for (let i = 0; i < faces.size(); ++i) {
        const face = faces.get(i);
        faceCoordinates.push({
          x: face.x,
          y: face.y,
          width: face.width,
          height: face.height
        });
      }
      
      // Clean up resources
      src.delete();
      gray.delete();
      blurred.delete();
      faces.delete();
      
      return faceCoordinates.length > 0 ? faceCoordinates : null;
    } catch (error) {
      console.error('Error in face coordinates detection:', error);
      return null;
    }
  }

  /**
   * Load the Haar cascade once and cache it
   */
  private loadCascade(): void {
    try {
      const classifierPath = 'assets/js/haarcascade_frontalface_default.xml';
      this.faceCascade = new cv.CascadeClassifier();
      try {
        this.faceCascade.load(classifierPath);
        console.log('Face cascade loaded directly successfully');
        this.cascadeLoaded = true;
      } catch (e) {
        console.warn('Direct cascade load failed, trying alternative method:', e);
        try {
          const utils = new cv.Utils('');
          utils.createFileFromUrl('face-cascade', classifierPath, () => {
            this.faceCascade.load('face-cascade');
            console.log('Face cascade loaded successfully (via FS)');
            this.cascadeLoaded = true;
          });
        } catch (e2) {
          console.error('Failed to load cascade file:', e2);
          this.cascadeLoaded = false;
        }
      }
    } catch (err) {
      console.error('Unexpected error while initializing cascade:', err);
      this.cascadeLoaded = false;
    }
  }
}