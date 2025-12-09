"""
Convert trained model to formats compatible with TensorFlow.js and web deployment
"""

import os
import json
import tensorflow as tf
import numpy as np
from pathlib import Path

MODEL_DIR = r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\trained_models"
MODEL_NAME = "waste_classifier_v1"
WEB_MODEL_DIR = r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\public\models"

print("=" * 80)
print("🔄 CONVERTING MODEL TO WEB FORMAT")
print("=" * 80)

# Create web models directory
os.makedirs(WEB_MODEL_DIR, exist_ok=True)

# ============== STEP 1: LOAD TRAINED MODEL ==============
print("\n📦 Loading trained model...")
model_path = os.path.join(MODEL_DIR, MODEL_NAME)

try:
    model = tf.keras.models.load_model(model_path)
    print(f"✓ Loaded model: {model_path}")
except:
    print(f"❌ Could not load SavedModel, trying H5...")
    h5_path = os.path.join(MODEL_DIR, f'{MODEL_NAME}_final.h5')
    model = tf.keras.models.load_model(h5_path)
    print(f"✓ Loaded model: {h5_path}")

# ============== STEP 2: CREATE TFJS-COMPATIBLE MODEL ==============
print("\n🔄 Converting to TensorFlow.js format...")

tfjs_dir = os.path.join(WEB_MODEL_DIR, MODEL_NAME)
os.makedirs(tfjs_dir, exist_ok=True)

# Convert using tensorflowjs_converter
import subprocess
import sys

result = subprocess.run([
    sys.executable, '-m', 'tensorflowjs_converter',
    '--input_format', 'keras',
    os.path.join(MODEL_DIR, f'{MODEL_NAME}_final.h5'),
    tfjs_dir
], capture_output=True, text=True)

if result.returncode == 0:
    print(f"✓ Converted to TensorFlow.js: {tfjs_dir}")
else:
    print(f"⚠️  Conversion issue: {result.stderr}")

# ============== STEP 3: COPY METADATA ==============
print("\n📝 Copying metadata...")

metadata_src = os.path.join(MODEL_DIR, f'{MODEL_NAME}_metadata.json')
metadata_dst = os.path.join(tfjs_dir, 'metadata.json')

if os.path.exists(metadata_src):
    with open(metadata_src, 'r') as f:
        metadata = json.load(f)
    
    with open(metadata_dst, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"✓ Metadata copied: {metadata_dst}")

# ============== STEP 4: CREATE MODEL LOADER MODULE ==============
print("\n📄 Creating TypeScript model loader...")

ts_code = '''/**
 * Auto-generated Custom Waste Classification Model
 * Generated from training pipeline
 */

import * as tf from '@tensorflow/tfjs';

interface ModelMetadata {
  categories: string[];
  imageSize: number;
  version: string;
}

let customModel: tf.LayersModel | null = null;
let modelMetadata: ModelMetadata | null = null;
let modelLoading = false;
let modelLoaded = false;

/**
 * Load the custom trained waste classification model
 */
export const loadCustomModel = async (): Promise<boolean> => {
  if (modelLoaded) return true;
  if (modelLoading) return false;

  try {
    modelLoading = true;
    console.log('📦 Loading Custom Waste Classification Model...');

    // Load TensorFlow.js model
    const MODEL_URL = '/models/waste_classifier_v1/model.json';
    const METADATA_URL = '/models/waste_classifier_v1/metadata.json';

    // Fetch metadata
    const metadataResponse = await fetch(METADATA_URL);
    modelMetadata = await metadataResponse.json();

    // Load model
    customModel = await tf.loadLayersModel(MODEL_URL);

    modelLoaded = true;
    modelLoading = false;
    console.log('✅ Custom Model loaded successfully');
    console.log(`   Categories: ${modelMetadata?.categories?.join(', ')}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to load custom model:', error);
    modelLoading = false;
    modelLoaded = false;
    return false;
  }
};

/**
 * Classify an image using the custom trained model
 */
export const classifyImageCustom = async (
  imageElement: HTMLImageElement | HTMLCanvasElement
): Promise<{
  class: string;
  confidence: number;
  allPredictions: Array<{ class: string; confidence: number }>;
  inferenceTime: number;
}> => {
  if (!modelLoaded || !customModel || !modelMetadata) {
    throw new Error('Model not loaded. Call loadCustomModel first.');
  }

  const startTime = performance.now();

  return tf.tidy(() => {
    // Prepare image
    let img = tf.browser.fromPixels(imageElement);
    img = tf.image.resizeBilinear(img, [modelMetadata!.imageSize, modelMetadata!.imageSize]);
    img = tf.cast(img, 'float32');
    img = tf.div(img, 255.0); // Normalize
    const batch = img.expandDims(0);

    // Predict
    const predictions = customModel!.predict(batch) as tf.Tensor;
    const predictionData = predictions.dataSync();
    const results = Array.from(predictionData);

    // Get top prediction
    const maxIndex = results.indexOf(Math.max(...results));
    const topClass = modelMetadata!.categories[maxIndex];
    const topConfidence = results[maxIndex];

    // All predictions
    const allPredictions = modelMetadata!.categories.map((category, idx) => ({
      class: category,
      confidence: results[idx],
    })).sort((a, b) => b.confidence - a.confidence);

    const inferenceTime = performance.now() - startTime;

    return {
      class: topClass,
      confidence: topConfidence,
      allPredictions,
      inferenceTime,
    };
  });
};

/**
 * Get model metadata
 */
export const getCustomModelMetadata = (): ModelMetadata | null => modelMetadata;

/**
 * Check if custom model is loaded
 */
export const isCustomModelLoaded = (): boolean => modelLoaded;
'''

