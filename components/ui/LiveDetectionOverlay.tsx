/**
 * Live Detection Overlay Component
 * Displays bounding boxes and labels over live camera feed
 * Shows multiple detected items simultaneously
 */

import React, { useEffect, useRef } from 'react';

interface DetectedItem {
  id: string;
  class: string;
  confidence: number;
  bbox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  color: string;
}

interface LiveDetectionOverlayProps {
  videoElement: HTMLVideoElement | null;
  detectedItems: DetectedItem[];
  showOverlay: boolean;
}

export const LiveDetectionOverlay: React.FC<LiveDetectionOverlayProps> = ({
  videoElement,
  detectedItems,
  showOverlay,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!showOverlay || !canvasRef.current || !videoElement || detectedItems.length === 0) {
      // Clear canvas if overlay is hidden
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      }
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Match canvas size to video
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw detection boxes
    detectedItems.forEach((item, idx) => {
      const { bbox, class: itemClass, confidence, color } = item;

      const x = bbox.x;
      const y = bbox.y;
      const w = bbox.width;
      const h = bbox.height;

      // Draw box with glow effect
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, w, h);

      // Draw label background
      const label = `${idx + 1}. ${itemClass} (${Math.round(confidence * 100)}%)`;
      ctx.font = 'bold 16px Arial';
      const textMetrics = ctx.measureText(label);
      const textHeight = 24;
      const padding = 8;

      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.fillRect(x, y - textHeight - padding, textMetrics.width + padding * 2, textHeight + padding);

      // Draw label text
      ctx.fillStyle = '#fff';
      ctx.fillText(label, x + padding, y - padding);

      // Draw small indicator circle at center
      const centerX = x + w / 2;
      const centerY = y + h / 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }, [videoElement, detectedItems, showOverlay]);

  if (!showOverlay) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
      />
      
      {/* Detection counter badge */}
      {detectedItems.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#22c55e',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 'bold',
            border: '2px solid #22c55e',
            boxShadow: '0 0 20px rgba(34, 197, 94, 0.5)',
          }}
        >
          🎯 {detectedItems.length} Item{detectedItems.length > 1 ? 's' : ''} Detected
        </div>
      )}
    </div>
  );
};
