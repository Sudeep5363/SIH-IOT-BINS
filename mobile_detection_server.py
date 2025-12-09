"""
Mobile Camera Waste Detection Server
Captures camera feed, runs YOLO detection, sends results via HTTP/WebSocket
"""

import math
import base64
import json
from io import BytesIO
import cv2
import numpy as np
from ultralytics import YOLO
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

app = Flask(__name__)
CORS(app)

# Load YOLO model
print("Loading YOLO model...")
try:
    # Use YOLOv10-Medium for balanced speed/accuracy - Fast detection
    # YOLOv10 Medium: 85-90% accuracy with 1-2 second inference time
    model = YOLO("yolov10m.pt")  # Medium model - Fast & Accurate
    print("✅ YOLOv10 Medium model loaded - Optimized for Speed!")
except Exception as e:
    print(f"⚠️ YOLOv10 Medium not available, trying YOLOv10 Nano: {e}")
    try:
        model = YOLO("yolov10n.pt")  # Nano - Very fast
        print("✅ YOLOv10 Nano model loaded (fastest)")
    except Exception as e2:
        print(f"⚠️ YOLOv10 Nano failed, trying YOLOv11 Medium: {e2}")
        try:
            model = YOLO("yolo11m.pt")
            print("✅ YOLOv11 Medium model loaded (fast, 85% accuracy)")
        except Exception as e3:
            print(f"⚠️ YOLOv11 Medium failed, trying YOLOv11 Nano: {e3}")
            model = YOLO("yolo11n.pt")
            print("✅ YOLOv11 Nano model loaded (fastest fallback)")

# ----------------- CATEGORY MAPPING -----------------

CATEGORY_MAP = {
    "fruit": ["banana", "apple", "orange", "broccoli", "carrot", "sandwich", 
              "hot dog", "pizza", "donut", "cake", "sports ball"],
    "flower": ["potted plant", "vase"],
    "plastic": ["bottle", "cup", "wine glass", "fork", "knife", "spoon", "bowl", "toothbrush"],
    "paper": ["book", "laptop", "tv"],
}

def map_coco_to_category(name: str):
    """Map YOLO COCO class name to waste category"""
    name = name.lower()
    
    if name == "person":
        return None
    
    for category, items in CATEGORY_MAP.items():
        if name in items:
            return category
    
    return "other"

def map_category_to_bin(category: str):
    """Map waste category to React app bin types"""
    mapping = {
        "fruit": "Fruits & Organics",
        "flower": "Flowers & Plants",
        "plastic": "Plastics",
        "paper": "Textiles & Fabrics",
        "other": "Others"
    }
    return mapping.get(category, "Others")

# ----------------- TRACKING -----------------

seen_objects = []
SEEN_LIFETIME = 80
SEEN_DISTANCE = 200.0

def is_new_object(cx, cy):
    """Check if detection is a new object or already seen"""
    global seen_objects
    
    for obj in seen_objects:
        dist = math.hypot(cx - obj["cx"], cy - obj["cy"])
        if dist < SEEN_DISTANCE:
            obj["age"] = 0  # refresh
            return False
    
    seen_objects.append({"cx": cx, "cy": cy, "age": 0})
    return True

def age_seen_objects():
    """Age and remove old tracked objects"""
    global seen_objects
    seen_objects = [obj for obj in seen_objects if (obj.update({"age": obj["age"] + 1}) or obj["age"] <= SEEN_LIFETIME)]

# ----------------- API ENDPOINTS -----------------

