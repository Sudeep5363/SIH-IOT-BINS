/**
 * Multi-Item Detection System
 * Detects and classifies MULTIPLE items in a single image
 * Each item gets its own detection box and label
 */

import * as tf from '@tensorflow/tfjs';

export interface DetectedItem {
  id: string;
  class: string;
  confidence: number;
  bbox: {
    x: number;      // Top-left x
    y: number;      // Top-left y
    width: number;  // Width
    height: number; // Height
  };
  color: string;    // For visualization
}

export interface MultiItemDetectionResult {
  items: DetectedItem[];
  totalInferenceTime: number;
  imageSize: {
    width: number;
    height: number;
  };
  method: 'coco-ssd' | 'custom';
}

// COCO-SSD model for multi-object detection
let cocoModel: any = null;
let modelLoading = false;
let modelLoaded = false;

// Waste category colors for visualization
const WASTE_COLORS: { [key: string]: string } = {
  Flower: '#e11d48',      // Red
  Leafy: '#22c55e',       // Green
  Coconut: '#854d0e',     // Brown
  Plastic: '#3b82f6',     // Blue
  Textile: '#a855f7',     // Purple
  Metal: '#64748b',       // Gray
  Others: '#71717a',      // Dark Gray
  // Fruits
  Banana: '#fbbf24',      // Yellow
  Apple: '#ef4444',       // Red
  Mango: '#fbbf24',       // Yellow
  Grapes: '#a855f7',      // Purple
  Orange: '#f97316',      // Orange
  Lemon: '#eab308',       // Yellow
  Strawberry: '#ef4444',  // Red
  Pineapple: '#eab308',   // Yellow
  Watermelon: '#ef4444',  // Red
  Papaya: '#f97316',      // Orange
};

/**
 * Initialize COCO-SSD model for multi-object detection
 */
export const initializeMultiItemDetection = async () => {
  if (modelLoaded) return true;
  if (modelLoading) return false;

  try {
    modelLoading = true;


    const cocoSsd = await import('@tensorflow-models/coco-ssd');
    cocoModel = await cocoSsd.load();

    modelLoaded = true;
    modelLoading = false;

    return true;
  } catch (error) {
    console.error('❌ Failed to load COCO-SSD model:', error);
    modelLoading = false;
    return false;
  }
};

/**
 * Detect multiple objects in an image using COCO-SSD
 */
