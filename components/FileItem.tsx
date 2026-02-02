import React from 'react';
import { FileAudio, CheckCircle, Loader2, Download, AlertCircle, Wand2 } from 'lucide-react';
import { AudioFile, ProcessingStatus } from '../types';

interface FileItemProps {
  item: AudioFile;
  onAnalyze: (id: string) => void;
}

export const FileItem: React.FC<FileItemProps> = ({ item, onAnalyze }) => {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 transition-all hover:bg-slate-800">
      <div className="flex items-center gap-4">
        {/* Icon State */}
        <div className={`p-3 rounded-lg flex-shrink-0 ${
          item.status === ProcessingStatus.COMPLETED ? 'bg-green-500/10 text-green-400' :
          item.status === ProcessingStatus.ERROR ? 'bg-red-500/10 text-red-400' :
          'bg-indigo-500/10 text-indigo-400'
        }`}>
          {item.status === ProcessingStatus.CONVERTING ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : item.status === ProcessingStatus.COMPLETED ? (
            <CheckCircle className="w-6 h-6" />
          ) : item.status === ProcessingStatus.ERROR ? (
            <AlertCircle className="w-6 h-6" />
          ) : (
            <FileAudio className="w-6 h-6" />
          )}
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-1">
            <h4 className="font-medium text-slate-200 truncate pr-4">{item.name}</h4>
            <span className="text-xs text-slate-400 whitespace-nowrap">{formatSize(item.size)}</span>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${
                item.status === ProcessingStatus.COMPLETED ? 'bg-green-500' : 
                item.status === ProcessingStatus.ERROR ? 'bg-red-500' : 
                'bg-indigo-500'
              }`}
              style={{ width: `${item.progress}%` }}
            />
          </div>
          
          {/* Status Text / Error / Analysis */}
          <div className="mt-2 text-xs flex items-center justify-between">
            <span className="text-slate-400">
              {item.status === ProcessingStatus.IDLE && 'Aguardando...'}
              {item.status === ProcessingStatus.CONVERTING && `Convertendo... ${item.progress}%`}
              {item.status === ProcessingStatus.COMPLETED && 'Conversão Concluída'}
              {item.status === ProcessingStatus.ERROR && (item.errorMessage || 'Erro na conversão')}
              {item.status === ProcessingStatus.ANALYZING && <span className="text-indigo-400 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Analisando áudio com IA...</span>}
            </span>
          </div>

          {/* AI Analysis Result */}
          {item.analysis && (
            <div className="mt-3 p-3 bg-indigo-900/20 border border-indigo-500/30 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Wand2 className="w-3 h-3 text-indigo-400" />
                <span className="text-xs font-bold text-indigo-300">Análise Gemini AI</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed italic">
                "{item.analysis}"
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
           {item.status === ProcessingStatus.COMPLETED && item.mp3Url && (
            <>
              <a 
                href={item.mp3Url} 
                download={`${item.name.replace('.ogg', '')}.mp3`}
                className="flex items-center justify-center p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-lg shadow-indigo-900/20"
                title="Baixar MP3"
              >
                <Download className="w-5 h-5" />
              </a>
              
              {!item.analysis && !item.errorMessage && (
                  <button
                    onClick={() => onAnalyze(item.id)}
                    disabled={item.status === ProcessingStatus.ANALYZING}
                    className="flex items-center justify-center p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
                    title="Analisar conteúdo com IA"
                  >
                    <Wand2 className="w-5 h-5" />
                  </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
