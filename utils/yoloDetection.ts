/**
 * YOLOv10 Pro Multi-Object Detection Integration
 * Communicates with backend YOLOv10 Pro server for real-time detection with maximum accuracy
 * Model: YOLOv10 Large (yolov10l) - Best accuracy for waste classification
 */

export interface YOLODetectedItem {
  id: string;
  class: string;
  yolo_class: string;
  confidence: number;
  bbox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  color: string;
}

export interface YOLODetectionResult {
  success: boolean;
  items: YOLODetectedItem[];
  totalItems: number;
  summary: { [key: string]: number };
  summaryText: string;
}

const YOLO_SERVER_URL = 'http://localhost:5000';

/**
 * Convert canvas/video frame to base64
 */
export const frameToBase64 = (videoElement: HTMLVideoElement | HTMLCanvasElement): string => {
  const canvas = document.createElement('canvas');
  
  // Handle both video and canvas elements
  if (videoElement instanceof HTMLVideoElement) {
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;
  } else {
    canvas.width = videoElement.width || 640;
    canvas.height = videoElement.height || 480;
  }
  
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  
  ctx.drawImage(videoElement, 0, 0);
  
  return canvas.toDataURL('image/jpeg').split(',')[1]; // Remove data:image/jpeg;base64, prefix
};

/**
 * Detect multiple objects using YOLOv10 server
 */
export const detectWithYOLO = async (
  videoElement: HTMLVideoElement | HTMLCanvasElement
): Promise<YOLODetectionResult | null> => {
  try {
    // Convert frame to base64
    const imageBase64 = frameToBase64(videoElement);
    
    if (!imageBase64) {
      console.warn('❌ Failed to capture frame');
      return null;
    }
    

    
    // Send to backend
    const response = await fetch(`${YOLO_SERVER_URL}/detect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageBase64
      })
    });
    
    if (!response.ok) {
      console.error(`❌ Server error: ${response.status}`);
      return null;
    }
    
    const result = await response.json();
    
    if (result.success) {

      return result;
    }
    
    return null;
  } catch (error) {
    console.error('❌ YOLOv10 detection error:', error);
    return null;
  }
};

/**
 * Check if YOLOv10 Pro server is running
 */
export const checkYOLOServer = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${YOLO_SERVER_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
};

/**
 * Start YOLOv10 Pro server (calls backend to start if not running)
 * Uses YOLOv10 Large model for maximum accuracy
 */
export const startYOLOServer = async (): Promise<boolean> => {
  try {
    const isRunning = await checkYOLOServer();
    if (isRunning) {

      return true;
    }
    



    return false;
  } catch (error) {
    console.error('❌ Cannot connect to YOLOv10 Pro server:', error);
    return false;
  }
};