export const detectMultipleItems = async (
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<MultiItemDetectionResult> => {
  if (!modelLoaded || !cocoModel) {
    throw new Error('Model not loaded. Call initializeMultiItemDetection first.');
  }

  const startTime = performance.now();

  try {
    // Run detection
    const predictions = await cocoModel.estimateObjects(imageElement);

    // Get image dimensions
    const imageWidth = imageElement instanceof HTMLCanvasElement 
      ? imageElement.width 
      : imageElement.naturalWidth;
    const imageHeight = imageElement instanceof HTMLCanvasElement 
      ? imageElement.height 
      : imageElement.naturalHeight;

    // Convert predictions to our format
    const items: DetectedItem[] = predictions
      .map((pred: any, idx: number) => mapCocoClassToWaste(pred, idx, imageWidth, imageHeight))
      .filter((item: DetectedItem | null) => item !== null) as DetectedItem[];

    const inferenceTime = performance.now() - startTime;

    return {
      items,
      totalInferenceTime: inferenceTime,
      imageSize: { width: imageWidth, height: imageHeight },
      method: 'coco-ssd',
    };
  } catch (error) {
    console.error('❌ Multi-item detection error:', error);
    throw error;
  }
};

/**
 * Map COCO class to waste category
 * Updated to match training dataset categories: cloths, coconuts, flowers, fruits, plastic
 */
function mapCocoClassToWaste(
  prediction: any,
  idx: number,
  imageWidth: number,
  imageHeight: number
): DetectedItem | null {
  const className = prediction.class.toLowerCase();
  const confidence = prediction.score;

  // Skip low confidence detections (optimized for speed)
  // Using 0.30 threshold to skip low-confidence items faster
  // Server-side filtering at 0.40 ensures only high-quality detections
  if (confidence < 0.30) return null;

  let wasteClass = 'Others';
  let mappedConfidence = confidence;

  // ============== PRIORITY 1: FLOWERS ==============
  if (
    className.includes('flower') ||
    className.includes('rose') ||
    className.includes('daisy') ||
    className.includes('sunflower') ||
    className.includes('petal') ||
    className.includes('blossom') ||
    className.includes('tulip') ||
    className.includes('marigold') ||
    className.includes('lily')
  ) {
    wasteClass = 'Flower';
    mappedConfidence = Math.min(confidence * 1.1, 1.0); // Boost flower confidence
  } 
  // ============== PRIORITY 2: FRUITS ==============
  else if (
    className.includes('apple') ||
    className.includes('orange') ||
    className.includes('banana') ||
    className.includes('grape') ||
    className.includes('lemon') ||
    className.includes('strawberry') ||
    className.includes('pineapple') ||
    className.includes('watermelon') ||
    className.includes('papaya') ||
    className.includes('mango') ||
    className.includes('fruit') ||
    className.includes('berry') ||
    className.includes('peach') ||
    className.includes('plum')
  ) {
    // Classify specific fruit type (keep detailed names for better sorting)
    if (className.includes('apple')) {
      wasteClass = 'Apple';
    } else if (className.includes('banana')) {
      wasteClass = 'Banana';
    } else if (className.includes('orange')) {
      wasteClass = 'Orange';
    } else if (className.includes('grape')) {
      wasteClass = 'Grapes';
    } else if (className.includes('lemon')) {
      wasteClass = 'Lemon';
    } else if (className.includes('strawberry')) {
      wasteClass = 'Strawberry';
    } else if (className.includes('pineapple')) {
      wasteClass = 'Pineapple';
    } else if (className.includes('watermelon')) {
      wasteClass = 'Watermelon';
    } else if (className.includes('papaya')) {
      wasteClass = 'Papaya';
    } else if (className.includes('mango')) {
      wasteClass = 'Mango';
    } else {
      wasteClass = 'Others'; // Generic fruit -> categorize as Others for now
    }
  } 
  // ============== PRIORITY 3: PLASTIC ==============
  else if (
    className.includes('bottle') ||
    className.includes('cup') ||
    className.includes('plastic') ||
    className.includes('bag') ||
    className.includes('container') ||
    className.includes('wrapper') ||
    className.includes('straw')
  ) {
    wasteClass = 'Plastic';
    mappedConfidence = Math.min(confidence * 1.2, 1.0); // Boost plastic confidence
  } 
  // ============== PRIORITY 4: CLOTHS/TEXTILES ==============
  else if (
    className.includes('person') ||  // Person wearing clothes
    className.includes('cloth') ||
    className.includes('shirt') ||
    className.includes('dress') ||
    className.includes('jacket') ||
    className.includes('pants') ||
    className.includes('textile') ||
    className.includes('fabric') ||
    className.includes('towel') ||
    className.includes('blanket')
  ) {
    wasteClass = 'Textile';
    mappedConfidence = Math.min(confidence * 1.1, 1.0); // Boost textile confidence
  } 
  // ============== PRIORITY 5: COCONUTS ==============
  else if (
    className.includes('coconut') ||
    className.includes('shell') ||
    className.includes('husk')
  ) {
    wasteClass = 'Coconut';
    mappedConfidence = Math.min(confidence * 1.15, 1.0); // Boost coconut confidence
  } 
  // ============== LEAFY/PLANT MATERIALS ==============
  else if (
    className.includes('leaf') || 
    className.includes('plant') ||
    className.includes('branch') ||
    className.includes('tree')
  ) {
    wasteClass = 'Leafy';
  } 
  // ============== METAL/OTHER ==============
  else if (
    className.includes('bowl') ||
    className.includes('pot') ||
    className.includes('utensil') ||
    className.includes('fork') ||
    className.includes('spoon') ||
    className.includes('knife')
  ) {
    wasteClass = 'Metal';
  }

  const bbox = prediction.bbox;

  return {
    id: `item_${idx}_${Date.now()}`,
    class: wasteClass,
    confidence: parseFloat(mappedConfidence.toFixed(3)),
    bbox: {
      x: Math.max(0, bbox[0]),
      y: Math.max(0, bbox[1]),
      width: Math.min(imageWidth - bbox[0], bbox[2]),
      height: Math.min(imageHeight - bbox[1], bbox[3]),
    },
    color: WASTE_COLORS[wasteClass] || WASTE_COLORS['Others'],
  };
}

/**
 * Draw detection boxes on canvas
 */
export const drawDetections = (
  canvas: HTMLCanvasElement,
  imageElement: HTMLImageElement | HTMLCanvasElement,
  detections: DetectedItem[]
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Draw image
  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);

  // Draw detection boxes
  detections.forEach((item, idx) => {
    const { bbox, class: itemClass, confidence, color } = item;

    // Scale to canvas size
    const scaleX = canvas.width / (imageElement instanceof HTMLCanvasElement 
      ? imageElement.width 
      : imageElement.naturalWidth);
    const scaleY = canvas.height / (imageElement instanceof HTMLCanvasElement 
      ? imageElement.height 
      : imageElement.naturalHeight);

    const x = bbox.x * scaleX;
    const y = bbox.y * scaleY;
    const w = bbox.width * scaleX;
    const h = bbox.height * scaleY;

    // Draw box
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // Draw label background
    const label = `${idx + 1}. ${itemClass} (${(confidence * 100).toFixed(0)}%)`;
    const textMetrics = ctx.measureText(label);
    const textHeight = 24;

    ctx.fillStyle = color;
    ctx.fillRect(x, y - textHeight - 4, textMetrics.width + 8, textHeight + 4);

    // Draw label text
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(label, x + 4, y - 6);
  });
};

/**
 * Get items summary (count and types)
 */
export const getItemsSummary = (items: DetectedItem[]) => {
  const summary: { [key: string]: number } = {};
  
  items.forEach(item => {
    summary[item.class] = (summary[item.class] || 0) + 1;
  });

  const summaryText = Object.entries(summary)
    .map(([type, count]) => `${count}x ${type}`)
    .join(', ');

  return {
    totalItems: items.length,
    byCategory: summary,
    summaryText,
  };
};

/**
 * Check if model is loaded
 */
export const isMultiItemDetectionLoaded = () => modelLoaded;
