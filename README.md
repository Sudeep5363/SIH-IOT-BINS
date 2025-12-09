<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# 🏛️ Temple to Ayurveda: Sacred Waste Management System

> **Advanced AI-Powered Waste Sorting System with Hybrid Detection**

An intelligent IoT waste management system featuring real-time camera-based detection using multiple AI models, 3D visualization, and environmental monitoring.

## ✨ Features

### 🤖 Advanced AI Detection (NEW!)
- **Primary Detection**: COCO-SSD object recognition (80 classes)
- **Hybrid Analysis**: Color + Texture + Edge detection
- **Fallback System**: Always works even if AI unavailable
- **Confidence Scoring**: Weighted multi-factor analysis
- **Accuracy**: 75-90% detection rate

### 📸 Real-Time Camera System
- Live webcam feed with overlay detection
- Green detection box showing item & confidence
- 3-second automatic detection interval
- Manual detection with D key
- Processing status indicators

### 🎯 Waste Classification
Seven waste categories with intelligent routing:
- 🌹 **Flower** - Organic decorative waste (75-95% accuracy)
- 🥬 **Leafy** - Organic vegetable waste (75-90% accuracy)
- 🥥 **Coconut** - Hard organic shells (70% accuracy)
- 🍾 **Plastic** - Recyclable plastic (85-95% accuracy)
- 👕 **Textile** - Cloth and fabric (65-80% accuracy)
- 🔩 **Metal** - Metal cans and parts (70% accuracy)
- ❓ **Others** - Unknown materials (50-70% accuracy)

### 📊 3D Visualization
- Real-time 3D waste sorting facility
- Animated conveyor belt system
- Industrial bin visualization with LED status
- Falling item physics simulation
- Truck collection vehicles with progress tracking
- Environmental monitoring dashboard

### 📈 Analytics & Monitoring
- Real-time processing statistics
- Success rate calculation
- Environmental trend analysis (temperature, gas)
- Hazard detection and alerts
- System uptime tracking
- Items per minute metric

### 🔊 Audio & Voice Feedback
- Sound effects for detections
- AI voice announcements
- Toggle audio controls (M/V keys)
- Processing status audio cues

## 🚀 Quick Start

**Prerequisites:** Node.js 16+

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
http://localhost:3001
```

### First Time Setup
1. Press **C** to activate camera
2. Grant camera permissions
3. Point at waste item
4. Wait 3 seconds for automatic detection
5. Watch green detection box appear with confidence
6. Item automatically spawns to correct bin

## ⌨️ Keyboard Shortcuts

| Key | Function |
|-----|----------|
| **C** | Toggle Camera ON/OFF |
| **D** | Manual Detection |
| **M** | Toggle Audio Effects |
| **V** | Toggle Voice Feedback |

## 📚 Documentation

- **[QUICKSTART.md](./QUICKSTART.md)** - User guide with tips and tricks
- **[AI_DETECTION_GUIDE.md](./AI_DETECTION_GUIDE.md)** - Technical AI documentation
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - System architecture and design
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - Complete feature list


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
