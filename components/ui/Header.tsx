import React from 'react';
import { Activity, Wifi, Volume2, VolumeX, Mic, MicOff, Upload } from 'lucide-react';

interface HeaderProps {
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
  audioEnabled: boolean;
  voiceEnabled: boolean;
  onToggleAudio: () => void;
  onToggleVoice: () => void;
  onOpenImageUpload?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  stats, 
  efficiency, 
  audioEnabled, 
  voiceEnabled, 
  onToggleAudio, 
  onToggleVoice,
  onOpenImageUpload
}) => {
  return (
    <header className="flex justify-between items-center glass-panel px-8 py-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] sticky top-0 z-50 border-b-2 border-amber-900/40 transition-all duration-500 hover:shadow-[0_12px_40px_rgba(217,119,6,0.2)] hover:border-amber-700/60 backdrop-blur-xl">
      <div className="flex items-center gap-6 flex-1">
        <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 via-amber-600 to-amber-900 flex items-center justify-center shadow-[0_0_25px_rgba(217,119,6,0.7)] hover:shadow-[0_0_35px_rgba(217,119,6,0.9)] transition-all duration-300 hover:scale-110">
            <span className="text-3xl drop-shadow-lg animate-pulse">🕉️</span>
            <div className="absolute inset-0 rounded-full border-2 border-amber-400/40 animate-spin" style={{animationDuration: '3s'}}></div>
            <div className="absolute inset-0 rounded-full border border-amber-300/20 animate-ping" style={{animationDuration: '2s'}}></div>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-600 tracking-widest font-serif leading-tight drop-shadow-[0_0_10px_rgba(217,119,6,0.5)] hover:drop-shadow-[0_0_15px_rgba(217,119,6,0.8)] transition-all duration-300">
            TEMPLE<span className="text-stone-200 font-normal"> TO AYURVEDA</span>
          </h1>
          <p className="text-[10px] text-stone-400 font-mono tracking-[0.18em] uppercase bg-gradient-to-r from-stone-600 to-stone-500 bg-clip-text">⚡ AI-Powered Sacred Waste Management</p>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        {/* Statistics Display */}
        <div className="hidden xl:flex flex-col items-end bg-gradient-to-br from-black/50 to-amber-950/30 px-6 py-4 rounded-xl border-2 border-amber-900/50 backdrop-blur-lg shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:border-amber-800/70 hover:shadow-[0_6px_25px_rgba(217,119,6,0.15)] transition-all duration-300">
          <span className="text-[10px] text-amber-400 font-mono font-bold tracking-wider mb-1 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
            LIVE METRICS
          </span>
          <div className="flex gap-4 mt-1">
            <div className="text-center px-3 py-2 rounded-lg hover:bg-gradient-to-br hover:from-green-900/20 hover:to-green-950/10 transition-all duration-300 hover:scale-105 cursor-pointer border border-transparent hover:border-green-700/30 group">
              <div className="text-base font-bold text-green-400 font-mono drop-shadow-[0_0_8px_rgba(34,197,94,0.5)] group-hover:text-green-300 transition-colors">{stats.totalProcessed}</div>
              <div className="text-[9px] text-stone-400 mt-1 font-medium group-hover:text-stone-300 transition-colors">PROCESSED</div>
            </div>
            <div className="w-px bg-gradient-to-b from-transparent via-stone-700/60 to-transparent"></div>
            <div className="text-center px-3 py-2 rounded-lg hover:bg-gradient-to-br hover:from-cyan-900/20 hover:to-cyan-950/10 transition-all duration-300 hover:scale-105 cursor-pointer border border-transparent hover:border-cyan-700/30 group">
              <div className="text-base font-bold text-cyan-400 font-mono drop-shadow-[0_0_8px_rgba(34,211,238,0.5)] group-hover:text-cyan-300 transition-colors">{efficiency.itemsPerMinute}</div>
              <div className="text-[9px] text-stone-400 mt-1 font-medium group-hover:text-stone-300 transition-colors">ITEMS/MIN</div>
            </div>
            <div className="w-px bg-gradient-to-b from-transparent via-stone-700/60 to-transparent"></div>
            <div className="text-center px-3 py-2 rounded-lg hover:bg-gradient-to-br hover:from-emerald-900/20 hover:to-emerald-950/10 transition-all duration-300 hover:scale-105 cursor-pointer border border-transparent hover:border-emerald-700/30 group">
              <div className="text-base font-bold text-emerald-400 font-mono drop-shadow-[0_0_8px_rgba(52,211,153,0.5)] group-hover:text-emerald-300 transition-colors">{efficiency.successRate}%</div>
              <div className="text-[9px] text-stone-400 mt-1 font-medium group-hover:text-stone-300 transition-colors">SUCCESS</div>
            </div>
            <div className="w-px bg-gradient-to-b from-transparent via-stone-700/60 to-transparent"></div>
            <div className="text-center px-3 py-2 rounded-lg hover:bg-gradient-to-br hover:from-violet-900/20 hover:to-violet-950/10 transition-all duration-300 hover:scale-105 cursor-pointer border border-transparent hover:border-violet-700/30 group">
              <div className="text-base font-bold text-violet-400 font-mono drop-shadow-[0_0_8px_rgba(139,92,246,0.5)] group-hover:text-violet-300 transition-colors">{efficiency.uptime}</div>
              <div className="text-[9px] text-stone-400 mt-1 font-medium group-hover:text-stone-300 transition-colors">UPTIME</div>
            </div>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex gap-3">
          <button
            onClick={onToggleAudio}
            className={`relative p-3 rounded-xl border-2 transition-all duration-300 hover:scale-110 group ${
              audioEnabled 
                ? 'bg-gradient-to-br from-amber-900/60 to-amber-950/60 border-amber-500 text-amber-300 shadow-[0_0_20px_rgba(217,119,6,0.4)] hover:shadow-[0_0_30px_rgba(217,119,6,0.6)]' 
                : 'bg-stone-900/60 border-stone-600 text-stone-500 hover:bg-stone-800/70 hover:border-stone-500'
            }`}
            title={audioEnabled ? 'Mute Audio (M)' : 'Enable Audio (M)'}
          >
            {audioEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {audioEnabled ? 'Mute (M)' : 'Unmute (M)'}
            </span>
          </button>
          <button
            onClick={onToggleVoice}
            className={`relative p-3 rounded-xl border-2 transition-all duration-300 hover:scale-110 group ${
              voiceEnabled 
                ? 'bg-gradient-to-br from-amber-900/60 to-amber-950/60 border-amber-500 text-amber-300 shadow-[0_0_20px_rgba(217,119,6,0.4)] hover:shadow-[0_0_30px_rgba(217,119,6,0.6)]' 
                : 'bg-stone-900/60 border-stone-600 text-stone-500 hover:bg-stone-800/70 hover:border-stone-500'
            }`}
            title={voiceEnabled ? 'Mute Voice (V)' : 'Enable Voice (V)'}
          >
            {voiceEnabled ? <Mic size={18} /> : <MicOff size={18} />}
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {voiceEnabled ? 'Mute Voice (V)' : 'Unmute Voice (V)'}
            </span>
          </button>
          <button
            onClick={onOpenImageUpload}
            className="relative p-3 rounded-xl border-2 bg-gradient-to-br from-blue-900/60 to-cyan-950/60 border-cyan-500 text-cyan-300 hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-all duration-300 hover:scale-110 group"
            title="Upload Image for Detection (U)"
          >
            <Upload size={16} />
          </button>
        </div>

        <div className="hidden lg:flex flex-col items-end">
            <span className="text-xs text-stone-500 font-mono">SYSTEM STATUS</span>
            <span className="text-xs text-green-400 font-bold font-mono tracking-wider flex items-center gap-1 drop-shadow-lg">
                OPERATIONAL <Activity size={14} />
            </span>
        </div>
        <div className="flex items-center gap-2 bg-gradient-to-r from-black/50 to-green-950/30 px-4 py-2 rounded-lg border border-green-900/40 hover:border-green-700/60 transition-all duration-300">
          <div className="relative">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></div>
            <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-green-400 animate-ping opacity-75"></div>
          </div>
          <span className="text-xs font-mono text-green-300 flex items-center gap-1.5 drop-shadow-lg">
             <Wifi size={13} /> ONLINE
          </span>
        </div>
      </div>
    </header>
  );
};