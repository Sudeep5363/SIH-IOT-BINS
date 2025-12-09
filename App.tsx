import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Upload } from 'lucide-react';
import { Header } from './components/ui/Header';
import { FeedPanel } from './components/ui/FeedPanel';
import { TelemetryPanel } from './components/ui/TelemetryPanel';
import { ImageUpload } from './components/ui/ImageUpload';
import { LiveDetectionOverlay } from './components/ui/LiveDetectionOverlay';
import { Scene3D } from './components/scene/Scene3D';
import { BinData, WasteItem, LogEntry, ITEM_TYPES, BIN_CONFIG } from './types';
import { playTone, speak } from './utils/audio';
import { detectWithHybrid, initializeHybridDetection, detectMultipleItemsInImage } from './utils/hybridDetection';
import { detectWithYOLO, checkYOLOServer, type YOLODetectionResult } from './utils/yoloDetection';
import { v4 as uuidv4 } from 'uuid';

// Initial State
const INITIAL_BINS: BinData[] = BIN_CONFIG.map((config, index) => ({
  id: index,
  name: config.name,
  type: config.type,
  color: config.color,
  fillLevel: Math.floor(Math.random() * 30),
  temperature: 24 + Math.floor(Math.random() * 5),
  gasLevel: 50 + Math.floor(Math.random() * 50),
  isProcessing: false,
}));

