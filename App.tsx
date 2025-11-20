import React, { useState, useCallback, useEffect } from 'react';
import { ADASAnalysis, AnalysisLog } from './types';
import { analyzeFrame } from './services/geminiService';
import CameraFeed from './components/CameraFeed';
import HUDOverlay from './components/HUDOverlay';
import LogSidebar from './components/LogSidebar';
import { Power, Layout, Eye, EyeOff, Play, Pause } from 'lucide-react';

const App: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<ADASAnalysis | null>(null);
  const [logs, setLogs] = useState<AnalysisLog[]>([]);
  const [showSidebar, setShowSidebar] = useState(true);

  // Frame Handler
  const handleFrameCapture = useCallback(async (base64Image: string) => {
    if (!isActive || isAnalyzing) return; // Skip if already processing to avoid queue

    setIsAnalyzing(true);
    try {
      const startTime = Date.now();
      const analysis = await analyzeFrame(base64Image);
      
      // Add delay if analysis was too fast to avoid flickering (min 500ms)
      const duration = Date.now() - startTime;
      if (duration < 500) {
        await new Promise(r => setTimeout(r, 500 - duration));
      }

      setCurrentAnalysis(analysis);
      
      // Add to logs
      const newLog: AnalysisLog = {
        ...analysis,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
      };
      
      setLogs(prev => [newLog, ...prev].slice(0, 50)); // Keep last 50
      
    } catch (err) {
      console.error("Analysis failed", err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [isActive, isAnalyzing]);

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-200 flex flex-col overflow-hidden font-sans">
      {/* Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 z-40 shadow-md shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-cyan-500 rounded-full animate-pulse"></div>
          <h1 className="font-bold text-lg tracking-wider text-slate-100">
            ADAS <span className="text-cyan-400">VISION</span> <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-400 ml-2">PRO BETA</span>
          </h1>
        </div>
        
        <div className="flex items-center space-x-3">
            <button 
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors hidden md:block"
                title="Toggle Sidebar"
            >
                <Layout className="w-5 h-5" />
            </button>
            
            <button
                onClick={() => setIsActive(!isActive)}
                className={`flex items-center space-x-2 px-4 py-1.5 rounded-full font-bold text-sm transition-all duration-300 ${
                    isActive 
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50 hover:bg-rose-500/30' 
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30'
                }`}
            >
                {isActive ? (
                    <>
                        <Pause className="w-4 h-4" />
                        <span>STOP SYSTEM</span>
                    </>
                ) : (
                    <>
                        <Play className="w-4 h-4" />
                        <span>ACTIVATE</span>
                    </>
                )}
            </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Camera Viewport */}
        <main className="flex-1 relative bg-black">
            {/* Scan line effect if active */}
            {isActive && <div className="scan-line"></div>}

            <CameraFeed 
                isActive={isActive} 
                onFrameCapture={handleFrameCapture} 
                intervalMs={2500} // Analyze every 2.5 seconds to balance API usage and "real-time" feel
            />
            
            {/* HUD */}
            <HUDOverlay analysis={currentAnalysis} isAnalyzing={isAnalyzing} />
            
            {/* Disclaimer Footer in Viewport */}
            <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none opacity-40 z-10">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">
                    AI Assistant Only • Always Keep Eyes on Road • Not a replacement for human judgment
                </p>
            </div>
        </main>

        {/* Sidebar (Collapsible) */}
        {showSidebar && (
             <aside className="hidden md:block w-80 h-full border-l border-slate-800 bg-slate-900 z-30">
                <LogSidebar logs={logs} />
             </aside>
        )}
      </div>
    </div>
  );
};

export default App;