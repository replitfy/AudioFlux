import React, { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Header } from './components/Header';
import { DropArea } from './components/DropArea';
import { FileItem } from './components/FileItem';
import { AudioFile, ProcessingStatus, Bitrate } from './types';
import { convertOggToMp3 } from './services/audioService';
import { analyzeAudioContent } from './services/geminiService';
import { Wand2, AlertTriangle, Settings, Sliders } from 'lucide-react';

const App: React.FC = () => {
  const [files, setFiles] = useState<AudioFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bitrate, setBitrate] = useState<Bitrate>(128);

  const handleFilesSelected = useCallback((selectedFiles: File[]) => {
    const newFiles: AudioFile[] = selectedFiles.map(file => ({
      id: uuidv4(),
      file,
      name: file.name,
      size: file.size,
      status: ProcessingStatus.IDLE,
      progress: 0
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const processFile = async (id: string, selectedBitrate: number) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, status: ProcessingStatus.CONVERTING } : f));

    const fileObj = files.find(f => f.id === id);
    if (!fileObj) return;

    try {
      // Pass the selected bitrate to the service
      const mp3Blob = await convertOggToMp3(fileObj.file, selectedBitrate, (progress) => {
        setFiles(prev => prev.map(f => f.id === id ? { ...f, progress } : f));
      });
      
      const mp3Url = URL.createObjectURL(mp3Blob);

      setFiles(prev => prev.map(f => 
        f.id === id ? { 
          ...f, 
          status: ProcessingStatus.COMPLETED, 
          progress: 100, 
          mp3Blob, 
          mp3Url 
        } : f
      ));
    } catch (error: any) {
      console.error(error);
      setFiles(prev => prev.map(f => 
        f.id === id ? { 
          ...f, 
          status: ProcessingStatus.ERROR, 
          errorMessage: error.message || 'Erro desconhecido' 
        } : f
      ));
    }
  };

  const convertAll = async () => {
    setIsProcessing(true);
    const idleFiles = files.filter(f => f.status === ProcessingStatus.IDLE);
    
    // Process sequentially to avoid crashing browser memory with multiple encoders
    for (const file of idleFiles) {
      // Use the current bitrate state at the moment conversion starts
      await processFile(file.id, bitrate);
    }
    setIsProcessing(false);
  };

  const handleAnalyze = async (id: string) => {
    const file = files.find(f => f.id === id);
    if (!file || !file.mp3Blob) return;

    setFiles(prev => prev.map(f => f.id === id ? { ...f, status: ProcessingStatus.ANALYZING } : f));

    const analysis = await analyzeAudioContent(file.mp3Blob);

    setFiles(prev => prev.map(f => 
      f.id === id ? { 
        ...f, 
        status: ProcessingStatus.COMPLETED, 
        analysis 
      } : f
    ));
  };

  const bitrateOptions: { label: string; value: Bitrate; desc: string }[] = [
    { label: 'Baixa', value: 128, desc: '128kbps' },
    { label: 'Média', value: 192, desc: '192kbps' },
    { label: 'Alta', value: 320, desc: '320kbps' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-5xl mx-auto p-6 md:p-8 flex flex-col gap-8">
        
        {/* Intro Section */}
        <div className="text-center space-y-2 py-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Conversor de Áudio Inteligente
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Converta arquivos OGG para MP3 instantaneamente no seu navegador. 
            Use a Inteligência Artificial Gemini para identificar o conteúdo do áudio automaticamente.
          </p>
        </div>

        {/* Upload Section */}
        <div className="w-full">
          <DropArea onFilesSelected={handleFilesSelected} />
        </div>

        {/* Configuration & Actions Bar */}
        {files.length > 0 && (
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4 md:space-y-0 md:flex md:items-center md:justify-between">
            
            {/* Left: Settings */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-slate-300 font-medium">
                <Sliders className="w-4 h-4" />
                <span>Qualidade do MP3</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700 w-fit">
                {bitrateOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => !isProcessing && setBitrate(option.value)}
                    disabled={isProcessing}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                      bitrate === option.value
                        ? 'bg-indigo-600 text-white shadow-lg'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                    } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={option.desc}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex flex-col md:flex-row md:items-center gap-4">
               <div className="text-slate-400 text-sm hidden md:block border-r border-slate-700 pr-4">
                  <span className="font-semibold text-slate-200">{files.length}</span> arquivo(s)
               </div>
               
               <button
                onClick={convertAll}
                disabled={isProcessing || !files.some(f => f.status === ProcessingStatus.IDLE)}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
              >
                {isProcessing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                    Convertendo...
                  </>
                ) : (
                  <>
                    Converter Tudo
                    <Wand2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* File List */}
        <div className="flex flex-col gap-4 pb-20">
          {files.map(file => (
            <FileItem 
              key={file.id} 
              item={file} 
              onAnalyze={handleAnalyze} 
            />
          ))}
          
          {files.length === 0 && (
            <div className="text-center py-12 opacity-30">
              <div className="w-16 h-16 bg-slate-700 rounded-full mx-auto mb-4"></div>
              <p>Nenhum arquivo selecionado</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;