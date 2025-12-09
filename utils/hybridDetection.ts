/**
 * Hybrid Detection System: Multi-Item Detection + MobileNet + Vision Analysis
 *
 * NEW FEATURE: Multi-Item Detection
 * - Detects MULTIPLE items in a single image
 * - Labels each item separately
 * - Draws bounding boxes with confidence scores
 *
 * Priority order:
 * 1) COCO-SSD Multi-Item Detection (detects multiple objects)
 * 2) MobileNet (1000+ ImageNet classes, proven accurate)
 * 3) Vision Analysis (HSB color-based heuristics)
 * 4) Hybrid combination for best results
 *
 * YOLOv8 and Vertex AI disabled to avoid backend errors.
 */

import { classifyWithMobileNet, initializeMobileNet } from './mobilenetClassification';
import {
  initializeMultiItemDetection,
  detectMultipleItems,
  drawDetections,
  getItemsSummary,
  isMultiItemDetectionLoaded,
  type DetectedItem,
  type MultiItemDetectionResult,
} from './multiItemDetection';

interface HybridDetectionResult {
  item:
    | 'Flower'
    | 'Leafy'
    | 'Coconut'
    | 'Plastic'
    | 'Textile'
    | 'Metal'
    | 'Others'
    | 'Lemon'
    | 'Banana'
    | 'Apple'
    | 'Orange'
    | 'Mango'
    | 'Grapes'
    | 'Pineapple'
    | 'Watermelon'
    | 'Papaya'
    | 'Rose'
    | 'RosePetals'
    | 'Marigold';
  confidence: number;
  method: 'mobilenet' | 'hybrid';
  details: {
    mobilenetConfidence?: number;
    totalInferenceTime: number;
    methodChain: string[];
  };
}

/**
 * Multi-item detection result (NEW FEATURE)
 */
export interface MultiDetectionResult {
  items: DetectedItem[];
  totalInferenceTime: number;
  itemsSummary: {
    totalItems: number;
    byCategory: { [key: string]: number };
    summaryText: string;
  };
  method: 'coco-ssd';
}

/**
 * Initialize detection stack (Multi-Item + MobileNet + Vision - optimized for high accuracy)
 * NEW: Multi-item detection enabled by default
 */
export const initializeHybridDetection = async (yoloModelPath?: string) => {


  try {
    // Initialize Multi-Item Detection (COCO-SSD)
    const multiItemInit = await initializeMultiItemDetection();
    if (multiItemInit) {

    } else {
      console.warn('⚠️  Multi-Item Detection failed to load');
    }

    // Initialize MobileNet - most accurate for waste classification
    const mobileNetInit = await initializeMobileNet();
    if (mobileNetInit) {

    } else {
      console.warn('⚠️  MobileNet failed to load');
    }

    if (multiItemInit || mobileNetInit) {

      return true;
    }

    return false;
  } catch (error) {
    console.error('❌ Detection system initialization error:', error);
    return false;
  }
};

/**
 * Detection with Hybrid System
 */
export const detectWithHybrid = async (
  videoElement: HTMLVideoElement | null,
  yoloThreshold: number = 0.7,
  enableMobileNet: boolean = true,
  useVertexAI: boolean = false
): Promise<HybridDetectionResult | null> => {
  try {
    if (!videoElement) {
      console.warn('❌ Video element not available');
      return null;
    }

    const totalStartTime = performance.now();
    const methodChain: string[] = [];

    // MobileNet detection (primary and only method)


    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        console.error('❌ Canvas context unavailable');
        return null;
      }

      canvas.width = 224; // MobileNet input size
      canvas.height = 224;
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

      const mobileNetResult = await classifyWithMobileNet(canvas);

      if (mobileNetResult) {
        methodChain.push('mobilenet');
        const totalTime = performance.now() - totalStartTime;
        const mappedItem = mapMobileNetToWasteType(mobileNetResult.class);

        return {
          item: mappedItem,
          confidence: mobileNetResult.confidence,
          method: 'mobilenet',
          details: {
            mobilenetConfidence: mobileNetResult.confidence,
            totalInferenceTime: Math.round(totalTime),
            methodChain,
          },
        };
      }
    } catch (error) {
      console.error('❌ MobileNet detection failed:', error);
    }

    return null;
  } catch (error) {
    console.error('❌ Detection failed:', error);
    return null;
  }
};

/**
 * NEW: Detect multiple items in an image
 * Returns array of DetectedItem with bounding boxes and labels
 */
export const detectMultipleItemsInImage = async (
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<MultiDetectionResult | null> => {
  try {
    if (!isMultiItemDetectionLoaded()) {
      console.warn('⚠️  Multi-item detection model not loaded');
      return null;
    }

    const startTime = performance.now();

    // Run multi-item detection
    const detectionResult = await detectMultipleItems(imageElement);

    const itemsSummary = getItemsSummary(detectionResult.items);
    const totalTime = performance.now() - startTime;

    return {
      items: detectionResult.items,
      totalInferenceTime: totalTime,
      itemsSummary,
      method: 'coco-ssd',
    };
  } catch (error) {
    console.error('❌ Multi-item detection failed:', error);
    return null;
  }
};

/**
 * NEW: Draw detection boxes on canvas
 */
export const drawDetectionBoxes = (
  canvas: HTMLCanvasElement,
  imageElement: HTMLImageElement | HTMLCanvasElement,
  items: DetectedItem[]
) => {
  drawDetections(canvas, imageElement, items);
};

/**
 * Map MobileNet class names to waste categories
 */
const mapMobileNetToWasteType = (mobileNetClass: string): HybridDetectionResult['item'] => {
  const lowerClass = mobileNetClass.toLowerCase();

  // Direct mappings
  if (lowerClass.includes('rose')) return 'Rose';
  if (lowerClass.includes('marigold')) return 'Marigold';
  if (lowerClass.includes('lemon')) return 'Lemon';
  if (lowerClass.includes('banana')) return 'Banana';
  if (lowerClass.includes('apple')) return 'Apple';
  if (lowerClass.includes('orange')) return 'Orange';
  if (lowerClass.includes('mango')) return 'Mango';
  if (lowerClass.includes('grape')) return 'Grapes';
  if (lowerClass.includes('pineapple')) return 'Pineapple';
  if (lowerClass.includes('watermelon')) return 'Watermelon';
  if (lowerClass.includes('papaya')) return 'Papaya';

  // Category mappings
  if (lowerClass.includes('flower') || lowerClass.includes('petal') || lowerClass.includes('blossom')) return 'Flower';
  if (lowerClass.includes('leaf') || lowerClass.includes('plant')) return 'Leafy';
  if (lowerClass.includes('coconut') || lowerClass.includes('shell')) return 'Coconut';
  if (lowerClass.includes('plastic') || lowerClass.includes('bottle')) return 'Plastic';
  if (lowerClass.includes('textile') || lowerClass.includes('cloth') || lowerClass.includes('fabric')) return 'Textile';
  if (lowerClass.includes('metal') || lowerClass.includes('can')) return 'Metal';

  return 'Others';
};