export default function App() {
  const [bins, setBins] = useState<BinData[]>(INITIAL_BINS);
  const [items, setItems] = useState<WasteItem[]>([]);
  const [selectedBinId, setSelectedBinId] = useState<number | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  // Truck Logic State
  const [truckActive, setTruckActive] = useState(false);
  const [truckTargetBin, setTruckTargetBin] = useState(-1);

  // Global Alert State
  const [criticalAlertSent, setCriticalAlertSent] = useState(false);

  // UI State
  const [showImageUpload, setShowImageUpload] = useState(false);

  // Analytics State
  const [chartData, setChartData] = useState(
      BIN_CONFIG.map(b => ({ name: b.name, count: 0, color: b.color }))
  );

  // Statistics State
  const [stats, setStats] = useState({
    totalProcessed: 0,
    startTime: Date.now(),
    totalCollections: 0,
    rejectedItems: 0
  });

  // Audio Settings State
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Environmental History for Trends (last 10 readings)
  const [envHistory, setEnvHistory] = useState<{timestamp: number, temps: number[], gases: number[]}[]>([]);

  // AI Camera Detection State
  const [cameraActive, setCameraActive] = useState(false);
  const [lastDetection, setLastDetection] = useState<{
    item: keyof typeof ITEM_TYPES;
    confidence: number;
    timestamp: number;
  } | null>({
    item: 'Flower',
    confidence: 0,
    timestamp: Date.now()
  });
  const [isProcessingFrame, setIsProcessingFrame] = useState(false);
  const [detectedItems, setDetectedItems] = useState<any[]>([]); // For live overlay
  const [videoElementRef, setVideoElementRef] = useState<HTMLVideoElement | null>(null);
  const [yoloAvailable, setYoloAvailable] = useState(false);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    setLogs(prev => [...prev.slice(-19), {
        id: uuidv4(),
        timestamp: new Date().toLocaleTimeString(),
        message,
        type
    }]);
  }, []);

  const playSound = useCallback((freq: number, type: OscillatorType = 'sine', duration: number = 0.1) => {
    if (audioEnabled) playTone(freq, type, duration);
  }, [audioEnabled]);

  const speakText = useCallback((text: string) => {
    if (voiceEnabled) speak(text);
  }, [voiceEnabled]);

  const handleSpawn = useCallback((type: keyof typeof ITEM_TYPES) => {
    const config = ITEM_TYPES[type];
    const newItem: WasteItem = {
        id: uuidv4(),
        type,
        targetBinId: config.binId,
        position: 0,
        status: 'MOVING'
    };
    setItems(prev => [...prev, newItem]);
    addLog(`Offering detected: ${config.label}`);
    playSound(440, 'sine', 0.05);
  }, [addLog, playSound]);

  // AI Detection with YOLOv8 + MobileNet Hybrid System
  const detectItemFromCamera = useCallback(() => {
    if (!cameraActive || isProcessingFrame) return;
    
    setIsProcessingFrame(true);
    
    // Use hybrid detection (YOLOv8 + MobileNet) for best accuracy
    (async () => {
      try {
        // Get video element from FeedPanel (OPTIMIZED - NO DELAY)
        let videoElement = document.getElementById('ai-camera') as HTMLVideoElement | null;
        if (!videoElement) {
          videoElement = document.querySelector('video') as HTMLVideoElement | null;
        }
        
        if (!videoElement) {
          console.warn('⚠️ Video element not found');
          setIsProcessingFrame(false);
          return;
        }
        
        // Ensure video is playing
        if (videoElement.paused) {
          try {
            await videoElement.play();
          } catch (err) {
            console.warn('⚠️ Unable to start video playback', err);
          }
        }

        // If not ready, wait briefly (REDUCED from 120ms to 50ms)
        if (videoElement.readyState < 2) {
          await new Promise(resolve => setTimeout(resolve, 50));
        }

        if (videoElement) {
        // Video state check
      }
        
        // Initialize hybrid detection on first run
        await initializeHybridDetection();
        
        // Check if YOLOv10 Pro server is available
        const yoloServerAvailable = await checkYOLOServer();
        setYoloAvailable(yoloServerAvailable);
        
        let yoloResult: YOLODetectionResult | null = null;
        
        // Try YOLOv10 Pro first if server is running (Large model for best accuracy)
        if (yoloServerAvailable) {
          yoloResult = await detectWithYOLO(videoElement);
        }
        
        if (yoloResult && yoloResult.items.length > 0) {
          // YOLO PRO DETECTION SUCCESS
          
          // Store detected items for overlay
          setDetectedItems(yoloResult.items);
          setVideoElementRef(videoElement);
          
          const CONFIDENCE_THRESHOLD = 50;
          let spawnedCount = 0;
          let detectedSummary: string[] = [];
          
          // Process each detected item
          for (const detectedItem of yoloResult.items) {
            const itemName = detectedItem.class;
            const confidence = detectedItem.confidence;
            
            detectedSummary.push(`${itemName} (${confidence}%)`);
            
            if (confidence >= CONFIDENCE_THRESHOLD) {
              // Spawn the item and trigger bin
              handleSpawn(itemName as keyof typeof ITEM_TYPES);
              spawnedCount++;
            }
          }
          
          // Update UI with detection results
          if (yoloResult.items.length > 0) {
            const firstItem = yoloResult.items[0];
            setLastDetection({
              item: firstItem.class as keyof typeof ITEM_TYPES,
              confidence: firstItem.confidence,
              timestamp: Date.now()
            });
          }
          
          // Provide feedback with detailed list
          if (spawnedCount > 0) {
            const itemsList = yoloResult.items.map((item, idx) => 
              `${idx + 1}. ${item.class} (${item.confidence}%)`
            ).join(' | ');
            addLog(`✅ YOLO PRO MULTI-ITEM: Detected ${yoloResult.items.length} items, spawned ${spawnedCount}\n${itemsList}`, 'info');
            playSound(600, 'sine', 0.08);
            if (yoloResult.items.length > 1) {
              speakText(`Detected ${yoloResult.items.length} items. ${detectedSummary.join('. ')}`);
            } else {
              speakText(`Detected ${yoloResult.items[0].class}.`);
            }
          } else {
            const itemsList = yoloResult.items.map((item, idx) => 
              `${idx + 1}. ${item.class} (${item.confidence}%)`
            ).join(' | ');
            addLog(`⚠️ YOLO: Detected ${yoloResult.items.length} items but all below ${CONFIDENCE_THRESHOLD}% confidence\n${itemsList}`, 'alert');
            playSound(300, 'sine', 0.15);
            speakText(`Low confidence. Please reposition items.`);
          }
        } else {
          // Fallback to COCO-SSD multi-item detection

          
          // Create canvas from video for multi-item detection
          const canvas = document.createElement('canvas');
          canvas.width = videoElement.videoWidth || 640;
          canvas.height = videoElement.videoHeight || 480;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
          }
          
          // Try COCO-SSD multi-item detection
          const multiDetection = await detectMultipleItemsInImage(canvas);
          
          if (multiDetection && multiDetection.items.length > 0) {
            // MULTI-ITEM DETECTION SUCCESS

            
            // Store detected items for overlay
            setDetectedItems(multiDetection.items);
            setVideoElementRef(videoElement);
            
            const CONFIDENCE_THRESHOLD = 50;
            let spawnedCount = 0;
            let detectedSummary: string[] = [];
            
            // Process each detected item
            for (const detectedItem of multiDetection.items) {
              const itemName = detectedItem.class;
              const confidence = Math.round(detectedItem.confidence * 100);
              

              detectedSummary.push(`${itemName} (${confidence}%)`);
              
              if (confidence >= CONFIDENCE_THRESHOLD) {
                // Spawn the item and trigger bin
                handleSpawn(itemName as keyof typeof ITEM_TYPES);
                spawnedCount++;
              }
            }
            
            // Update UI with detection results
            if (multiDetection.items.length > 0) {
              const firstItem = multiDetection.items[0];
              setLastDetection({
                item: firstItem.class as keyof typeof ITEM_TYPES,
                confidence: Math.round(firstItem.confidence * 100),
                timestamp: Date.now()
              });
            }
            
            // Provide feedback
            if (spawnedCount > 0) {
              addLog(`✅ COCO-SSD MULTI-ITEM: Detected ${multiDetection.items.length} items, spawned ${spawnedCount} - [${detectedSummary.join(', ')}]`, 'info');
              playSound(600, 'sine', 0.08);
              if (multiDetection.items.length > 1) {
                speakText(`Detected ${multiDetection.items.length} items. Processing all.`);
              } else {
                speakText(`Detected ${multiDetection.items[0].class}.`);
              }
            } else {
              addLog(`⚠️ COCO-SSD MULTI-ITEM: Detected ${multiDetection.items.length} items but all below ${CONFIDENCE_THRESHOLD}% confidence - [${detectedSummary.join(', ')}]`, 'alert');
              playSound(300, 'sine', 0.15);
              speakText(`Low confidence. Please reposition items.`);
            }
          } else {
            // Fallback to single-item detection

            
            // Clear multi-item overlay
            setDetectedItems([]);
          
            let detection: any = await detectWithHybrid(videoElement);
            
            // Fallback to simple detection if hybrid unavailable
            if (!detection) {

              // Just return without detection
            }
            
            if (detection) {

              setLastDetection({
                item: detection.item,
                confidence: detection.confidence,
                timestamp: Date.now()
              });
              
              // CONFIDENCE THRESHOLD: Only spawn if accuracy >= 50%
              const CONFIDENCE_THRESHOLD = 50;
              
              if (detection.confidence >= CONFIDENCE_THRESHOLD) {
                // High confidence - auto-spawn detected item
                handleSpawn(detection.item);
                const method = (detection as any).detectionMethod ? (detection as any).detectionMethod.toUpperCase() : (detection as any).method ? (detection as any).method.toUpperCase() : 'HYBRID';
                addLog(`✅ SPAWNED: ${detection.item} (${detection.confidence}% - ${method})`, 'info');
                playSound(600, 'sine', 0.08);
              } else {
                // Low confidence - show detection but don't spawn

                const method = (detection as any).detectionMethod ? (detection as any).detectionMethod.toUpperCase() : (detection as any).method ? (detection as any).method.toUpperCase() : 'HYBRID';
                addLog(`⚠️ Detected: ${detection.item} (${detection.confidence}% - ${method} - BELOW ${CONFIDENCE_THRESHOLD}% THRESHOLD)`, 'alert');
                playSound(300, 'sine', 0.15); // Different sound for low confidence
                speakText(`Low accuracy. Please reposition the item.`);
              }
            } else {

              addLog('❌ No detection - unable to identify item', 'alert');
            }
          }
        }
      } catch (error) {
        console.error('❌ AI detection failed:', error);
        addLog('Detection error: ' + (error instanceof Error ? error.message : 'Unknown error'), 'alert');
      } finally {
        setIsProcessingFrame(false);
      }
    })();
  }, [cameraActive, isProcessingFrame, handleSpawn, addLog, playSound, speakText]);

  // Update item from Scene
  const updateItem = useCallback((updatedItem: WasteItem) => {
    setItems(prev => {
        const index = prev.findIndex(i => i.id === updatedItem.id);
        if (index === -1) return prev;
        
        const oldItem = prev[index];
        
        // Status transitions
        if (oldItem.status !== updatedItem.status) {
            if (updatedItem.status === 'SCANNED') {
                playSound(800, 'sine', 0.1);
                // Check if bin is full/dangerous
                const targetBin = bins[updatedItem.targetBinId];
                if (targetBin.temperature > 50 || targetBin.gasLevel > 700) {
                     addLog(`SAFETY REJECT: Bin ${updatedItem.targetBinId + 1} hazardous`, 'alert');
                     speakText("Safety hazard. Item diverted.");
                     setStats(s => ({ ...s, rejectedItems: s.rejectedItems + 1 }));
                } else {
                     speakText(`Sorting ${updatedItem.type}`);
                }
            }
            if (updatedItem.status === 'PUSHED') {
                playSound(150, 'square', 0.1);
                // Update statistics
                setStats(s => ({ ...s, totalProcessed: s.totalProcessed + 1 }));
                // Trigger bin animation state
                setBins(currBins => currBins.map(b => 
                    b.id === updatedItem.targetBinId ? { ...b, isProcessing: true } : b
                ));
                // Remove processing flag after delay
                setTimeout(() => {
                    setBins(currBins => currBins.map(b => 
                        b.id === updatedItem.targetBinId ? { ...b, isProcessing: false } : b
                    ));
                }, 1000);

                // Update Bin Fill & Charts
                setBins(currBins => currBins.map(b => {
                    if (b.id === updatedItem.targetBinId) {
                        return { ...b, fillLevel: Math.min(100, b.fillLevel + 10) };
                    }
                    return b;
                }));
                
                setChartData(prev => prev.map((d, i) => 
                    i === updatedItem.targetBinId ? { ...d, count: d.count + 1 } : d
                ));
                
                // Remove item from state after "drop"
                setTimeout(() => {
                    setItems(items => items.filter(i => i.id !== updatedItem.id));
                }, 500);
            }
        }
        
        // Return new array with updated item
        const newItems = [...prev];
        newItems[index] = updatedItem;
        return newItems;
    });
  }, [bins, playSound, speakText]);

  // Trigger Truck Logic
  useEffect(() => {
    if (!truckActive) {
        // Check for full bins
        const fullBinIndex = bins.findIndex(b => b.fillLevel >= 100);
        if (fullBinIndex !== -1) {
            setTruckActive(true);
            setTruckTargetBin(fullBinIndex);
            addLog(`Bin ${fullBinIndex + 1} Full. Dispatching Vehicle.`, 'warning');
            speakText("Collection vehicle dispatched.");
        }
    }
  }, [bins, truckActive]);

  // Handle Truck Duration & Departure
  useEffect(() => {
    if (truckActive) {
        const timer = setTimeout(() => {
            // Collection done
            setBins(curr => curr.map(b => 
                b.id === truckTargetBin ? { ...b, fillLevel: 0 } : b
            ));
            setStats(s => ({ ...s, totalCollections: s.totalCollections + 1 }));
            addLog(`Bin ${truckTargetBin + 1} emptied.`, 'info');
            speakText("Waste collected successfully.");
            
            // Immediately depart
            setTruckActive(false);
            setTruckTargetBin(-1);
        }, 3000); // 3 seconds total (Arrival + Collection)

        return () => clearTimeout(timer);
    }
  }, [truckActive, truckTargetBin]);

  // Global Environmental Safety Monitor
  useEffect(() => {
    // Check if ALL bins have critical levels for BOTH temperature and gas
    const isTotalFailure = bins.every(b => b.temperature > 50 && b.gasLevel > 700);

    if (isTotalFailure && !criticalAlertSent) {
        addLog("CRITICAL ALERT: ALL SYSTEMS HAZARDOUS", 'alert');
        speakText("Emergency Warning. High temperature and toxic gas levels detected in all units. Immediate evacuation required.");
        setCriticalAlertSent(true);
    } else if (!isTotalFailure && criticalAlertSent) {
        setCriticalAlertSent(false);
        addLog("Environmental levels stabilizing", 'info');
    }
  }, [bins, criticalAlertSent]);

  const handleUpdateBin = useCallback((id: number, field: keyof BinData, value: number) => {
    setBins(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b));
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      
      // Toggle camera with 'C' key
      if (e.key.toLowerCase() === 'c') {
        setCameraActive(prev => !prev);
      }
      
      // Toggle audio with 'M' key
      if (e.key.toLowerCase() === 'm') {
        setAudioEnabled(prev => !prev);
      }
      
      // Toggle voice with 'V' key
      if (e.key.toLowerCase() === 'v') {
        setVoiceEnabled(prev => !prev);
      }
      
      // Manual detection with 'D' key
      if (e.key.toLowerCase() === 'd' && cameraActive) {
        detectItemFromCamera();
      }

      // Open image upload with 'U' key
      if (e.key.toLowerCase() === 'u') {
        setShowImageUpload(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [cameraActive, detectItemFromCamera]);

  // Auto-detection loop when camera is active (OPTIMIZED FOR SPEED)
  useEffect(() => {
    if (!cameraActive) return;
    
    const autoDetectInterval = setInterval(() => {
      if (!isProcessingFrame) {
        detectItemFromCamera();
      }
    }, 2000); // Auto-detect every 2 seconds for faster response
    
    return () => clearInterval(autoDetectInterval);
  }, [cameraActive, isProcessingFrame, detectItemFromCamera]);

  // Environmental History Tracking
  useEffect(() => {
    const interval = setInterval(() => {
      setEnvHistory(prev => [
        ...prev.slice(-9),
        {
          timestamp: Date.now(),
          temps: bins.map(b => b.temperature),
          gases: bins.map(b => b.gasLevel)
        }
      ]);
    }, 5000); // Update every 5 seconds
    
    return () => clearInterval(interval);
  }, [bins]);

  // Initialize AI Models on app start (MobileNet + COCO-SSD for high accuracy)
  useEffect(() => {
    (async () => {

      
      // Skip YOLO to avoid ONNX Runtime errors - use MobileNet instead for better accuracy

      
      // Skip COCO-SSD to avoid TensorFlow backend errors - MobileNet is sufficient

      addLog('Using MobileNet + Vision Analysis (High Accuracy Mode)', 'info');

    })();
  }, [addLog]);

  // Calculate efficiency metrics
  const efficiency = useMemo(() => {
    const uptime = (Date.now() - stats.startTime) / 1000 / 60; // minutes
    const itemsPerMinute = uptime > 0 ? (stats.totalProcessed / uptime).toFixed(1) : '0.0';
    const successRate = stats.totalProcessed > 0 
      ? ((stats.totalProcessed / (stats.totalProcessed + stats.rejectedItems)) * 100).toFixed(1)
      : '100.0';
    
    return { uptime: Math.floor(uptime), itemsPerMinute, successRate };
  }, [stats]);

  // Environmental trend analysis
  const envTrends = useMemo(() => {
    if (envHistory.length < 2) return { tempTrend: 'stable' as const, gasTrend: 'stable' as const };
    
    const recent = envHistory.slice(-3);
    const avgTemp = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const avgGas = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    
    const recentAvgTemp = recent.map(h => avgTemp(h.temps));
    const recentAvgGas = recent.map(h => avgGas(h.gases));
    
    const tempTrend = recentAvgTemp[recentAvgTemp.length - 1] > recentAvgTemp[0] + 2 ? 'rising' as const : 
                       recentAvgTemp[recentAvgTemp.length - 1] < recentAvgTemp[0] - 2 ? 'falling' as const : 'stable' as const;
    const gasTrend = recentAvgGas[recentAvgGas.length - 1] > recentAvgGas[0] + 50 ? 'rising' as const : 
                      recentAvgGas[recentAvgGas.length - 1] < recentAvgGas[0] - 50 ? 'falling' as const : 'stable' as const;
    
    return { tempTrend, gasTrend };
  }, [envHistory]);

  return (
    <div className="min-h-screen p-4 md:p-6 flex flex-col gap-4 md:gap-6 font-sans bg-gradient-to-br from-slate-950 via-stone-950 to-slate-950">
      <Header 
        stats={stats}
        efficiency={efficiency}
        audioEnabled={audioEnabled}
        voiceEnabled={voiceEnabled}
        onToggleAudio={() => setAudioEnabled(prev => !prev)}
        onToggleVoice={() => setVoiceEnabled(prev => !prev)}
        onOpenImageUpload={() => setShowImageUpload(true)}
      />
      
      {/* Image Upload Modal */}
      {showImageUpload && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden border border-amber-900/40 flex flex-col">
            <div className="p-6 border-b border-amber-900/40 flex justify-between items-center bg-slate-900/95 backdrop-blur-sm flex-shrink-0">
              <div className="flex items-center gap-3">
                <Upload className="w-6 h-6 text-cyan-400" />
                <h2 className="text-2xl font-bold text-cyan-300">Image Waste Detection</h2>
              </div>
              <button
                onClick={() => setShowImageUpload(false)}
                className="text-stone-400 hover:text-stone-200 text-3xl w-10 h-10 flex items-center justify-center rounded-lg hover:bg-stone-800 transition-all duration-200 flex-shrink-0"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <ImageUpload onDetection={(result) => {
                const detectedItem = result.item as keyof typeof ITEM_TYPES;
                setLastDetection({
                  item: detectedItem,
                  confidence: result.confidence,
                  timestamp: Date.now()
                });
                
                // Use same threshold as live detection: require 50% confidence for image uploads
                const CONFIDENCE_THRESHOLD = 50;
                if (result.confidence >= CONFIDENCE_THRESHOLD) {
                  handleSpawn(detectedItem);
                  addLog(`✅ SPAWNED: ${result.item} (${result.confidence}% - Image Detection)`, 'info');
                  playSound(600, 'sine', 0.08);
                  speakText(`Detected ${result.item}. Sorting now.`);
                  setTimeout(() => setShowImageUpload(false), 800);
                } else {
                  addLog(`⚠️ Detected: ${result.item} (${result.confidence}% - Below 50% threshold)`, 'alert');
                  playSound(300, 'sine', 0.15);
                  speakText(`Low confidence. Try again.`);
                }
              }} />
            </div>
          </div>
        </div>
      )}
      
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 flex-1">
        {/* Left Column: Input */}
        <div className="lg:col-span-3 min-h-[400px] lg:min-h-auto">
            <FeedPanel 
              onSpawn={handleSpawn} 
              logs={logs}
              stats={stats}
              efficiency={efficiency}
              cameraActive={cameraActive}
              onToggleCamera={() => setCameraActive(prev => !prev)}
              onDetect={detectItemFromCamera}
              lastDetection={lastDetection}
              isProcessing={isProcessingFrame}
              detectedItems={detectedItems}
            />
        </div>

        {/* Center: 3D Scene */}
        <div className="lg:col-span-6 flex flex-col min-h-[500px] lg:min-h-auto">
            <div className="relative flex-1 rounded-xl overflow-hidden glass-panel border border-amber-900/30 hover:border-amber-800/40 transition-all duration-300 shadow-xl hover:shadow-2xl">
              <Scene3D 
                  bins={bins} 
                  selectedBinId={selectedBinId} 
                  onBinClick={setSelectedBinId}
                  items={items}
                  updateItem={updateItem}
                  truckActive={truckActive}
                  truckTargetBin={truckTargetBin}
              />
              {items.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="px-4 py-3 rounded-lg bg-black/70 text-stone-200 border border-stone-700/60 shadow-lg font-mono text-xs uppercase tracking-widest">
                    No items to segregate
                  </div>
                </div>
              )}
            </div>
            <div className="mt-3 text-center text-xs text-stone-500 font-mono tracking-wider drop-shadow-lg">
                ◆ INTERACTIVE 3D VIEW ◆ CLICK BINS TO INSPECT ◆ ROTATE TO VIEW
            </div>
        </div>

        {/* Right Column: Telemetry */}
        <div className="lg:col-span-3 min-h-[400px] lg:min-h-auto">
            <TelemetryPanel 
                bins={bins} 
                selectedBinId={selectedBinId} 
                onSelectBin={setSelectedBinId}
                onUpdateBin={handleUpdateBin}
                chartData={chartData}
                envTrends={envTrends}
            />
        </div>
      </main>
    </div>
  );
}
