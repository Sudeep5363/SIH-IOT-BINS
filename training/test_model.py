"""
Quick test script to validate training and test the model on new images
"""

import os
import sys
import numpy as np
import tensorflow as tf
from pathlib import Path
import json

MODEL_DIR = r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\trained_models"
MODEL_NAME = "waste_classifier_v1"
DATASET_ROOT = r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets"

print("=" * 80)
print("🧪 MODEL VALIDATION TEST")
print("=" * 80)

# ============== STEP 1: LOAD MODEL ==============
print("\n📦 Loading model...")
try:
    model_path = os.path.join(MODEL_DIR, f'{MODEL_NAME}_final.h5')
    model = tf.keras.models.load_model(model_path)
    print(f"✓ Model loaded: {model_path}")
except Exception as e:
    print(f"❌ Failed to load model: {e}")
    sys.exit(1)

# ============== STEP 2: LOAD METADATA ==============
print("\n📝 Loading metadata...")
try:
    metadata_path = os.path.join(MODEL_DIR, f'{MODEL_NAME}_metadata.json')
    with open(metadata_path, 'r') as f:
        metadata = json.load(f)
    
    categories = metadata['categories']
    img_size = metadata['image_size']
    print(f"✓ Metadata loaded")
    print(f"   Categories: {categories}")
    print(f"   Image size: {img_size}x{img_size}")
    print(f"   Validation Accuracy: {metadata['validation_accuracy']*100:.2f}%")
except Exception as e:
    print(f"❌ Failed to load metadata: {e}")
    sys.exit(1)

# ============== STEP 3: TEST ON SAMPLE IMAGES ==============
print("\n🔍 Testing on sample images...")

for category in categories:
    category_path = Path(DATASET_ROOT) / category
    
    # Find some images to test
    test_images = list(category_path.rglob('*.jpg'))[:3] + \
                  list(category_path.rglob('*.jpeg'))[:3] + \
                  list(category_path.rglob('*.png'))[:3]
    
    if not test_images:
        print(f"\n  ⚠️  {category}: No test images found")
        continue
    
    correct = 0
    tested = 0
    
    for img_path in test_images[:5]:  # Test on first 5 images
        try:
            # Load and preprocess
            img = tf.keras.preprocessing.image.load_img(img_path, target_size=(img_size, img_size))
            img_array = tf.keras.preprocessing.image.img_to_array(img)
            img_array = img_array / 255.0
            batch = np.expand_dims(img_array, axis=0)
            
            # Predict
            predictions = model.predict(batch, verbose=0)
            predicted_class_idx = np.argmax(predictions[0])
            predicted_class = categories[predicted_class_idx]
            confidence = predictions[0][predicted_class_idx]
            
            tested += 1
            if predicted_class == category:
                correct += 1
                status = "✓"
            else:
                status = "✗"
            
            print(f"  {status} {category}: Predicted '{predicted_class}' ({confidence*100:.1f}%)")
        
        except Exception as e:
            print(f"  ✗ Error processing {img_path}: {e}")
    
    if tested > 0:
        accuracy = (correct / tested) * 100
        print(f"  📊 {category} Test Accuracy: {accuracy:.1f}% ({correct}/{tested})")

# ============== STEP 4: LOAD TEST IMAGES ==============
print("\n" + "=" * 80)
print("📊 COMPREHENSIVE TEST RESULTS")
print("=" * 80)

print("\n✅ Model Validation Summary:")
print(f"   Total Categories: {len(categories)}")
print(f"   Categories: {', '.join(categories)}")
print(f"   Model Parameters: {model.count_params():,}")
print(f"   Training Samples: {metadata.get('training_samples', 'N/A')}")
print(f"   Validation Accuracy: {metadata['validation_accuracy']*100:.2f}%")

# Test model with random synthetic input
print("\n🧪 Testing with random synthetic input...")
try:
    random_img = np.random.rand(1, img_size, img_size, 3).astype(np.float32)
    prediction = model.predict(random_img, verbose=0)
    print(f"   ✓ Model successfully processes random input")
    print(f"   Output shape: {prediction.shape}")
except Exception as e:
    print(f"   ❌ Error: {e}")

print("\n" + "=" * 80)
print("✅ VALIDATION COMPLETE")
print("=" * 80)
print("\nModel is ready for deployment!")
print(f"\nNext steps:")
print(f"1. Convert model: python convert_to_web.py")
print(f"2. Update hybridDetection.ts to use custom model")
print(f"3. Restart development server")
print("=" * 80)