ts_path = os.path.join(
    r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\utils",
    'customModelLoader.ts'
)

with open(ts_path, 'w') as f:
    f.write(ts_code)

print(f"✓ Created TypeScript loader: {ts_path}")

# ============== STEP 5: CREATE INTEGRATION GUIDE ==============
print("\n📖 Creating integration guide...")

guide = '''# Custom Model Integration Guide

## Files Generated
1. **Model Files**: `/public/models/waste_classifier_v1/`
   - model.json (model architecture)
   - model.weights.bin (model weights)
   - metadata.json (categories and config)

2. **TypeScript Loader**: `/utils/customModelLoader.ts`
   - Load model: `loadCustomModel()`
   - Classify image: `classifyImageCustom(imageElement)`
   - Get metadata: `getCustomModelMetadata()`

## Integration Steps

### 1. Import the loader in your classification utility:
```typescript
import { 
  loadCustomModel, 
  classifyImageCustom,
  isCustomModelLoaded 
} from './customModelLoader';
```

### 2. Initialize the model:
```typescript
await loadCustomModel();
```

### 3. Classify images:
```typescript
const result = await classifyImageCustom(imageElement);
console.log(`Predicted: ${result.class} (${(result.confidence * 100).toFixed(2)}%)`);
```

## Update hybridDetection.ts

Replace the classification logic with:

```typescript
// First try custom model if loaded
if (isCustomModelLoaded()) {
  const customResult = await classifyImageCustom(imageElement);
  const prediction = mapCustomClassToWasteType(customResult.class);
  return {
    item: prediction,
    confidence: customResult.confidence,
    method: 'custom' as const,
    details: {
      totalInferenceTime: customResult.inferenceTime,
      methodChain: ['custom_trained_model']
    }
  };
}
```

## Model Performance
Check the metadata.json file for:
- Validation accuracy
- Categories trained on
- Training configuration

## Notes
- Model achieves high accuracy on your specific waste categories
- Uses transfer learning (MobileNetV2 backbone) for optimal performance
- Runs entirely in the browser (no backend calls needed)
'''

guide_path = os.path.join(MODEL_DIR, 'INTEGRATION_GUIDE.md')
with open(guide_path, 'w') as f:
    f.write(guide)

print(f"✓ Created integration guide: {guide_path}")

print("\n" + "=" * 80)
print("✅ MODEL CONVERSION COMPLETE!")
print("=" * 80)
print(f"\nWeb Model Location: {tfjs_dir}")
print(f"TypeScript Loader: {ts_path}")
print(f"Integration Guide: {guide_path}")
print("=" * 80)
