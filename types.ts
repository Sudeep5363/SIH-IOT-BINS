
export interface BinData {
  id: number;
  name: string;
  type: string;
  color: string;
  fillLevel: number; // 0-100
  temperature: number; // Celsius
  gasLevel: number; // PPM
  isProcessing: boolean;
}

export interface WasteItem {
  id: string;
  type: 'Flower' | 'Leafy' | 'Coconut' | 'Plastic' | 'Textile' | 'Metal' | 'Others' | 'Lemon' | 'Banana' | 'Apple' | 'Orange' | 'Mango' | 'Grapes' | 'Pineapple' | 'Watermelon' | 'Papaya' | 'Marigold' | 'Rose' | 'RosePetals';
  targetBinId: number;
  position: number; // 0 to 100 along belt
  status: 'MOVING' | 'SCANNED' | 'PUSHED' | 'DROPPED';
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'alert';
}

export const ITEM_TYPES = {
  Flower: { label: 'Used Flowers', binId: 0, color: '#e11d48', icon: '🌹' },
  Leafy: { label: 'Tulsi/Bel Leaves', binId: 1, color: '#22c55e', icon: '🍃' },
  Coconut: { label: 'Coconut Shells', binId: 2, color: '#854d0e', icon: '🥥' },
  Plastic: { label: 'Plastic/Wrappers', binId: 3, color: '#3b82f6', icon: '🥤' },
  Textile: { label: 'Sacred Cloth', binId: 4, color: '#a855f7', icon: '👕' },
  Metal: { label: 'Brass/Metal', binId: 5, color: '#64748b', icon: '🔔' },
  Others: { label: 'Unrecognized Items', binId: 6, color: '#71717a', icon: '❓' },
  // Fruits - all go to ORGANIC bin (binId: 1)
  Lemon: { label: 'Lemon', binId: 1, color: '#eab308', icon: '🍋' },
  Banana: { label: 'Banana', binId: 1, color: '#fbbf24', icon: '🍌' },
  Apple: { label: 'Apple', binId: 1, color: '#ef4444', icon: '🍎' },
  Orange: { label: 'Orange', binId: 1, color: '#f97316', icon: '🍊' },
  Mango: { label: 'Mango', binId: 1, color: '#fbbf24', icon: '🥭' },
  Grapes: { label: 'Grapes', binId: 1, color: '#a855f7', icon: '🍇' },
  Pineapple: { label: 'Pineapple', binId: 1, color: '#eab308', icon: '🍍' },
  Watermelon: { label: 'Watermelon', binId: 1, color: '#ef4444', icon: '🍉' },
  Papaya: { label: 'Papaya', binId: 1, color: '#f97316', icon: '🫐' },
  Marigold: { label: 'Marigold (Genda)', binId: 0, color: '#f59e0b', icon: '🌼' },
  Rose: { label: 'Rose (Full Bloom)', binId: 0, color: '#dc2626', icon: '🌹' },
  RosePetals: { label: 'Rose Petals (Loose)', binId: 0, color: '#ef4444', icon: '🌹' },
};

export const BIN_CONFIG = [
  { name: 'FLOWER WASTE', type: 'Flower', color: '#e11d48' },
  { name: 'ORGANIC', type: 'Leafy', color: '#22c55e' },
  { name: 'HARD SHELL', type: 'Coconut', color: '#854d0e' },
  { name: 'RECYCLABLES', type: 'Plastic', color: '#3b82f6' },
  { name: 'TEXTILES', type: 'Textile', color: '#a855f7' },
  { name: 'METAL SCRAP', type: 'Metal', color: '#64748b' },
  { name: 'OTHERS', type: 'Others', color: '#71717a' },
];
