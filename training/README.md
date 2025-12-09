# 🚀 IoT Bins - Model Training Guide

## Quick Start

Follow these steps to train your custom waste classification model:

### Step 1: Install Python Dependencies

```bash
cd c:\Users\SIH\Desktop\IOT_BINS\iot-bins\training

# Create virtual environment (recommended)
python -m venv venv
venv\Scripts\activate

# Install requirements
pip install -r requirements.txt
```

### Step 2: Verify Dataset

Your dataset should be organized as:
```
datasets/
├── cloths/
│   ├── images_original/
│   └── images_compressed/
├── coconuts/
├── flowers/
├── fruits/
│   ├── Bannana/archive/banana_classification/
│   └── Fruits Classification/
└── plastic/
    └── plastic_images/
```

The training script will recursively find all `.jpg`, `.png`, `.jpeg` files.

### Step 3: Train the Model

```bash
python train_model.py
```

This will:
- Load all images from your dataset
- Build a CNN using MobileNetV2 (transfer learning)
- Train for up to 100 epochs with validation
- Fine-tune the model for better accuracy
- Evaluate on validation set
- Save models in multiple formats (H5, SavedModel, TensorFlow.js)

**Estimated Time**: 30-60 minutes (depending on your hardware and dataset size)

### Step 4: Convert for Web

```bash
python convert_to_web.py
```

This will:
- Convert the H5 model to TensorFlow.js format
- Copy metadata
- Generate TypeScript loader module
- Create files in `/public/models/waste_classifier_v1/`

### Step 5: Update Your React App

The TypeScript loader has been created at `utils/customModelLoader.ts`

Update your `hybridDetection.ts` to use the custom model:

```typescript
import { loadCustomModel, classifyImageCustom } from './customModelLoader';

// In your initialization
await loadCustomModel();

// In your classification function
const result = await classifyImageCustom(imageElement);
```

## Model Architecture

- **Base Model**: MobileNetV2 (ImageNet pre-trained)
- **Input Size**: 224×224 pixels
- **Categories**: cloths, coconuts, flowers, fruits, plastic
- **Training Strategy**: Transfer Learning + Fine-tuning
- **Data Augmentation**: Random flip, rotation, zoom

## Expected Performance

With your dataset:
- **Training Accuracy**: 95%+ typically achieved
- **Validation Accuracy**: 80-95% (depends on dataset quality)
- **Model Size**: ~10-15 MB (suitable for web)

## Troubleshooting

### "No images found" error
- Verify images are in correct subdirectories
- Check file extensions (.jpg, .png, .jpeg, .gif, .bmp)
- Use absolute paths in the script

### Out of Memory
- Reduce `BATCH_SIZE` in `train_model.py` (default: 32 → try 16 or 8)
- Reduce image count for testing
- Use GPU if available: `pip install tensorflow-gpu`

### Low Accuracy
- Ensure dataset has sufficient images per category (50+ minimum)
- Check image quality
- Increase `EPOCHS` (default: 100)
- Verify categories are well-separated

## Configuration

Edit these variables in `train_model.py`:

```python
IMG_SIZE = 224              # Input image size
BATCH_SIZE = 32             # Batch size
EPOCHS = 100                # Number of epochs
LEARNING_RATE = 0.001       # Initial learning rate
VALIDATION_SPLIT = 0.2      # Validation percentage
```

## Output Files

After training, you'll have in `trained_models/`:
- `waste_classifier_v1_final.h5` - Final model (H5 format)
- `waste_classifier_v1/` - SavedModel format
- `waste_classifier_v1_tfjs/` - TensorFlow.js format (use this for web)
- `waste_classifier_v1_metadata.json` - Model metadata
- `waste_classifier_v1_training_history.png` - Training graphs

## Integration with Your App

1. Ensure model files are copied to `/public/models/`
2. Import `customModelLoader.ts` in your components
3. Call `loadCustomModel()` on app startup
4. Use `classifyImageCustom()` instead of pre-trained models

## Performance Tips

✅ **To improve accuracy**:
- Collect more training data (300+ images per category)
- Ensure consistent lighting and angles
- Remove blur/poor quality images
- Use data augmentation

✅ **For faster training**:
- Use GPU (NVIDIA with CUDA)
- Reduce image size (IMG_SIZE = 160)
- Reduce EPOCHS or increase learning rate

✅ **For deployment**:
- Model runs entirely in browser (no server needed)
- Works offline after loading
- Compatible with all modern browsers

## Next Steps

1. ✅ Run training: `python train_model.py`
2. ✅ Convert for web: `python convert_to_web.py`
3. ✅ Update React app with loader
4. ✅ Test in browser

---

**Questions?** Check the integration guide or the generated metadata.json for model details.
