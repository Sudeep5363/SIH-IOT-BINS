"""
IoT Bins - Custom Waste Classification Model Training
Trains a CNN model on the provided waste dataset for high accuracy classification
"""

import os
import sys
import json
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
from pathlib import Path
import shutil

# ============== CONFIG ==============
DATASET_ROOT = r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets"
OUTPUT_DIR = r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\trained_models"
MODEL_NAME = "waste_classifier_v1"
IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 100
LEARNING_RATE = 0.001
VALIDATION_SPLIT = 0.2

# ============== CATEGORIES ==============
CATEGORIES = [
    'cloths',
    'coconuts', 
    'flowers',
    'fruits',
    'plastic'
]

print("=" * 80)
print("🚀 IoT BINS - WASTE CLASSIFICATION MODEL TRAINING")
print("=" * 80)

# Create output directory
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ============== STEP 1: PREPARE DATASET ==============
print("\n📊 STEP 1: Preparing Dataset...")

def find_images(root_path, category):
    """Recursively find all images in category directories"""
    images = []
    root = Path(root_path) / category
    
    if not root.exists():
        print(f"⚠️  Category {category} not found at {root}")
        return images
    
    # Look for images in subdirectories (recursive)
    for img_path in root.rglob('*'):
        if img_path.suffix.lower() in ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']:
            images.append(str(img_path))
    
    print(f"  ✓ Found {len(images)} images for {category}")
    return images

# Collect all images
all_images = []
all_labels = []

for category_idx, category in enumerate(CATEGORIES):
    images = find_images(DATASET_ROOT, category)
    all_images.extend(images)
    all_labels.extend([category_idx] * len(images))

print(f"\n✅ Total images collected: {len(all_images)}")
print(f"   Categories: {CATEGORIES}")

if len(all_images) == 0:
    print("❌ ERROR: No images found in dataset!")
    print(f"   Checked in: {DATASET_ROOT}")
    sys.exit(1)

# ============== STEP 2: LOAD AND PREPROCESS IMAGES ==============
print("\n🖼️  STEP 2: Loading and Preprocessing Images...")

def load_and_preprocess_image(img_path, img_size=IMG_SIZE):
    """Load and preprocess image"""
    try:
        img = tf.keras.preprocessing.image.load_img(img_path, target_size=(img_size, img_size))
        img_array = tf.keras.preprocessing.image.img_to_array(img)
        img_array = img_array / 255.0  # Normalize to [0, 1]
        return img_array
    except Exception as e:
        print(f"⚠️  Failed to load {img_path}: {e}")
        return None

# Load all images
images_data = []
labels_data = []
failed_count = 0

print("  Loading images...")
for idx, (img_path, label) in enumerate(zip(all_images, all_labels)):
    if (idx + 1) % 50 == 0:
        print(f"    Loaded {idx + 1}/{len(all_images)} images...")
    
    img = load_and_preprocess_image(img_path)
    if img is not None:
        images_data.append(img)
        labels_data.append(label)
    else:
        failed_count += 1

X = np.array(images_data, dtype=np.float32)
y = np.array(labels_data)

print(f"\n✅ Successfully loaded: {len(images_data)} images")
if failed_count > 0:
    print(f"⚠️  Failed to load: {failed_count} images")

print(f"   Shape: {X.shape}")
print(f"   Classes: {len(np.unique(y))}")

# ============== STEP 3: SPLIT DATA ==============
print("\n🔀 STEP 3: Splitting Data (Train/Validation)...")

from sklearn.model_selection import train_test_split

X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=VALIDATION_SPLIT, random_state=42, stratify=y
)

print(f"  ✓ Training samples: {len(X_train)}")
print(f"  ✓ Validation samples: {len(X_val)}")

# ============== STEP 4: BUILD MODEL ==============
print("\n🏗️  STEP 4: Building Deep CNN Model...")

# Use transfer learning with MobileNetV2 for better accuracy
base_model = tf.keras.applications.MobileNetV2(
    input_shape=(IMG_SIZE, IMG_SIZE, 3),
    include_top=False,
    weights='imagenet'
)

# Freeze base model layers initially
base_model.trainable = False

model = models.Sequential([
    layers.Input(shape=(IMG_SIZE, IMG_SIZE, 3)),
    
    # Data augmentation layer
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.1),
    layers.RandomZoom(0.1),
    
    # Preprocessing for MobileNetV2
    tf.keras.applications.mobilenet_v2.preprocess_input,
    
    # Transfer learning base
    base_model,
    
    # Custom top layers
    layers.GlobalAveragePooling2D(),
    layers.Dense(256, activation='relu'),
    layers.Dropout(0.5),
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(len(CATEGORIES), activation='softmax')
])

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

print(f"  ✓ Model created with {model.count_params()} parameters")
model.summary()

# ============== STEP 5: TRAIN MODEL ==============
print("\n🎓 STEP 5: Training Model...")

callbacks = [
    EarlyStopping(
        monitor='val_loss',
        patience=15,
        restore_best_weights=True,
        verbose=1
    ),
    ModelCheckpoint(
        os.path.join(OUTPUT_DIR, f'{MODEL_NAME}_best.h5'),
        monitor='val_accuracy',
        save_best_only=True,
        verbose=1
    ),
    ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=5,
        min_lr=1e-7,
        verbose=1
    )
]

history = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=EPOCHS,
    batch_size=BATCH_SIZE,
    callbacks=callbacks,
    verbose=1
)

print("\n✅ Training Complete!")

# ============== STEP 6: FINE-TUNE (UNFREEZE SOME LAYERS) ==============
print("\n🔧 STEP 6: Fine-tuning with Unfrozen Layers...")

