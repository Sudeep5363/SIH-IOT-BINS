import React, { useEffect } from 'react';
import { BinData } from '../../types';
import { AlertTriangle, Thermometer, Droplets, Wind, Truck, Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { playTone } from '../../utils/audio';

interface TelemetryPanelProps {
  bins: BinData[];
  selectedBinId: number | null;
  onSelectBin: (id: number) => void;
  onUpdateBin: (id: number, field: keyof BinData, value: number) => void;
  chartData: any[];
  envTrends: {
    tempTrend: 'rising' | 'falling' | 'stable';
    gasTrend: 'rising' | 'falling' | 'stable';
  };
}

export const TelemetryPanel: React.FC<TelemetryPanelProps> = ({ bins, selectedBinId, onSelectBin, onUpdateBin, chartData, envTrends }) => {
  const selectedBin = bins.find(b => b.id === selectedBinId);

  // Trend icon helper
  const getTrendIcon = (trend: string) => {
    if (trend === 'rising') return <TrendingUp size={10} className="text-red-400" />;
    if (trend === 'falling') return <TrendingDown size={10} className="text-green-400" />;
    return <Minus size={10} className="text-stone-500" />;
  };

  // Check for global critical condition: ALL bins high temp AND high gas
  const isGlobalCritical = bins.length > 0 && bins.every(b => b.temperature > 50 && b.gasLevel > 700);

  // Check for general hazard: ANY bin high temp OR high gas
  const isHazard = bins.some(b => b.temperature > 50 || b.gasLevel > 700);

  // Alarm Sound Effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (isGlobalCritical) {
      // Emergency Alarm: Fast, High Pitch
      const beep = () => playTone(880, 'square', 0.15);
      beep(); // Immediate beep
      interval = setInterval(beep, 500); 
    } else if (isHazard) {
      // Warning Alarm: Slower, Distinct Tone
      const beep = () => playTone(550, 'sawtooth', 0.3);
      beep();
      interval = setInterval(beep, 1500);
    }
    
    return () => clearInterval(interval);
  }, [isGlobalCritical, isHazard]);

  return (
    <div className="h-full flex flex-col gap-5">
      {/* Bin Control Section */}
      <div className={`glass-panel p-6 rounded-2xl flex-1 transition-all duration-500 border-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)] ${
        isGlobalCritical 
          ? 'border-red-500/70 shadow-[0_0_35px_rgba(239,68,68,0.5)] animate-pulse' 
          : isHazard 
          ? 'border-orange-500/60 shadow-[0_0_25px_rgba(249,115,22,0.3)]' 
          : 'border-amber-900/50 hover:border-amber-800/70 hover:shadow-[0_6px_30px_rgba(217,119,6,0.1)]'
      }`}>
        <div className="flex justify-between items-center mb-5 border-b-2 border-stone-700/60 pb-4">
            <h2 className={`text-sm font-bold uppercase tracking-widest font-serif drop-shadow-lg transition-all flex items-center gap-3 ${
              isGlobalCritical 
                ? 'text-red-400 animate-pulse text-base' 
                : isHazard 
                ? 'text-orange-400 text-sm' 
                : 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-500'
            }`}>
                {isGlobalCritical ? (
                  <>
                    <span className="text-3xl">🚨</span>
                    <span>CRITICAL FAILURE DETECTED</span>
                  </>
                ) : isHazard ? (
                  <>
                    <span className="text-2xl">⚠️</span>
                    <span>HAZARD WARNING</span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl">📡</span>
                    <span>Bin Telemetry</span>
                  </>
                )}
            </h2>
            {selectedBin && (
                <span className="text-xs font-mono px-4 py-1.5 rounded-xl bg-gradient-to-r from-black/60 to-amber-950/50 text-amber-400 border-2 border-amber-800/60 drop-shadow-lg shadow-[0_0_10px_rgba(217,119,6,0.2)]">
                    ID: {selectedBin.name}
                </span>
            )}
        </div>

        {selectedBin ? (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Fill Level */}
            <div className="space-y-2.5">
                <div className="flex justify-between text-[10px] font-mono font-bold">
                    <span className="text-stone-400 flex items-center gap-2"><Droplets size={14} className="text-cyan-400/80"/> FILL LEVEL</span>
                    <span className={`${selectedBin.fillLevel > 90 ? 'text-red-500 font-bold animate-pulse' : 'text-stone-200'} drop-shadow-lg`}>{selectedBin.fillLevel}%</span>
                </div>
                <input 
                    type="range" min="0" max="100" 
                    value={selectedBin.fillLevel}
                    onChange={(e) => onUpdateBin(selectedBin.id, 'fillLevel', parseInt(e.target.value))}
                    className="w-full h-2 bg-stone-800/50 rounded-lg appearance-none cursor-pointer accent-cyan-600 hover:accent-cyan-500 border border-stone-700/50 shadow-[inset_0_0_5px_rgba(0,0,0,0.3)]"
                />
            </div>

            {/* Temperature */}
            <div className="space-y-2.5">
                <div className="flex justify-between text-[10px] font-mono font-bold">
                    <span className={`flex items-center gap-2 ${selectedBin.temperature > 50 ? 'text-red-500 animate-pulse' : 'text-stone-400'}`}>
                      <Thermometer size={14} className={selectedBin.temperature > 50 ? 'text-red-400' : 'text-orange-400/80'}/> INTERNAL TEMP {getTrendIcon(envTrends.tempTrend)}
                    </span>
                    <span className={`${selectedBin.temperature > 50 ? 'text-red-500 drop-shadow-lg font-bold' : 'text-stone-200'}`}>{selectedBin.temperature}°C</span>
                </div>
                <input 
                    type="range" min="20" max="100" 
                    value={selectedBin.temperature}
                    onChange={(e) => onUpdateBin(selectedBin.id, 'temperature', parseInt(e.target.value))}
                    className={`w-full h-2 bg-stone-800/50 rounded-lg appearance-none cursor-pointer border border-stone-700/50 shadow-[inset_0_0_5px_rgba(0,0,0,0.3)] ${selectedBin.temperature > 50 ? 'accent-red-600 hover:accent-red-500' : 'accent-orange-600 hover:accent-orange-500'}`}
                />
            </div>

             {/* Gas */}
             <div className="space-y-2.5">
                <div className="flex justify-between text-[10px] font-mono font-bold">
                    <span className={`flex items-center gap-2 ${selectedBin.gasLevel > 700 ? 'text-red-500 animate-pulse' : 'text-stone-400'}`}>
                      <Wind size={14} className={selectedBin.gasLevel > 700 ? 'text-red-400' : 'text-yellow-400/80'}/> TOXIC GAS (PPM) {getTrendIcon(envTrends.gasTrend)}
                    </span>
                    <span className={`${selectedBin.gasLevel > 700 ? 'text-red-500 drop-shadow-lg font-bold' : 'text-stone-200'}`}>{selectedBin.gasLevel}</span>
                </div>
                <input 
                    type="range" min="0" max="1000" 
                    value={selectedBin.gasLevel}
                    onChange={(e) => onUpdateBin(selectedBin.id, 'gasLevel', parseInt(e.target.value))}
                    className={`w-full h-2 bg-stone-800/50 rounded-lg appearance-none cursor-pointer border border-stone-700/50 shadow-[inset_0_0_5px_rgba(0,0,0,0.3)] ${selectedBin.gasLevel > 700 ? 'accent-red-600 hover:accent-red-500' : 'accent-yellow-600 hover:accent-yellow-500'}`}
                />
            </div>

            {/* Status Card */}
            <div className={`mt-5 p-4 rounded-lg border transition-all duration-300 ${selectedBin.temperature > 50 || selectedBin.gasLevel > 700 ? 'bg-gradient-to-r from-red-950/50 to-rose-950/40 border-red-900/60 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : selectedBin.fillLevel >= 100 ? 'bg-gradient-to-r from-amber-950/50 to-orange-950/40 border-amber-900/60 shadow-[0_0_15px_rgba(217,119,6,0.2)]' : 'bg-gradient-to-r from-green-950/40 to-emerald-950/30 border-green-900/60 shadow-[0_0_15px_rgba(34,197,94,0.1)]'}`}>
                <div className="flex items-center gap-3 mb-2">
                    {selectedBin.temperature > 50 || selectedBin.gasLevel > 700 ? <AlertTriangle size={16} className="text-red-500 flex-shrink-0" /> : selectedBin.fillLevel >= 100 ? <Truck size={16} className="text-amber-500 flex-shrink-0" /> : <Activity size={16} className="text-emerald-500 flex-shrink-0" />}
                    <span className={`text-[10px] font-bold font-mono drop-shadow-lg ${selectedBin.temperature > 50 || selectedBin.gasLevel > 700 ? 'text-red-400' : selectedBin.fillLevel >= 100 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {selectedBin.temperature > 50 || selectedBin.gasLevel > 700 ? 'CRITICAL HAZARD DETECTED' : selectedBin.fillLevel >= 100 ? 'COLLECTION REQUIRED' : 'SYSTEM OPTIMAL'}
                    </span>
                </div>
                <p className="text-[9px] text-stone-300 font-mono leading-relaxed drop-shadow-lg">
                    {selectedBin.temperature > 50 ? '🔥 Auto-lock engaged. Fire suppression standby.' : selectedBin.fillLevel >= 100 ? '🚚 Logistics vehicle dispatched automatically.' : '✓ Processing units operating within normal parameters.'}
                </p>
            </div>

          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-stone-600 text-xs font-mono">
            Select a bin from the 3D view
          </div>
        )}
      </div>

      {/* Analytics Mini Chart */}
      <div className="glass-panel p-6 rounded-xl h-56 border border-amber-900/40 hover:border-amber-800/60 transition-all duration-300">
         <h2 className="text-xs font-bold text-amber-400 uppercase tracking-widest border-b border-stone-700/50 pb-3 mb-3 font-serif drop-shadow-lg">
            3. Throughput Analytics
        </h2>
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" tick={{fontSize: 8, fill: '#92886c'}} axisLine={{stroke: '#44403c', strokeOpacity: 0.3}} tickLine={false} interval={0} />
                <YAxis hide={true} />
                <Tooltip 
                    contentStyle={{backgroundColor: '#1c1917', borderColor: '#d97706', borderWidth: 1, borderRadius: '8px', boxShadow: '0 0 20px rgba(0,0,0,0.5)'}} 
                    itemStyle={{color: '#fcd34d', fontWeight: 'bold'}}
                    cursor={{fill: 'rgba(255,255,255,0.08)', stroke: 'none'}}
                    wrapperStyle={{outline: 'none'}}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={true}>
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.85} stroke={entry.color} strokeWidth={0.5} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};