"""
IoT Bins - Simplified Model Training
Uses Keras directly with optimized imports
"""

import os
import sys
import json
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

import numpy as np
from PIL import Image
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import matplotlib.pyplot as plt

print("🚀 IoT BINS - TRAINING INITIATED")
print("=" * 80)

# Configuration
DATASET_ROOT = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets")
OUTPUT_DIR = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\trained_models")
IMG_SIZE = 224
BATCH_SIZE = 16

CATEGORIES = ['cloths', 'coconuts', 'flowers', 'fruits', 'plastic']

print(f"📁 Dataset root: {DATASET_ROOT}")
print(f"📁 Output directory: {OUTPUT_DIR}")
print(f"📊 Categories: {CATEGORIES}")
print(f"🖼️  Image size: {IMG_SIZE}x{IMG_SIZE}")
print("")

# Create output directory
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Step 1: Load all images
print("🔍 STEP 1: Loading Dataset Images...")
all_images = []
all_labels = []
label_encoder = LabelEncoder()
label_encoder.fit(CATEGORIES)

for category_idx, category in enumerate(CATEGORIES):
    category_path = DATASET_ROOT / category
    if not category_path.exists():
        print(f"  ⚠️  {category}: NOT FOUND")
        continue
    
    images = list(category_path.rglob("*"))
    image_files = [f for f in images if f.suffix.lower() in ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']]
    
    print(f"  ✓ {category}: {len(image_files)} images")
    all_labels.extend([category] * len(image_files))
    all_images.extend([str(f) for f in image_files])

print(f"\n✅ Total images found: {len(all_images)}")

if len(all_images) == 0:
    print("❌ ERROR: No images found!")
    sys.exit(1)

# Step 2: Load and preprocess images
print("\n🖼️  STEP 2: Loading and Preprocessing Images...")
X = []
y = []
failed = 0

for idx, (img_path, label) in enumerate(zip(all_images, all_labels)):
    if (idx + 1) % 500 == 0:
        print(f"  Loaded {idx + 1}/{len(all_images)}...")
    
    try:
        img = Image.open(img_path).convert('RGB')
        img = img.resize((IMG_SIZE, IMG_SIZE))
        img_array = np.array(img, dtype=np.float32) / 255.0
        X.append(img_array)
        y.append(label)
    except Exception as e:
        failed += 1

X = np.array(X)
y_labels = np.array(y)
y_encoded = label_encoder.transform(y_labels)

print(f"✅ Loaded: {len(X)} images")
if failed > 0:
    print(f"⚠️  Failed: {failed} images")

print(f"Shape: {X.shape}")

# Step 3: Split data
print("\n🔀 STEP 3: Splitting Data...")
X_train, X_val, y_train, y_val = train_test_split(
    X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
)
print(f"  ✓ Train: {len(X_train)} samples")
print(f"  ✓ Validation: {len(X_val)} samples")

# Step 4: Build and train model
print("\n🏗️  STEP 4: Building and Training Model...")
try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers
    
    # Build model
    model = keras.Sequential([
        layers.Input(shape=(IMG_SIZE, IMG_SIZE, 3)),
        layers.Conv2D(32, 3, activation='relu'),
        layers.MaxPooling2D(2),
        layers.Conv2D(64, 3, activation='relu'),
        layers.MaxPooling2D(2),
        layers.Flatten(),
        layers.Dense(128, activation='relu'),
        layers.Dropout(0.5),
        layers.Dense(len(CATEGORIES), activation='softmax')
    ])
    
    model.compile(
        optimizer='adam',
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    print("  Training...")
    history = model.fit(
        X_train, y_train,
        validation_data=(X_val, y_val),
        epochs=20,
        batch_size=BATCH_SIZE,
        verbose=1
    )
    
    # Evaluate
    val_loss, val_acc = model.evaluate(X_val, y_val)
    print(f"\n✅ Validation Accuracy: {val_acc*100:.2f}%")
    
    # Save model
    model_path = OUTPUT_DIR / "waste_classifier.h5"
    model.save(model_path)
    print(f"  ✓ Saved: {model_path}")
    
    # Save metadata
    metadata = {
        "categories": CATEGORIES,
        "image_size": IMG_SIZE,
        "total_images": len(all_images),
        "train_samples": len(X_train),
        "val_samples": len(X_val),
        "val_accuracy": float(val_acc),
        "val_loss": float(val_loss)
    }
    
    metadata_path = OUTPUT_DIR / "metadata.json"
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    print(f"  ✓ Saved metadata: {metadata_path}")
    
except Exception as e:
    print(f"❌ Training error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n" + "="*80)
print("✅ TRAINING COMPLETE!")
print("="*80)