# Unfreeze last few layers of base model
base_model.trainable = True
for layer in base_model.layers[:-30]:
    layer.trainable = False

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE / 10),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)

history_finetune = model.fit(
    X_train, y_train,
    validation_data=(X_val, y_val),
    epochs=30,
    batch_size=BATCH_SIZE,
    callbacks=callbacks,
    verbose=1
)

print("\n✅ Fine-tuning Complete!")

# ============== STEP 7: EVALUATE MODEL ==============
print("\n📈 STEP 7: Evaluating Model...")

# Evaluate on validation set
val_loss, val_accuracy = model.evaluate(X_val, y_val)
print(f"\n  Validation Accuracy: {val_accuracy * 100:.2f}%")
print(f"  Validation Loss: {val_loss:.4f}")

# Predictions
y_pred = model.predict(X_val)
y_pred_classes = np.argmax(y_pred, axis=1)

# Classification report
print("\n  Classification Report:")
print(classification_report(y_val, y_pred_classes, target_names=CATEGORIES))

# ============== STEP 8: SAVE MODELS ==============
print("\n💾 STEP 8: Saving Models...")

# Save as H5
h5_path = os.path.join(OUTPUT_DIR, f'{MODEL_NAME}_final.h5')
model.save(h5_path)
print(f"  ✓ Saved H5: {h5_path}")

# Save as SavedModel format
saved_model_path = os.path.join(OUTPUT_DIR, MODEL_NAME)
model.save(saved_model_path)
print(f"  ✓ Saved SavedModel: {saved_model_path}")

# Convert to TensorFlow.js
print("\n  Converting to TensorFlow.js format...")
tfjs_path = os.path.join(OUTPUT_DIR, f'{MODEL_NAME}_tfjs')
os.makedirs(tfjs_path, exist_ok=True)

try:
    import subprocess
    result = subprocess.run([
        sys.executable, '-m', 'tensorflowjs_converter',
        '--input_format', 'tf_saved_model',
        saved_model_path,
        tfjs_path
    ], capture_output=True, text=True)
    
    if result.returncode == 0:
        print(f"  ✓ Converted to TensorFlow.js: {tfjs_path}")
    else:
        print(f"  ⚠️  Conversion warning: {result.stderr}")
except Exception as e:
    print(f"  ⚠️  Could not convert to TensorFlow.js: {e}")
    print("     You can convert manually using: tensorflowjs_converter")

# ============== STEP 9: SAVE METADATA ==============
print("\n📝 STEP 9: Saving Metadata...")

metadata = {
    "model_name": MODEL_NAME,
    "version": "1.0",
    "categories": CATEGORIES,
    "image_size": IMG_SIZE,
    "total_images": len(X),
    "training_samples": len(X_train),
    "validation_samples": len(X_val),
    "validation_accuracy": float(val_accuracy),
    "validation_loss": float(val_loss),
    "epochs_trained": len(history.history['loss']) + len(history_finetune.history['loss']),
    "architecture": "MobileNetV2 + Custom Dense Layers (Transfer Learning)",
    "batch_size": BATCH_SIZE,
    "learning_rate": LEARNING_RATE,
}

metadata_path = os.path.join(OUTPUT_DIR, f'{MODEL_NAME}_metadata.json')
with open(metadata_path, 'w') as f:
    json.dump(metadata, f, indent=2)

print(f"  ✓ Saved metadata: {metadata_path}")

# ============== STEP 10: CREATE VISUALIZATION ==============
print("\n📊 STEP 10: Creating Training Visualization...")

fig, axes = plt.subplots(1, 2, figsize=(14, 5))

# Combine histories
all_loss = history.history['loss'] + history_finetune.history['loss']
all_val_loss = history.history['val_loss'] + history_finetune.history['val_loss']
all_acc = history.history['accuracy'] + history_finetune.history['accuracy']
all_val_acc = history.history['val_accuracy'] + history_finetune.history['val_accuracy']

# Plot loss
axes[0].plot(all_loss, label='Training Loss')
axes[0].plot(all_val_loss, label='Validation Loss')
axes[0].axvline(len(history.history['loss']), color='red', linestyle='--', label='Fine-tune Start')
axes[0].set_title('Model Loss')
axes[0].set_xlabel('Epoch')
axes[0].set_ylabel('Loss')
axes[0].legend()
axes[0].grid(True)

# Plot accuracy
axes[1].plot(all_acc, label='Training Accuracy')
axes[1].plot(all_val_acc, label='Validation Accuracy')
axes[1].axvline(len(history.history['accuracy']), color='red', linestyle='--', label='Fine-tune Start')
axes[1].set_title('Model Accuracy')
axes[1].set_xlabel('Epoch')
axes[1].set_ylabel('Accuracy')
axes[1].legend()
axes[1].grid(True)

plt.tight_layout()
plot_path = os.path.join(OUTPUT_DIR, f'{MODEL_NAME}_training_history.png')
plt.savefig(plot_path)
print(f"  ✓ Saved training plot: {plot_path}")

print("\n" + "=" * 80)
print("✅ TRAINING COMPLETE!")
print("=" * 80)
print(f"\nModel Files Location: {OUTPUT_DIR}")
print(f"  - Final Model (H5): {h5_path}")
print(f"  - SavedModel: {saved_model_path}")
print(f"  - TensorFlow.js: {tfjs_path}")
print(f"  - Metadata: {metadata_path}")
print(f"\nValidation Accuracy: {val_accuracy * 100:.2f}%")
print("=" * 80)
