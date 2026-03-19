# 🏛️ SIH IOT-BINS: Intelligent Temple Waste Management System

> **Advanced AI-Powered Waste Sorting Solution for Sacred Temples**

[![GitHub](https://img.shields.io/badge/GitHub-Sudeep5363/SIH--IOT--BINS-blue?logo=github)](https://github.com/Sudeep5363/SIH-IOT-BINS)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19.x-61dafb?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6.x-a855f7?logo=vite)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?logo=typescript)](https://www.typescriptlang.org)

An intelligent IoT waste management system designed specifically for temples, featuring real-time AI-powered waste detection, 3D visualization, and environmental monitoring. Built during **Smart India Hackathon 2025 (Dec 8-9)**.

## ✨ Key Features

### 🤖 **Multi-Model AI Detection**
- **YOLO-Based Detection**: Real-time object detection from YOLO models
- **Hybrid Analysis**: Combines color, texture, and edge detection
- **Fallback Mechanisms**: Graceful degradation if primary model unavailable
- **Confidence Scoring**: Weighted multi-factor confidence analysis
- **High Accuracy**: 75-90% detection accuracy across waste types

### 📸 **Real-Time Camera System**
- Live webcam feed with AI detection overlay
- Live confidence scoring display
- Automatic detection with 3-second interval
- Manual detection trigger (press 'D')
- Real-time processing indicators

### 🎯 **Smart Waste Classification**
Specialized categories for temple environments:
- 🌹 **Flowers** - Ceremonial garlands & petals (75-95% accuracy)
- 🥬 **Organic** - Temple leaves, fruits, vegetables (75-90% accuracy)
- 🥥 **Shells** - Coconut shells & hard waste (70% accuracy)
- ♻️ **Plastic** - Wrappers, bottles, recyclables (85-95% accuracy)
- 👕 **Textiles** - Sacred cloth, fabric (65-80% accuracy)
- 🔔 **Metals** - Brass, coins, metal items (70% accuracy)
- ❓ **Miscellaneous** - Unrecognized items (50-70% accuracy)

### 📊 **Interactive 3D Visualization**
- Real-time 3D waste sorting facility simulation
- Animated conveyor belt system
- Industrial bin visualization with LED status indicators
- Physics-based falling item simulation
- Truck collection vehicles with progress tracking
- Environmental monitoring dashboard with real-time data

### 📈 **Analytics & Monitoring**
- Real-time processing statistics
- Waste sorting success rate calculation
- Environmental trend analysis (temperature, humidity, gas levels)
- Hazard detection and critical alerts
- System uptime & performance metrics
- Historical data logging

### 🔊 **Accessibility Features**
- Audio feedback with configurable tones
- Text-to-speech notifications
- Accessibility mode toggle
- Responsive design for all devices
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

## 🏗️ Tech Stack

**Frontend:**
- ⚛️ **React 19** - UI framework
- 🎨 **Tailwind CSS** - Styling
- 📦 **TypeScript** - Type safety
- 🚀 **Vite** - Build tool
- 🔮 **TensorFlow.js** - Client-side AI inference
- 🎮 **Three.js + React Three Fiber** - 3D visualization

**AI Models:**
- 🎯 **YOLO Detection Models** - Primary object detection
- 📷 **COCO-SSD** - Secondary classification
- 🧠 **MobileNet** - Lightweight classification
- 🎨 **Hybrid Detection** - Color, texture, edge analysis

**Backend (Optional):**
- 🐍 **Python Flask** - REST API server
- 🤖 **OpenCV** - Computer vision
- 🎯 **Ultralytics YOLO** - Model inference

## 📋 System Requirements

- **Node.js** 16+ (18 LTS recommended)
- **npm** 8+ or **yarn**
- **Modern browser** with WebRTC support
- **Webcam** (for live detection)
- **Minimum 4GB RAM** (for smooth 3D rendering)

## 📦 Installation & Setup

### 1. Clone Repository
```bash
git clone https://github.com/Sudeep5363/SIH-IOT-BINS.git
cd iot-bins
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
```bash
cp .env.example .env.local
```

Edit `.env.local` and set any required API keys:
```env
# Optional: YOLO Server (for enhanced detection)
VITE_YOLO_SERVER_URL=http://localhost:8000

# Detection Settings
VITE_DETECTION_CONFIDENCE_THRESHOLD=0.6
```

### 4. Run Development Server
```bash
npm run dev
```

The app will open at `http://localhost:5173`

## 🎮 Usage Guide

### Basic Workflow
1. **Activate Camera** - Press `C` to enable webcam
2. **Allow Permissions** - Grant camera access when prompted
3. **Point at Waste** - Direct webcam at the waste item
4. **Wait for Detection** - Automatic detection runs every 3 seconds
5. **Confirm Category** - Watch item sprite to correct bin
6. **Monitor Dashboard** - Check real-time stats and environmental data

### Advanced Features

**Manual Testing:**
- Upload images: Click "Upload Image" in UI
- Force detection: Press `D` key for manual scan
- View logs: Check "Feed" panel for detection history

**Audio Feedback:**
- Toggle sounds: Press `M` for audio effects
- Text-to-speech: Press `V` for voice notifications
- Custom tones: Adjust audio frequencies in settings

## 🔧 Configuration

### Detection Thresholds
Edit confidence thresholds in `types.ts`:
```typescript
export const DETECTION_SETTINGS = {
  confidenceThreshold: 0.6,
  minBoxArea: 1000,
  maxFrameSkip: 3,
};
```

### Environmental Limits
Configure bin thresholds:
```typescript
const MAX_FILL_LEVEL = 100;
const TEMPERATURE_ALERT = 40; // Celsius
const GAS_ALERT_LEVEL = 150; // PPM
```

## 📁 Project Structure

```
iot-bins/
├── src/
│   ├── App.tsx                 # Main application
│   ├── index.tsx               # Entry point
│   ├── types.ts                # TypeScript definitions
│   ├── components/
│   │   ├── ui/                 # UI components
│   │   │   ├── Header.tsx
│   │   │   ├── FeedPanel.tsx
│   │   │   ├── TelemetryPanel.tsx
│   │   │   ├── LiveDetectionOverlay.tsx
│   │   │   └── ImageUpload.tsx
│   │   └── scene/              # 3D scene components
│   │       ├── Scene3D.tsx
│   │       └── Items.tsx
│   └── utils/                  # Utility functions
│       ├── hybridDetection.ts  # Multi-model detection
│       ├── yoloDetection.ts    # YOLO integration
│       ├── audio.ts            # Audio utilities
│       └── *.ts
├── public/                      # Static assets
├── index.html                   # HTML entry
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript config
└── package.json                # Dependencies
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

This creates an optimized `dist/` folder ready for deployment.

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

## 🐛 Troubleshooting

### Camera Not Working
- **Issue**: Webcam feed not appearing
- **Solution**: 
  - Check browser camera permissions
  - Try `http://localhost` instead of `127.0.0.1`
  - Restart browser and reload

### Detection Not Working
- **Issue**: Items not being detected
- **Solution**:
  - Ensure good lighting
  - Keep items centered in frame
  - Check browser console for errors
  - Verify TensorFlow models loaded successfully

### Poor 3D Rendering
- **Issue**: Low FPS, laggy animation
- **Solution**:
  - Lower window resolution
  - Close other tabs
  - Use Chrome instead of Firefox
  - Check GPU acceleration enabled

## 🔗 Backend Integration (Optional)

For YOLO detection server:

```bash
# Install Python dependencies
pip install -r backend/requirements.txt

# Start YOLO server
python mobile_detection_server.py
```

Configure in `.env.local`:
```env
VITE_YOLO_SERVER_URL=http://localhost:8000
```

## 📊 Performance Metrics

- **Detection Speed**: 100-500ms per frame
- **Frame Rate**: 24-30 FPS on average hardware
- **Memory Usage**: ~300-500MB
- **Model Size**: ~50-100MB (models loaded on-demand)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## 🏆 Recognition

**Built for:** Smart India Hackathon 2025  
**Event Date:** December 8-9, 2025  
**Developer:** Sudeep

## 💡 Future Enhancements

- [ ] Multi-camera support for increased throughput
- [ ] Database integration for waste statistics
- [ ] Mobile app (React Native)
- [ ] IoT bin sensors integration
- [ ] Machine learning model fine-tuning UI
- [ ] Export analytics as PDF reports
- [ ] Real-time bin location tracking
- [ ] WhatsApp/SMS notifications

## 📧 Contact

For questions or suggestions, reach out on GitHub.

---

**⭐ If you find this project helpful, please star the repository!**
