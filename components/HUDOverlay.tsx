import React from 'react';
import { ADASAnalysis, SafetyLevel } from '../types';
import { AlertTriangle, Shield, ShieldAlert, Activity, Navigation, Gauge } from 'lucide-react';

interface HUDOverlayProps {
  analysis: ADASAnalysis | null;
  isAnalyzing: boolean;
}

const HUDOverlay: React.FC<HUDOverlayProps> = ({ analysis, isAnalyzing }) => {
  if (!analysis) {
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {isAnalyzing && (
          <div className="flex flex-col items-center space-y-4">
             <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500"></div>
             <p className="text-cyan-400 font-mono text-sm tracking-widest animate-pulse">INITIALIZING ADAS SYSTEMS...</p>
          </div>
        )}
      </div>
    );
  }

  const getSafetyColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/50 bg-emerald-950/40';
    if (score >= 50) return 'text-amber-400 border-amber-500/50 bg-amber-950/40';
    return 'text-rose-500 border-rose-500/50 bg-rose-950/40';
  };

  const safetyColorClass = getSafetyColor(analysis.safetyScore);
  const isDanger = analysis.safetyScore < 50;

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between z-20">
      
      {/* Top Bar: Stats */}
      <div className="flex justify-between items-start">
        <div className={`backdrop-blur-md border px-6 py-4 rounded-lg flex items-center space-x-4 shadow-2xl ${safetyColorClass}`}>
          {isDanger ? <AlertTriangle className="w-10 h-10 animate-pulse" /> : <Shield className="w-10 h-10" />}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest opacity-70">Safety Score</h2>
            <div className="text-4xl font-black font-mono">{analysis.safetyScore}%</div>
          </div>
        </div>

        <div className="flex flex-col space-y-2 items-end">
          <div className="backdrop-blur-md bg-slate-900/60 border border-slate-700 text-cyan-400 px-4 py-2 rounded-lg flex items-center space-x-2">
             <Activity className="w-4 h-4" />
             <span className="font-mono text-sm font-bold uppercase">System Active</span>
          </div>
          {analysis.speedLimitEstimate && (
             <div className="bg-white border-4 border-red-600 rounded-full w-16 h-16 flex items-center justify-center shadow-lg">
               <span className="text-black font-bold text-xl font-mono">{analysis.speedLimitEstimate}</span>
             </div>
          )}
        </div>
      </div>

      {/* Danger Warning Overlay (Flash) */}
      {isDanger && (
        <div className="absolute inset-0 border-8 border-rose-500/50 animate-pulse pointer-events-none rounded-xl"></div>
      )}

      {/* Center: Crosshair (Visual decoration) */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-20">
        <div className="relative w-64 h-64 border border-cyan-400 rounded-full flex items-center justify-center">
          <div className="w-1 h-4 bg-cyan-400 absolute top-0"></div>
          <div className="w-1 h-4 bg-cyan-400 absolute bottom-0"></div>
          <div className="w-4 h-1 bg-cyan-400 absolute left-0"></div>
          <div className="w-4 h-1 bg-cyan-400 absolute right-0"></div>
          <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
        </div>
      </div>

      {/* Bottom Bar: Action & Analysis */}
      <div className="flex items-end space-x-4">
        <div className="flex-1 space-y-2">
            {/* Hazards List */}
            <div className="flex flex-wrap gap-2">
                {analysis.hazards.length > 0 ? (
                    analysis.hazards.map((hazard, i) => (
                        <span key={i} className="backdrop-blur-sm bg-rose-950/80 border border-rose-500/50 text-rose-200 px-3 py-1 rounded text-xs font-bold uppercase tracking-wide flex items-center">
                            <ShieldAlert className="w-3 h-3 mr-1" /> {hazard}
                        </span>
                    ))
                ) : (
                    <span className="backdrop-blur-sm bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 px-3 py-1 rounded text-xs font-bold uppercase tracking-wide flex items-center">
                        <Shield className="w-3 h-3 mr-1" /> No Hazards Detected
                    </span>
                )}
            </div>

            {/* Main Action Recommendation */}
            <div className="backdrop-blur-md bg-slate-900/80 border-t-4 border-cyan-500 rounded-lg p-4 shadow-2xl max-w-2xl">
                <div className="flex items-center space-x-3 mb-1">
                    <Navigation className="w-5 h-5 text-cyan-400" />
                    <h3 className="text-cyan-400 text-xs font-bold uppercase tracking-widest">AI Recommendation</h3>
                </div>
                <p className="text-2xl md:text-3xl font-black text-white uppercase leading-tight tracking-tight">
                    {analysis.actionRecommendation}
                </p>
                <p className="text-slate-400 text-sm mt-2 font-mono">
                   {analysis.environmentDescription}
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default HUDOverlay;