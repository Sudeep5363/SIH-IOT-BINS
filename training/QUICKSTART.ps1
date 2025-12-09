#!/usr/bin/env pwsh
# Quick Reference - IoT Bins Training Commands

Write-Host @"
╔════════════════════════════════════════════════════════════════╗
║           IoT Bins - Model Training Quick Reference           ║
╚════════════════════════════════════════════════════════════════╝

📍 LOCATION: c:\Users\SIH\Desktop\IOT_BINS\iot-bins\training

─────────────────────────────────────────────────────────────────
🚀 QUICK START (All-in-One)
─────────────────────────────────────────────────────────────────

  cd c:\Users\SIH\Desktop\IOT_BINS\iot-bins\training
  .\run_training.ps1

  ⏱️  Takes 30-60 minutes depending on your hardware

─────────────────────────────────────────────────────────────────
🔧 MANUAL STEPS (If preferred)
─────────────────────────────────────────────────────────────────

1️⃣  Create virtual environment:
    python -m venv venv

2️⃣  Activate virtual environment:
    venv\Scripts\activate

3️⃣  Install dependencies:
    pip install -r requirements.txt

4️⃣  Train model:
    python train_model.py

5️⃣  Convert to web format:
    python convert_to_web.py

6️⃣  Test model (optional):
    python test_model.py

─────────────────────────────────────────────────────────────────
📁 FILES CREATED
─────────────────────────────────────────────────────────────────

After training, check:
  📂 trained_models/
     ├── waste_classifier_v1_final.h5
     ├── waste_classifier_v1/
     ├── waste_classifier_v1_tfjs/
     ├── waste_classifier_v1_metadata.json
     └── waste_classifier_v1_training_history.png

  📂 public/models/
     └── waste_classifier_v1/           (Web format)

  📂 utils/
     └── customModelLoader.ts           (React integration)

─────────────────────────────────────────────────────────────────
🔗 INTEGRATE WITH YOUR APP
─────────────────────────────────────────────────────────────────

1. Update hybridDetection.ts:
   - Import from customModelLoader.ts
   - Call loadCustomModel()
   - Use classifyImageCustom()

2. Restart dev server:
   npm run dev

─────────────────────────────────────────────────────────────────
📊 DATASET LOCATION
─────────────────────────────────────────────────────────────────

  c:\Users\SIH\Desktop\IOT_BINS\iot-bins\datasets\
  ├── cloths/
  ├── coconuts/
  ├── flowers/
  ├── fruits/
  └── plastic/

─────────────────────────────────────────────────────────────────
⚙️  CONFIGURATION (Edit train_model.py if needed)
─────────────────────────────────────────────────────────────────

  IMG_SIZE = 224              ← Image input size
  BATCH_SIZE = 32             ← Reduce if out of memory
  EPOCHS = 100                ← Training epochs
  LEARNING_RATE = 0.001       ← Initial learning rate

─────────────────────────────────────────────────────────────────
🐛 TROUBLESHOOTING
─────────────────────────────────────────────────────────────────

❌ "Python not found"
   → Install Python 3.8+ from python.org

❌ "ModuleNotFoundError"
   → Run: pip install -r requirements.txt

❌ "Out of memory"
   → Reduce BATCH_SIZE to 16 or 8 in train_model.py

❌ "No images found"
   → Verify dataset path is correct
   → Check image extensions (.jpg, .png, .jpeg)

❌ "Low accuracy"
   → Add more training images (300+ per category)
   → Check image quality
   → Increase EPOCHS

─────────────────────────────────────────────────────────────────
📚 DOCUMENTATION
─────────────────────────────────────────────────────────────────

  📖 TRAINING_SETUP.md         ← Main setup guide
  📖 README.md                 ← Training details
  📖 INTEGRATION_GUIDE.md      ← React integration
  📄 requirements.txt          ← Python dependencies

─────────────────────────────────────────────────────────────────
✨ WHAT YOU'LL GET
─────────────────────────────────────────────────────────────────

✅ Custom CNN model trained on YOUR dataset
✅ 85-95% accuracy (realistic expectation)
✅ Browser-compatible model (no server needed)
✅ Full TypeScript integration
✅ Training performance graphs
✅ Model metadata with statistics

─────────────────────────────────────────────────────────────────
🎯 EXPECTED TIMELINE
─────────────────────────────────────────────────────────────────

⏱️  Data loading:       2-5 minutes
⏱️  Model training:     20-45 minutes
⏱️  Fine-tuning:        5-10 minutes
⏱️  Conversion:         2-3 minutes
────────────────────
⏱️  Total:             30-60 minutes

─────────────────────────────────────────────────────────────────
🚀 READY? LET'S GO!
─────────────────────────────────────────────────────────────────

  cd c:\Users\SIH\Desktop\IOT_BINS\iot-bins\training
  .\run_training.ps1

  And then: Check the results! 🎉

═════════════════════════════════════════════════════════════════
"@
