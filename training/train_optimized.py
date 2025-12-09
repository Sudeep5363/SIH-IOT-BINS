"""
IoT Bins - Memory-Efficient Model Training
Uses data generators to avoid loading all images into memory
"""

import os
import sys
import json
from pathlib import Path
from pathlib import Path

os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'  # Reduce TF logging

import warnings
warnings.filterwarnings('ignore')

print("🚀 IoT BINS - TRAINING INITIATED (Memory-Efficient Mode)")
print("=" * 80)

# Configuration
DATASET_ROOT = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets")
OUTPUT_DIR = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\trained_models")
IMG_SIZE = 224
BATCH_SIZE = 8
EPOCHS = 5

CATEGORIES = ['cloths', 'coconuts', 'flowers', 'fruits', 'plastic']

print(f"📁 Dataset root: {DATASET_ROOT}")
print(f"📁 Output directory: {OUTPUT_DIR}")
print(f"📊 Categories: {CATEGORIES}")
print(f"🖼️  Image size: {IMG_SIZE}x{IMG_SIZE}")
print(f"📦 Batch size: {BATCH_SIZE}")
print("")

# Create output directory
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Import TensorFlow
try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    print("✅ TensorFlow loaded successfully")
except ImportError as e:
    print(f"❌ Failed to import TensorFlow: {e}")
    sys.exit(1)

# Step 1: Setup data generators
print("\n🔍 STEP 1: Setting up Data Generators...")

train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    fill_mode='nearest'
)

val_datagen = ImageDataGenerator(rescale=1./255)

# Create temporary directory structure for train/val split
temp_train_dir = Path("/tmp/iot_train")
temp_val_dir = Path("/tmp/iot_val")

train_datagen_flow = train_datagen.flow_from_directory(
    str(DATASET_ROOT),
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    classes=CATEGORIES
)

print(f"✅ Data generators configured")
print(f"  Classes: {train_datagen_flow.class_indices}")

# Step 2: Build model
print("\n🏗️  STEP 2: Building Model...")

model = keras.Sequential([
    layers.Input(shape=(IMG_SIZE, IMG_SIZE, 3)),
    
    # Data augmentation
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.1),
    
    # Convolutional layers
    layers.Conv2D(32, 3, activation='relu', padding='same'),
    layers.MaxPooling2D(2),
    layers.Conv2D(64, 3, activation='relu', padding='same'),
    layers.MaxPooling2D(2),
    layers.Conv2D(128, 3, activation='relu', padding='same'),
    layers.MaxPooling2D(2),
    layers.Conv2D(256, 3, activation='relu', padding='same'),
    layers.MaxPooling2D(2),
    
    # Dense layers
    layers.Flatten(),
    layers.Dense(512, activation='relu'),
    layers.Dropout(0.5),
    layers.Dense(256, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(len(CATEGORIES), activation='softmax')
])

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=0.001),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

print("Model Architecture:")
model.summary()

# Step 3: Train model
print("\n🎓 STEP 3: Training Model...")
print(f"  Epochs: {EPOCHS}")
print(f"  Batch Size: {BATCH_SIZE}")
print("")

try:
    history = model.fit(
        train_datagen_flow,
        epochs=EPOCHS,
        verbose=1
    )
    
    print("\n✅ Training Complete!")
    
    # Save model
    model_path = OUTPUT_DIR / "waste_classifier.h5"
    model.save(model_path)
    print(f"  ✓ Saved: {model_path}")
    
    # Save metadata
    final_accuracy = float(history.history['accuracy'][-1])
    final_loss = float(history.history['loss'][-1])
    
    metadata = {
        "categories": CATEGORIES,
        "image_size": IMG_SIZE,
        "final_accuracy": final_accuracy,
        "final_loss": final_loss,
        "epochs_trained": EPOCHS,
        "batch_size": BATCH_SIZE,
        "model_type": "CNN",
        "training_date": str(Path(__file__).stat().st_mtime),
        "notes": "Memory-efficient training with data generators"
    }
    
    metadata_path = OUTPUT_DIR / "metadata.json"
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    print(f"  ✓ Saved metadata: {metadata_path}")
    
    print("\n" + "="*80)
    print("✅ MODEL TRAINING SUCCESSFUL!")
    print("="*80)
    print(f"Final Accuracy: {final_accuracy*100:.2f}%")
    print(f"Final Loss: {final_loss:.4f}")
    print(f"Model saved to: {model_path}")
    
except Exception as e:
    print(f"❌ Training error: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
