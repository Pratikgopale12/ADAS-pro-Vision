import React from 'react';
import { AnalysisLog } from '../types';
import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LogSidebarProps {
  logs: AnalysisLog[];
}

const LogSidebar: React.FC<LogSidebarProps> = ({ logs }) => {
  return (
    <div className="h-full flex flex-col bg-slate-900 border-l border-slate-800 w-80 absolute right-0 top-0 bottom-0 transform transition-transform duration-300 md:relative md:transform-none z-30">
      <div className="p-4 border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <h3 className="text-cyan-400 font-bold uppercase tracking-widest text-sm flex items-center">
          <Clock className="w-4 h-4 mr-2" /> System Logs
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {logs.length === 0 && (
           <p className="text-slate-600 text-center text-xs mt-10">Waiting for analysis data...</p>
        )}
        {logs.map((log) => (
          <div key={log.id} className="bg-slate-800/50 rounded border border-slate-700 p-3 text-xs">
            <div className="flex justify-between items-center mb-2 text-slate-400">
               <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
               <span className={`font-bold ${log.safetyScore > 70 ? 'text-emerald-400' : 'text-rose-400'}`}>
                 {log.safetyScore}% Safety
               </span>
            </div>
            <p className="font-bold text-slate-200 mb-1">{log.actionRecommendation}</p>
            <div className="flex flex-wrap gap-1 mt-2">
               {log.hazards.slice(0, 2).map((h, i) => (
                  <span key={i} className="bg-rose-950 text-rose-400 px-1.5 py-0.5 rounded-[2px] text-[10px] border border-rose-900/50">
                    {h}
                  </span>
               ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LogSidebar;