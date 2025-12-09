import React, { useState, useRef } from 'react';
import { Upload, X, Zap, BarChart3 } from 'lucide-react';
import { detectWithHybrid, initializeHybridDetection } from '../../utils/hybridDetection';
import { classifyWithMobileNet } from '../../utils/mobilenetClassification';
import { analyzeImageColors, classifyByVision, hybridVisualClassify } from '../../utils/visionClassification';

interface DetectionResult {
  item: string;
  confidence: number;
  method: string;
  inferenceTime?: number;
}

export const ImageUpload: React.FC<{
  onDetection?: (result: DetectionResult) => void;
}> = ({ onDetection }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [detectionResults, setDetectionResults] = useState<DetectionResult[]>([]);
  const [activeMethod, setActiveMethod] = useState<'hybrid' | 'yolo' | 'mobilenet'>('hybrid');
  const [debugInfo, setDebugInfo] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }

    // Validate image type
    if (!file.type.startsWith('image/')) {
      console.error('Invalid file type:', file.type);
      alert('Please select a valid image file (JPG, PNG, etc.)');
      return;
    }

    console.log('✅ Image selected:', file.name, file.type, file.size);

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      console.log('✅ Image loaded, data URL length:', result.length);
      setSelectedImage(result);
      setDetectionResults([]);
    };
    reader.onerror = (error) => {
      console.error('❌ FileReader error:', error);
      alert('Failed to read image file');
    };
    reader.readAsDataURL(file);
  };

  const runDetection = async () => {
    if (!selectedImage) return;

    setIsLoading(true);
    try {
      // Get the preview image element that's already in the DOM
      const previewImg = document.querySelector('img[src="' + selectedImage + '"]') as HTMLImageElement;
      
      if (!previewImg || !previewImg.complete) {
        throw new Error('Image not ready for processing');
      }

      let results: DetectionResult[] = [];

      // Initialize models first
      try {
        await initializeHybridDetection();
      } catch (err) {
        console.warn('Model initialization note:', err);
      }

      // Run MobileNet classification (works best for images)
      console.log('🔍 Starting MobileNet classification...');
      const startTime = performance.now();
      const mobileResult = await classifyWithMobileNet(previewImg);
      const inferenceTime = performance.now() - startTime;

      // Also run vision-based analysis as backup
      console.log('👁️ Running vision-based analysis...');
      const colorAnalysis = analyzeImageColors(previewImg);
      const visionResult = classifyByVision(colorAnalysis);
      console.log('👁️ Vision result:', visionResult);
      console.log('🎨 Color analysis:', colorAnalysis);

      // Combine both methods
      const mobileResultFormatted = mobileResult ? {
        item: mobileResult.class,
        confidence: mobileResult.confidence
      } : null;
      const finalResult = hybridVisualClassify(mobileResultFormatted, visionResult);

      if (finalResult) {
        results.push({
          item: finalResult.item,
          confidence: finalResult.confidence,
          method: activeMethod === 'hybrid' 
            ? 'Hybrid (Visual + AI)' 
            : 'MobileNet + Vision',
          inferenceTime: Math.round(inferenceTime)
        });
      } else {
        throw new Error('Classification returned null');
      }

      if (results.length > 0) {
        setDetectionResults(results);
        if (onDetection) {
          onDetection(results[0]);
        }
      } else {
        throw new Error('No detection results');
      }
    } catch (error) {
      console.error('❌ Detection error:', error);
      alert(`Error during detection: ${error instanceof Error ? error.message : 'Unknown error'}. Check console for details.`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setDetectionResults([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 80) return 'bg-green-500';
    if (confidence >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getConfidenceBgClass = (confidence: number): string => {
    if (confidence >= 80) return 'bg-green-50 border-green-200';
    if (confidence >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="w-full p-4 bg-gradient-to-br from-slate-900/50 to-slate-800/50 rounded-lg">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-700 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)] flex-shrink-0">
          <Upload className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-cyan-300 drop-shadow-lg">Waste Detection</h2>
          <p className="text-xs text-stone-400">AI-powered analysis</p>
        </div>
      </div>

      {/* Upload Area */}
      <div
        className="mb-5 p-8 border-2 border-dashed border-stone-600 rounded-lg hover:border-cyan-500 hover:bg-cyan-950/20 transition-all duration-300 cursor-pointer group"
        onClick={(e) => {
          e.stopPropagation();
          console.log('Upload area clicked, triggering file input...');
          fileInputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const file = e.dataTransfer.files?.[0];
          if (file) {
            console.log('File dropped:', file.name);
            const fakeEvent = {
              target: { files: [file] }
            } as any;
            handleImageSelect(fakeEvent);
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          onClick={(e) => {
            console.log('File input clicked');
            e.stopPropagation();
          }}
          className="hidden"
        />
        <div className="text-center">
          <div className="w-14 h-14 mx-auto mb-2 rounded-lg bg-stone-800/50 flex items-center justify-center group-hover:bg-stone-800 transition-colors">
            <Upload className="w-7 h-7 text-stone-500 group-hover:text-cyan-400 transition-colors" />
          </div>
          <p className="text-stone-300 font-semibold text-sm group-hover:text-cyan-300 transition-colors">
            {selectedImage ? '📷 Change Image' : '📷 Click or drag image here'}
          </p>
          <p className="text-xs text-stone-500 mt-1 group-hover:text-stone-400 transition-colors">
            JPG, PNG, GIF, WebP
          </p>
        </div>
      </div>

      {/* Image Preview */}
      {selectedImage && (
        <div className="mb-5 relative group">
          <img
            src={selectedImage}
            alt="Preview"
            className="w-full max-h-64 object-cover rounded-lg border-2 border-amber-900/40 shadow-lg"
          />
          <button
            onClick={clearImage}
            className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-all duration-200 shadow-lg hover:scale-110"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Detection Method Selector */}
      {selectedImage && (
        <div className="mb-5 flex gap-2">
          <button
            onClick={() => setActiveMethod('hybrid')}
            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105 ${
              activeMethod === 'hybrid'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                : 'bg-stone-700 text-stone-300 hover:bg-stone-600'
            }`}
          >
            <Zap className="w-3 h-3" />
            Hybrid (Best)
          </button>
          <button
            onClick={() => setActiveMethod('mobilenet')}
            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105 ${
              activeMethod === 'mobilenet'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                : 'bg-stone-700 text-stone-300 hover:bg-stone-600'
            }`}
          >
            <BarChart3 className="w-3 h-3" />
            MobileNet
          </button>
        </div>
      )}

      {/* Detect Button */}
      {selectedImage && (
        <button
          onClick={runDetection}
          disabled={isLoading}
          className="w-full py-3 px-4 mb-5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 disabled:from-stone-600 disabled:to-stone-600 text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg disabled:shadow-none text-sm"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin">⚙️</span>
              <span>Analyzing...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Zap className="w-4 h-4" />
              Run Detection
            </span>
          )}
        </button>
      )}

      {/* Detection Results */}
      {detectionResults.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-stone-700/50">
            <BarChart3 className="w-5 h-5 text-cyan-400 drop-shadow-lg" />
            <h3 className="font-bold text-base text-cyan-300 drop-shadow-lg">Results</h3>
          </div>

          {detectionResults.map((result, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                result.confidence >= 50
                  ? 'border-emerald-700/60 bg-gradient-to-br from-emerald-950/40 to-green-950/30' 
                  : result.confidence >= 40
                  ? 'border-amber-700/60 bg-gradient-to-br from-amber-950/40 to-orange-950/30'
                  : 'border-red-700/60 bg-gradient-to-br from-red-950/40 to-rose-950/30'
              } hover:shadow-[0_0_15px_rgba(34,211,238,0.1)]`}
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-bold text-base text-cyan-300 drop-shadow-lg">
                    {result.item}
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">{result.method}</p>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-2xl drop-shadow-lg ${
                    result.confidence >= 50 ? 'text-emerald-400' : result.confidence >= 40 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {result.confidence}%
                  </p>
                  {result.inferenceTime && (
                    <p className="text-xs text-stone-400 mt-0.5">
                      ⚡ {result.inferenceTime}ms
                    </p>
                  )}
                </div>
              </div>

              {/* Confidence Bar */}
              <div className="w-full bg-stone-800/60 rounded-full h-2.5 overflow-hidden border border-stone-700/40 shadow-[inset_0_0_3px_rgba(0,0,0,0.3)]">
                <div
                  className={`h-full transition-all duration-500 ${
                    result.confidence >= 50
                      ? 'bg-gradient-to-r from-emerald-600 to-green-400'
                      : result.confidence >= 40
                      ? 'bg-gradient-to-r from-amber-600 to-orange-400'
                      : 'bg-gradient-to-r from-red-600 to-rose-400'
                  }`}
                  style={{ width: `${result.confidence}%` }}
                />
              </div>

              {/* Confidence Level Badge */}
              <div className="mt-3 flex gap-2 items-center flex-wrap">
                {result.confidence >= 50 ? (
                  <span className="text-xs px-3 py-1 bg-emerald-950/60 text-emerald-300 rounded-full font-bold border border-emerald-700/60 drop-shadow-lg">
                    ✓ Ready to Spawn
                  </span>
                ) : result.confidence >= 40 ? (
                  <span className="text-xs px-3 py-1 bg-amber-950/60 text-amber-300 rounded-full font-bold border border-amber-700/60 drop-shadow-lg">
                    ⚠ Needs {50 - result.confidence}% more accuracy
                  </span>
                ) : (
                  <span className="text-xs px-3 py-1 bg-red-950/60 text-red-300 rounded-full font-bold border border-red-700/60 drop-shadow-lg">
                    ✗ Low - Needs {50 - result.confidence}% more accuracy
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!selectedImage && (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-3 rounded-lg bg-stone-800/40 flex items-center justify-center">
            <Upload className="w-8 h-8 text-stone-500" />
          </div>
          <p className="text-stone-400 text-xs leading-relaxed">
            Upload an image to detect waste items<br/>
            <span className="text-cyan-300 font-semibold">50% threshold for spawning</span>
          </p>
        </div>
      )}
    </div>
  );
};
