import React, { useRef, useEffect, useState } from 'react';
import { Camera, PlusCircle, Zap, Video, VideoOff } from 'lucide-react';
import { ITEM_TYPES, WasteItem, LogEntry } from '../../types';
import { LiveDetectionOverlay } from './LiveDetectionOverlay';

interface FeedPanelProps {
  onSpawn: (type: keyof typeof ITEM_TYPES) => void;
  logs: LogEntry[];
  stats: {
    totalProcessed: number;
    totalCollections: number;
    rejectedItems: number;
    startTime: number;
  };
  efficiency: {
    uptime: number;
    itemsPerMinute: string;
    successRate: string;
  };
  cameraActive: boolean;
  onToggleCamera: () => void;
  onDetect: () => void;
  lastDetection: {
    item: keyof typeof ITEM_TYPES;
    confidence: number;
    timestamp: number;
  } | null;
  isProcessing: boolean;
  detectedItems?: any[]; // Multi-item detection results
}

export const FeedPanel: React.FC<FeedPanelProps> = ({ 
  onSpawn, 
  logs, 
  stats, 
  efficiency,
  cameraActive,
  onToggleCamera,
  onDetect,
  lastDetection,
  isProcessing,
  detectedItems = []
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showAllItems, setShowAllItems] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Handle webcam
  useEffect(() => {
    if (cameraActive && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
        .then(mediaStream => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        })
        .catch(err => {
          console.error('Camera access denied:', err);
          onToggleCamera();
        });
    } else if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraActive]);

  // Auto-detect when camera is active (every 3 seconds)
  useEffect(() => {
    if (cameraActive && !isProcessing) {
      const interval = setInterval(() => {
        onDetect();
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [cameraActive, isProcessing, onDetect]);

  return (
    <div className="glass-panel p-6 rounded-2xl h-full flex flex-col gap-5 border-2 border-amber-900/40 hover:border-amber-800/60 transition-all duration-500 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_6px_30px_rgba(217,119,6,0.1)]">
      <div className="flex justify-between items-center border-b-2 border-stone-700/60 pb-4">
        <h2 className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-500 uppercase tracking-widest font-serif drop-shadow-lg flex items-center gap-3">
          <span className="text-2xl">📹</span>
          <span>AI Camera Detection</span>
        </h2>
        <button
          onClick={onToggleCamera}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all duration-300 hover:scale-110 border-2 group relative ${
            cameraActive 
              ? 'bg-gradient-to-r from-green-900/70 to-green-950/70 text-green-300 border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)]' 
              : 'bg-stone-800/60 text-stone-400 border-stone-600 hover:bg-stone-700/70 hover:border-stone-500'
          }`}
        >
          {cameraActive ? <Video size={16} /> : <VideoOff size={16} />}
          <span>{cameraActive ? 'LIVE' : 'START'}</span>
          {cameraActive && <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>}
        </button>
      </div>

      {/* Real Camera Feed or Placeholder */}
      <div className="relative w-full h-96 bg-gradient-to-br from-black to-stone-900 rounded-2xl border-2 border-amber-900/70 overflow-hidden shadow-[0_6px_20px_rgba(0,0,0,0.6)] hover:border-amber-700/90 hover:shadow-[0_8px_30px_rgba(217,119,6,0.15)] transition-all duration-500">
        {cameraActive ? (
          <>
            <video
              id="ai-camera"
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            
            {/* Multi-Item Detection Overlay */}
            <LiveDetectionOverlay
              videoElement={videoRef.current}
              detectedItems={detectedItems}
              showOverlay={cameraActive && detectedItems.length > 0}
            />
            
            {/* AI Detection Overlay (single item fallback) */}
            {detectedItems.length === 0 && lastDetection && lastDetection.confidence > 0 && (Date.now() - lastDetection.timestamp < 3000) && (
              <div className="absolute inset-0 pointer-events-none">
                {/* Detection Box */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-52 h-52 border-3 border-emerald-400 rounded-2xl animate-pulse shadow-[0_0_25px_rgba(52,211,153,0.6)] transition-all duration-300">
                  <div className="absolute -top-9 left-0 right-0 text-center animate-in slide-in-from-top duration-500">
                    <div className="inline-block bg-gradient-to-r from-green-900/98 to-emerald-900/98 px-5 py-2 rounded-t-xl backdrop-blur-md border-2 border-green-600/70 shadow-[0_4px_15px_rgba(34,197,94,0.4)]">
                      <div className="text-emerald-300 text-sm font-bold drop-shadow-lg tracking-wide">{ITEM_TYPES[lastDetection.item].label}</div>
                      <div className="text-emerald-400 text-2xl font-mono font-bold drop-shadow-[0_0_10px_rgba(52,211,153,0.6)]">{lastDetection.confidence}%</div>
                    </div>
                  </div>
                  {/* Corner markers with glow */}
                  <div className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] rounded-tl-lg"></div>
                  <div className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] rounded-tr-lg"></div>
                  <div className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] rounded-bl-lg"></div>
                  <div className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 border-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] rounded-br-lg"></div>
                  {/* Scanning line effect */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scan"></div>
                </div>
              </div>
            )}
            
            {/* Processing indicator */}
            {isProcessing && (
              <div className="absolute top-4 right-4 flex items-center gap-2 bg-gradient-to-r from-blue-900/95 to-cyan-900/95 px-4 py-2 rounded-xl border-2 border-cyan-500/60 shadow-[0_0_20px_rgba(34,211,238,0.4)] backdrop-blur-md animate-in slide-in-from-top duration-300">
                <div className="relative w-5 h-5">
                  <div className="absolute inset-0 border-3 border-cyan-400/30 rounded-full"></div>
                  <div className="absolute inset-0 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
                <span className="text-cyan-300 text-xs font-mono font-bold tracking-wider drop-shadow-lg">ANALYZING...</span>
              </div>
            )}
          </>
        ) : (
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1610996127163-9a3cb7c0508d?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-multiply flex flex-col items-center justify-center">
            <div className="w-16 h-16 border-3 border-amber-500/60 rounded-full flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(217,119,6,0.3)]">
              <Camera className="text-amber-400/80" size={28} />
            </div>
            <span className="text-[11px] font-mono text-amber-400 mt-3 bg-black/70 px-3 py-1.5 rounded-lg backdrop-blur drop-shadow-lg">📹 Click to Start Camera</span>
          </div>
        )}
        
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,11,0)_50%,rgba(0,0,0,0.15)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>
        
        {cameraActive && (
          <>
            <div className="absolute top-3 left-3 text-[8px] font-mono text-green-400/80 z-20 bg-black/70 px-3 py-1.5 rounded backdrop-blur drop-shadow-lg">
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
                  REC • {new Date().toLocaleTimeString()}
                </div>
                <div className="mt-0.5">ISO 800 | F/2.8 | 60fps</div>
            </div>
            <div className="absolute bottom-3 right-3 text-[8px] font-mono text-emerald-400/80 z-20 bg-black/70 px-3 py-1.5 rounded backdrop-blur flex items-center gap-2 drop-shadow-lg">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span>AI DETECTION: ACTIVE</span>
            </div>
          </>
        )}
      </div>

      {/* AI Detection Info Box */}
      {lastDetection && (
        <div className={`p-4 rounded-lg border transition-all duration-300 ${
          lastDetection.confidence >= 50
            ? 'border-emerald-700/60 bg-gradient-to-br from-emerald-950/40 to-green-950/30 shadow-[0_0_15px_rgba(52,211,153,0.1)]' 
            : lastDetection.confidence > 0
            ? 'border-amber-700/60 bg-gradient-to-br from-amber-950/40 to-orange-950/30 shadow-[0_0_15px_rgba(217,119,6,0.1)]'
            : 'border-stone-700 bg-stone-950/30'
        }`}>
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="text-[10px] text-emerald-500 font-mono mb-1 drop-shadow-lg font-bold">DETECTED ITEMS ({detectedItems.length})</div>
              <div className="text-sm font-bold text-emerald-300 drop-shadow-lg">{ITEM_TYPES[lastDetection.item].label}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-mono mb-1 drop-shadow-lg">
                {lastDetection.confidence >= 50 ? (
                  <span className="text-emerald-500 font-bold">ACCURACY (SPAWNED)</span>
                ) : (
                  <span className="text-amber-500 font-bold">ACCURACY (REJECTED)</span>
                )}
              </div>
              <div className={`text-2xl font-bold font-mono drop-shadow-lg ${
                lastDetection.confidence >= 50 ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                {lastDetection.confidence}%
              </div>
            </div>
          </div>
          <div className="w-full bg-stone-800/60 rounded-full h-2.5 overflow-hidden border border-stone-700/40">
            <div 
              className={`h-full transition-all duration-500 shadow-[inset_0_0_5px_rgba(0,0,0,0.3)] ${
                lastDetection.confidence >= 50
                  ? 'bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-400'
                  : 'bg-gradient-to-r from-amber-600 via-orange-500 to-amber-400'
              }`}
              style={{ width: `${lastDetection.confidence}%` }}
            ></div>
          </div>
          
          {/* Threshold indicator */}
          <div className="mt-2.5 flex items-center justify-between text-[9px] font-mono">
            <span className="text-stone-400">MIN THRESHOLD: 50%</span>
            {lastDetection.confidence < 50 && (
              <span className="text-amber-400 animate-pulse drop-shadow-lg">
                ⚠️ Needs {50 - lastDetection.confidence}% more accuracy
              </span>
            )}
            {lastDetection.confidence >= 50 && (
              <span className="text-emerald-400 drop-shadow-lg font-bold">
                ✓ Ready to spawn
              </span>
            )}
          </div>

          {/* All Detected Items Dropdown */}
          {detectedItems.length > 1 && (
            <div className="mt-4 border-t border-stone-700/40 pt-3">
              <button
                onClick={() => setShowAllItems(!showAllItems)}
                className="w-full flex flex-col p-2.5 bg-stone-900/50 hover:bg-stone-800/50 rounded-lg border border-stone-700/50 hover:border-stone-600/70 transition-all"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-mono text-emerald-400">
                    🔽 Detected {detectedItems.length} Item{detectedItems.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-xs text-stone-500">
                    {showAllItems ? '▲' : '▼'}
                  </span>
                </div>
                {!showAllItems && detectedItems.length > 0 && (
                  <div className="mt-1.5 text-left">
                    <p className="text-[10px] font-mono text-stone-400 truncate">
                      {detectedItems.slice(0, 3).map((d, i) => (
                        <span key={i}>
                          {d.class || 'Unknown'} ({Math.round(d.confidence)}%)
                          {i < Math.min(detectedItems.length - 1, 2) ? ', ' : ''}
                        </span>
                      ))}
                      {detectedItems.length > 3 && '...'}
                    </p>
                  </div>
                )}
              </button>

              {showAllItems && (
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                  {detectedItems.map((detection, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-stone-950/60 rounded-lg border border-stone-700/30 hover:border-emerald-600/50 transition-all"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <p className="text-[11px] font-mono text-emerald-400">
                            {idx + 1}. {detection.class || 'Unknown Item'}
                          </p>
                        </div>
                        <div className="text-right ml-2">
                          <p className={`text-xs font-bold font-mono ${
                            detection.confidence >= 50 ? 'text-emerald-400' : 'text-amber-400'
                          }`}>
                            {Math.round(detection.confidence)}%
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-stone-800/60 rounded-full h-1.5 mt-1.5 overflow-hidden border border-stone-700/30">
                        <div
                          className={`h-full transition-all duration-300 ${
                            detection.confidence >= 50
                              ? 'bg-gradient-to-r from-emerald-600 to-emerald-400'
                              : 'bg-gradient-to-r from-amber-600 to-amber-400'
                          }`}
                          style={{ width: `${detection.confidence}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Manual Controls (Hidden when camera active) */}
      {!cameraActive && (
        <div className="text-center py-3 bg-gradient-to-r from-amber-950/40 to-orange-950/40 rounded-lg border border-amber-800/40 hover:border-amber-700/60 transition-colors">
          <span className="text-sm text-amber-300 font-mono drop-shadow-lg">📹 Enable camera to start AI detection</span>
        </div>
      )}

      {/* Keyboard Shortcuts Hint */}
      <div className="text-center py-2.5 bg-stone-900/50 rounded-lg border border-stone-800/50 hover:border-stone-700/70 transition-colors">
        <span className="text-[9px] text-stone-400 font-mono drop-shadow-lg">💡 Press: C=camera | D=detect | M=audio | V=voice | U=upload</span>
      </div>

      {/* Statistics Mini Card */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-gradient-to-br from-stone-900/60 to-stone-800/40 rounded-lg border border-stone-700/50 hover:border-stone-600/70 transition-all">
        <div className="text-center p-2 rounded hover:bg-white/5 transition-colors">
          <div className="text-xs font-bold text-cyan-400 font-mono drop-shadow-lg">{stats.totalCollections}</div>
          <div className="text-[8px] text-stone-500 uppercase font-bold mt-0.5">Collections</div>
        </div>
        <div className="text-center p-2 rounded hover:bg-white/5 transition-colors border-l border-r border-stone-700/50">
          <div className="text-xs font-bold text-red-400 font-mono drop-shadow-lg">{stats.rejectedItems}</div>
          <div className="text-[8px] text-stone-500 uppercase font-bold mt-0.5">Rejected</div>
        </div>
        <div className="text-center p-2 rounded hover:bg-white/5 transition-colors">
          <div className="text-xs font-bold text-emerald-400 font-mono drop-shadow-lg">{efficiency.successRate}%</div>
          <div className="text-[8px] text-stone-500 uppercase font-bold mt-0.5">Success</div>
        </div>
      </div>

      {/* System Log */}
      <div className="mt-auto flex flex-col h-32">
        <div className="text-[9px] font-mono text-stone-400 mb-2 font-bold drop-shadow-lg">SYSTEM LOGS</div>
        <div 
            ref={scrollRef}
            className="flex-1 bg-black/50 rounded-lg border border-stone-700/50 p-3 overflow-y-auto font-mono text-[8px] space-y-1 hover:border-stone-600/70 transition-colors"
        >
            {logs.length === 0 && <span className="text-stone-600 italic">System ready. Waiting for input...</span>}
            {logs.map((log) => (
                <div key={log.id} className={`${log.type === 'alert' ? 'text-red-400/80' : log.type === 'warning' ? 'text-amber-400/80' : 'text-green-400/70'} transition-colors hover:text-opacity-100`}>
                    <span className="text-stone-600">[{log.timestamp}]</span> {log.message}
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};