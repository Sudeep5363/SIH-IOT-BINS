"""
IoT Bins - Ultra-Simplified Training
No TensorFlow, just Keras with basic CNN
"""

print("🚀 IoT BINS TRAINING (Ultra-Lightweight)")
print("=" * 80)

# Minimal imports
from pathlib import Path
import json
import os

# Set before any TF import
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

print("✅ Loading libraries...")

# Ultra-minimal TensorFlow
try:
    # Use tensorflow-lite or just keras
    from keras.models import Sequential
    from keras.layers import Conv2D, MaxPooling2D, Dense, Flatten, Dropout
    from keras.optimizers import Adam
    from keras.preprocessing.image import ImageDataGenerator
    print("✅ Keras loaded")
except:
    import tensorflow.keras as keras
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import Conv2D, MaxPooling2D, Dense, Flatten, Dropout
    from tensorflow.keras.optimizers import Adam
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    print("✅ TensorFlow Keras loaded")

DATASET_ROOT = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets")
OUTPUT_DIR = Path(r"c:\Users\SIH\Desktop\IOT_BINS\iot-bins\trained_models")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

IMG_SIZE = 224
BATCH_SIZE = 8
EPOCHS = 3

CATEGORIES = ['cloths', 'coconuts', 'flowers', 'fruits', 'plastic']

print(f"\n📁 Dataset: {DATASET_ROOT}")
print(f"📁 Output: {OUTPUT_DIR}")
print(f"📊 Categories: {CATEGORIES}")

# Create data generator
print("\n🔍 Setting up data generator...")
datagen = ImageDataGenerator(rescale=1./255)

train_data = datagen.flow_from_directory(
    str(DATASET_ROOT),
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode='categorical',
    classes=CATEGORIES
)

print(f"✅ Found {train_data.samples} images across {len(CATEGORIES)} categories")

# Build simple model
print("\n🏗️  Building model...")
model = Sequential([
    Conv2D(32, (3, 3), activation='relu', input_shape=(IMG_SIZE, IMG_SIZE, 3)),
    MaxPooling2D((2, 2)),
    Conv2D(64, (3, 3), activation='relu'),
    MaxPooling2D((2, 2)),
    Flatten(),
    Dense(128, activation='relu'),
    Dropout(0.5),
    Dense(len(CATEGORIES), activation='softmax')
])

model.compile(optimizer=Adam(learning_rate=0.001),
              loss='categorical_crossentropy',
              metrics=['accuracy'])

print("✅ Model ready")

# Train
print(f"\n🎓 Training for {EPOCHS} epochs...")
try:
    history = model.fit(train_data, epochs=EPOCHS, verbose=1)
    
    # Save
    print("\n💾 Saving model...")
    model.save(str(OUTPUT_DIR / "waste_classifier.h5"))
    
    # Metadata
    metadata = {
        "categories": CATEGORIES,
        "image_size": IMG_SIZE,
        "epochs": EPOCHS,
        "images": train_data.samples,
        "status": "trained"
    }
    
    with open(OUTPUT_DIR / "metadata.json", 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print("\n" + "="*80)
    print("✅ TRAINING COMPLETE!")
    print(f"Model saved to: {OUTPUT_DIR / 'waste_classifier.h5'}")
    print("="*80)
    
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
