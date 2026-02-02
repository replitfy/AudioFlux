import React, { useRef } from 'react';
import { Upload, FileAudio } from 'lucide-react';

interface DropAreaProps {
  onFilesSelected: (files: File[]) => void;
}

export const DropArea: React.FC<DropAreaProps> = ({ onFilesSelected }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Explicitly cast to File[] to avoid 'Property name does not exist on type unknown' error
    const files = (Array.from(e.dataTransfer.files) as File[]).filter(f => f.name.toLowerCase().endsWith('.ogg'));
    if (files.length > 0) onFilesSelected(files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      // Explicitly cast to File[] to avoid 'Property name does not exist on type unknown' error
      const files = (Array.from(e.target.files) as File[]).filter(f => f.name.toLowerCase().endsWith('.ogg'));
      onFilesSelected(files);
    }
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className="group relative w-full h-64 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:border-indigo-500 hover:bg-slate-800/30 bg-slate-900/40"
    >
      <input 
        type="file" 
        multiple 
        accept=".ogg,audio/ogg" 
        ref={inputRef} 
        className="hidden" 
        onChange={handleInputChange}
      />
      
      <div className="absolute inset-0 bg-indigo-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      
      <div className="p-4 bg-slate-800 rounded-full mb-4 shadow-xl shadow-indigo-900/20 group-hover:scale-110 transition-transform duration-300">
        <Upload className="w-8 h-8 text-indigo-400" />
      </div>
      
      <h3 className="text-lg font-semibold text-slate-200 mb-2">Arraste seus arquivos .OGG aqui</h3>
      <p className="text-sm text-slate-400 max-w-xs text-center">
        ou clique para navegar. A conversão é feita localmente no seu navegador para total privacidade.
      </p>
      
      <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
        <FileAudio className="w-4 h-4" />
        <span>Suporta apenas arquivos .ogg</span>
      </div>
    </div>
  );
};