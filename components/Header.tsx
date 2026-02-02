import React from 'react';
import { Music, Zap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="w-full p-6 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg shadow-lg shadow-purple-500/20">
          <Music className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            AudioFlux
          </h1>
          <p className="text-xs text-slate-400">OGG to MP3 Converter</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700">
        <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400" />
        <span className="text-xs font-medium text-slate-300">Powered by Gemini AI</span>
      </div>
    </header>
  );
};