@app.route('/detect', methods=['POST'])
def detect():
    """
    Receive image from mobile/camera, run YOLO detection, return waste suggestions
    
    Request body:
    {
        "image": "base64_encoded_image",
        "deviceId": "mobile_device_123"
    }
    
    Response:
    {
        "detections": [
            {
                "item": "Banana",
                "category": "fruit",
                "suggestedBin": "Fruits & Organics",
                "confidence": 85,
                "bbox": [x1, y1, x2, y2]
            }
        ],
        "totalDetected": 3,
        "timestamp": 1234567890
    }
    """
    try:
        data = request.json
        image_base64 = data.get('image', '')
        
        # Decode base64 image
        image_data = base64.b64decode(image_base64.split(',')[-1])
        image = Image.open(BytesIO(image_data))
        frame = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        
        # Run YOLO detection optimized for SPEED
        # imgsz=640: Standard resolution (3x faster than 960px)
        # conf=0.40: Higher threshold to skip low-confidence items
        # iou=0.50: Faster NMS processing
        results = model(frame, imgsz=640, conf=0.40, iou=0.50, verbose=False)
        r = results[0]
        names = getattr(model, "names", {})
        
        detections = []
        
        if r.boxes is not None:
            for box in r.boxes:
                cls_id = int(box.cls[0])
                class_name = names.get(cls_id, str(cls_id))
                confidence = float(box.conf[0]) * 100
                
                # Map to category
                category = map_coco_to_category(class_name)
                if category is None:
                    continue
                
                # Get bounding box
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
                cx = (x1 + x2) / 2.0
                cy = (y1 + y2) / 2.0
                
                # Check if new object AND high confidence (>35%)
                if is_new_object(cx, cy):
                    # Only add items with sufficient confidence for accuracy
                    if confidence >= 35:
                        detections.append({
                            "item": class_name.title(),
                            "category": category,
                            "suggestedBin": map_category_to_bin(category),
                            "confidence": round(confidence),
                            "bbox": [int(x1), int(y1), int(x2), int(y2)]
                        })
        
        # Age tracked objects
        age_seen_objects()
        
        response = {
            "detections": detections,
            "totalDetected": len(detections),
            "timestamp": int(cv2.getTickCount() / cv2.getTickFrequency())
        }
        
        return jsonify(response), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/suggest', methods=['POST'])
def suggest():
    """
    Format detection results as waste suggestions for Bluetooth transmission
    Compatible with BluetoothManager WasteSuggestion format
    """
    try:
        data = request.json
        image_base64 = data.get('image', '')
        
        # Decode and detect
        image_data = base64.b64decode(image_base64.split(',')[-1])
        image = Image.open(BytesIO(image_data))
        frame = cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
        
        results = model(frame, imgsz=640, conf=0.40, iou=0.50, verbose=False)
        r = results[0]
        names = getattr(model, "names", {})
        
        # Get highest confidence detection
        best_detection = None
        all_items = []
        
        if r.boxes is not None:
            for box in r.boxes:
                cls_id = int(box.cls[0])
                class_name = names.get(cls_id, str(cls_id))
                confidence = float(box.conf[0]) * 100
                
                category = map_coco_to_category(class_name)
                if category is None:
                    continue
                
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
                cx = (x1 + x2) / 2.0
                cy = (y1 + y2) / 2.0
                
                all_items.append(class_name.title())
                
                if best_detection is None or confidence > best_detection["confidence"]:
                    best_detection = {
                        "category": category,
                        "bin": map_category_to_bin(category),
                        "confidence": round(confidence),
                        "item": class_name.title()
                    }
        
        if best_detection:
            suggestion = {
                "id": f"suggestion_{cv2.getTickCount()}",
                "detectedItems": all_items,
                "suggestedBin": best_detection["bin"],
                "confidence": best_detection["confidence"],
                "timestamp": int(cv2.getTickCount() / cv2.getTickFrequency() * 1000)
            }
            return jsonify(suggestion), 200
        else:
            return jsonify({"error": "No waste items detected"}), 404
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "online",
        "model": "YOLO",
        "version": "1.0.0"
    }), 200

if __name__ == '__main__':
    print("🚀 Mobile Detection Server Starting...")
    print("📱 Endpoints:")
    print("   POST /detect  - Send image for detection")
    print("   POST /suggest - Get waste bin suggestion")
    print("   GET  /health  - Health check")
    print("\n✅ Server ready on http://localhost:5001")
    app.run(host='0.0.0.0', port=5001, debug=True)
