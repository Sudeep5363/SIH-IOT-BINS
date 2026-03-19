
/** Waste item type union - all supported categories */
export type WasteItemType = 
  | 'Flower' | 'Leafy' | 'Coconut' | 'Plastic' | 'Textile' | 'Metal' | 'Others'
  | 'Lemon' | 'Banana' | 'Apple' | 'Orange' | 'Mango' | 'Grapes' | 'Pineapple' | 'Watermelon' | 'Papaya'
  | 'Marigold' | 'Rose' | 'RosePetals';

/** Log entry type */
export type LogEntryType = 'info' | 'warning' | 'alert' | 'error';

/** Item movement status */
export type ItemStatus = 'MOVING' | 'SCANNED' | 'PUSHED' | 'DROPPED';

/** Detection model types */
export type DetectionModel = 'YOLO' | 'HYBRID' | 'MOBILENET' | 'FALLBACK';

/**
 * Represents a waste collection bin
 * @interface BinData
 */
export interface BinData {
  /** Unique bin identifier */
  id: number;
  /** Display name (e.g., 'FLOWER WASTE') */
  name: string;
  /** Waste type category */
  type: string;
  /** Hex color for UI representation */
  color: string;
  /** Fill level as percentage (0-100) */
  fillLevel: number;
  /** Current temperature in Celsius */
  temperature: number;
  /** Gas level in PPM */
  gasLevel: number;
  /** Whether bin is currently processing items */
  isProcessing: boolean;
}

/**
 * Represents a waste item being sorted
 * @interface WasteItem
 */
export interface WasteItem {
  /** Unique item identifier */
  id: string;
  /** Detected waste type */
  type: WasteItemType;
  /** Target bin ID for routing */
  targetBinId: number;
  /** Position along conveyor (0-100) */
  position: number;
  /** Current movement status */
  status: ItemStatus;
  /** Detection confidence (0-1) */
  confidence?: number;
  /** Timestamp when detected */
  detectedAt?: number;
}

/**
 * Represents a system log entry
 * @interface LogEntry
 */
export interface LogEntry {
  /** Unique log identifier */
  id: string;
  /** Formatted timestamp string */
  timestamp: string;
  /** Log message content */
  message: string;
  /** Log severity type */
  type: LogEntryType;
}

/**
 * Detection result from AI model
 * @interface DetectionResult
 */
export interface DetectionResult {
  /** Detected waste type */
  itemType: WasteItemType;
  /** Confidence score (0-1) */
  confidence: number;
  /** Model used for detection */
  model: DetectionModel;
  /** Detection timestamp */
  timestamp: number;
  /** Processing time in milliseconds */
  processingTime: number;
}

/**
 * Item type configuration mapping
 * Maps waste types to UI properties and routing info
 */
export const ITEM_TYPES: Record<WasteItemType, {
  /** Display label for UI */
  label: string;
  /** Target bin ID */
  binId: number;
  /** Hex color for visualization */
  color: string;
  /** Emoji icon for UI */
  icon: string;
}> = {
  // Sacred waste - Flower bin (ID: 0)
  Flower: { label: 'Used Flowers', binId: 0, color: '#e11d48', icon: '🌹' },
  Marigold: { label: 'Marigold (Genda)', binId: 0, color: '#f59e0b', icon: '🌼' },
  Rose: { label: 'Rose (Full Bloom)', binId: 0, color: '#dc2626', icon: '🌹' },
  RosePetals: { label: 'Rose Petals (Loose)', binId: 0, color: '#ef4444', icon: '🌹' },

  // Organic waste - Organic bin (ID: 1)
  Leafy: { label: 'Tulsi/Bel Leaves', binId: 1, color: '#22c55e', icon: '🍃' },
  Lemon: { label: 'Lemon', binId: 1, color: '#eab308', icon: '🍋' },
  Banana: { label: 'Banana', binId: 1, color: '#fbbf24', icon: '🍌' },
  Apple: { label: 'Apple', binId: 1, color: '#ef4444', icon: '🍎' },
  Orange: { label: 'Orange', binId: 1, color: '#f97316', icon: '🍊' },
  Mango: { label: 'Mango', binId: 1, color: '#fbbf24', icon: '🥭' },
  Grapes: { label: 'Grapes', binId: 1, color: '#a855f7', icon: '🍇' },
  Pineapple: { label: 'Pineapple', binId: 1, color: '#eab308', icon: '🍍' },
  Watermelon: { label: 'Watermelon', binId: 1, color: '#ef4444', icon: '🍉' },
  Papaya: { label: 'Papaya', binId: 1, color: '#f97316', icon: '🫐' },

  // Hard waste - Shell bin (ID: 2)
  Coconut: { label: 'Coconut Shells', binId: 2, color: '#854d0e', icon: '🥥' },

  // Recyclables - Plastic bin (ID: 3)
  Plastic: { label: 'Plastic/Wrappers', binId: 3, color: '#3b82f6', icon: '🥤' },

  // Textiles - Textile bin (ID: 4)
  Textile: { label: 'Sacred Cloth', binId: 4, color: '#a855f7', icon: '👕' },

  // Metals - Metal bin (ID: 5)
  Metal: { label: 'Brass/Metal', binId: 5, color: '#64748b', icon: '🔔' },

  // Miscellaneous - Others bin (ID: 6)
  Others: { label: 'Unrecognized Items', binId: 6, color: '#71717a', icon: '❓' },
};

/**
 * Waste collection bin configuration
 * Defines the bin system for waste sorting
 */
export const BIN_CONFIG = [
  { name: 'FLOWER WASTE', type: 'Flower', color: '#e11d48' },
  { name: 'ORGANIC', type: 'Leafy', color: '#22c55e' },
  { name: 'HARD SHELL', type: 'Coconut', color: '#854d0e' },
  { name: 'RECYCLABLES', type: 'Plastic', color: '#3b82f6' },
  { name: 'TEXTILES', type: 'Textile', color: '#a855f7' },
  { name: 'METAL SCRAP', type: 'Metal', color: '#64748b' },
  { name: 'OTHERS', type: 'Others', color: '#71717a' },
];

/**
 * Detection settings and thresholds
 */
export const DETECTION_SETTINGS = {
  /** Minimum confidence threshold for detections (0-1) */
  confidenceThreshold: 0.6,
  /** Minimum bounding box area in pixels */
  minBoxArea: 1000,
  /** Maximum frames to skip between detections */
  maxFrameSkip: 3,
  /** Detection timeout in milliseconds */
  detectionTimeout: 5000,
};

/**
 * Environmental safety thresholds
 */
export const ENVIRONMENTAL_LIMITS = {
  /** Maximum safe fill level before alert */
  maxFillLevel: 85,
  /** Temperature alert threshold (Celsius) */
  temperatureAlert: 40,
  /** Gas level alert threshold (PPM) */
  gasAlertLevel: 150,
  /** Critical alert threshold */
  criticalThreshold: 95,
};

/**
 * Analytics data point for charts
 * @interface ChartDataPoint
 */
export interface ChartDataPoint {
  /** Item type name */
  name: string;
  /** Count of items processed */
  count: number;
  /** Display color */
  color: string;
}
