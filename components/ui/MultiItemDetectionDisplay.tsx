/**
 * Multi-Item Detection Display Component
 * Shows detected items with bounding boxes and labels
 */

import React, { useRef, useEffect, useState } from 'react';
import { detectMultipleItemsInImage, drawDetectionBoxes } from '../../utils/multiItemDetection';
import { DetectedItem } from '../../utils/multiItemDetection';

interface MultiItemDetectionProps {
  imageElement: HTMLImageElement | HTMLCanvasElement | null;
  onItemsDetected?: (items: DetectedItem[]) => void;
  showLabels?: boolean;
  confidence?: number;
}

export const MultiItemDetectionDisplay: React.FC<MultiItemDetectionProps> = ({
  imageElement,
  onItemsDetected,
  showLabels = true,
  confidence = 0.3,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [detectedItems, setDetectedItems] = useState<DetectedItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [itemsSummary, setItemsSummary] = useState<string>('');

  useEffect(() => {
    const detectItems = async () => {
      if (!imageElement || !canvasRef.current) return;

      setIsLoading(true);

      try {
        // Resize canvas to match image
        const width =
          imageElement instanceof HTMLCanvasElement ? imageElement.width : imageElement.naturalWidth;
        const height =
          imageElement instanceof HTMLCanvasElement ? imageElement.height : imageElement.naturalHeight;

        canvasRef.current.width = width;
        canvasRef.current.height = height;

        // Detect items
        const result = await detectMultipleItemsInImage(imageElement);

        if (result) {
          // Filter by confidence
          const filtered = result.items.filter(item => item.confidence >= confidence);
          setDetectedItems(filtered);
          setItemsSummary(result.itemsSummary.summaryText);

          // Draw on canvas
          drawDetectionBoxes(canvasRef.current, imageElement, filtered);

          // Callback
          onItemsDetected?.(filtered);
        }
      } catch (error) {
        console.error('Detection error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    detectItems();
  }, [imageElement, confidence, onItemsDetected]);

  return (
    <div className="multi-item-detection">
      <div className="detection-canvas-container">
        <canvas ref={canvasRef} className="detection-canvas" />

        {isLoading && <div className="loading-overlay">Detecting items...</div>}
      </div>

      {detectedItems.length > 0 && (
        <div className="detection-results">
          <h3>Detected Items Summary</h3>
          <p className="items-summary">{itemsSummary}</p>

          <div className="items-list">
            {detectedItems.map((item, idx) => (
              <div key={item.id} className="item-card">
                <div
                  className="item-color-indicator"
                  style={{ backgroundColor: item.color }}
                />
                <div className="item-details">
                  <span className="item-number">{idx + 1}</span>
                  <span className="item-class">{item.class}</span>
                  <span className="item-confidence">{(item.confidence * 100).toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .multi-item-detection {
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 16px;
          background: #f5f5f5;
          border-radius: 8px;
        }

        .detection-canvas-container {
          position: relative;
          background: white;
          border-radius: 8px;
          overflow: hidden;
        }

        .detection-canvas {
          display: block;
          width: 100%;
          max-height: 600px;
        }

        .loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.5);
          color: white;
          font-weight: bold;
          z-index: 10;
        }

        .detection-results {
          background: white;
          border-radius: 8px;
          padding: 16px;
        }

        .detection-results h3 {
          margin: 0 0 12px 0;
          color: #333;
          font-size: 16px;
        }

        .items-summary {
          margin: 0 0 16px 0;
          color: #666;
          font-size: 14px;
          font-weight: 500;
        }

        .items-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 12px;
        }

        .item-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: #f9f9f9;
          border-radius: 6px;
          border-left: 4px solid #ccc;
        }

        .item-color-indicator {
          width: 24px;
          height: 24px;
          border-radius: 4px;
          flex-shrink: 0;
        }

        .item-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .item-number {
          font-size: 12px;
          color: #999;
          font-weight: 600;
        }

        .item-class {
          font-size: 14px;
          font-weight: 600;
          color: #333;
        }

        .item-confidence {
          font-size: 12px;
          color: #666;
        }
      `}</style>
    </div>
  );
};

export default MultiItemDetectionDisplay;
