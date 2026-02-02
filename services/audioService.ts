import { ProcessingStatus } from '../types';

export const convertOggToMp3 = async (
  file: File,
  bitrate: number,
  onProgress: (progress: number) => void
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer;
        if (!arrayBuffer) throw new Error("Falha ao ler arquivo");

        // 1. Decode OGG using Browser Native Audio API
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

        // 2. Setup LameJS Encoder
        // Note: LameJS expects 16-bit integer samples, WebAudio gives Float32.
        const channels = 1; // Force mono for simplicity and speed in browser, or audioBuffer.numberOfChannels for stereo
        const sampleRate = audioBuffer.sampleRate;
        const kbps = bitrate;
        
        // We use the global window.lamejs loaded from CDN
        if (!window.lamejs) {
            throw new Error("Biblioteca de codificação MP3 não carregada.");
        }

        const mp3encoder = new window.lamejs.Mp3Encoder(channels, sampleRate, kbps);
        const samples = audioBuffer.getChannelData(0); // Get first channel
        
        // Convert Float32 to Int16
        const sampleBlockSize = 1152; // multiple of 576 for lamejs
        const mp3Data: Int8Array[] = [];
        
        // Process in chunks to avoid blocking UI too much (though this is still main thread)
        // In a real prod app, this should be in a WebWorker.
        const length = samples.length;
        let index = 0;
        
        const convertChunk = () => {
             // Process a batch of samples
             const chunkSize = 115200; // Process ~2.5 seconds at a time
             const end = Math.min(index + chunkSize, length);
             
             const sampleChunk = new Int16Array(end - index);
             
             for (let i = 0; i < (end - index); i++) {
                // Clamp and scale
                let s = Math.max(-1, Math.min(1, samples[index + i]));
                sampleChunk[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
             }
             
             const mp3buf = mp3encoder.encodeBuffer(sampleChunk);
             if (mp3buf.length > 0) {
                mp3Data.push(mp3buf);
             }

             index = end;
             const progress = Math.round((index / length) * 100);
             onProgress(progress);

             if (index < length) {
                // Schedule next chunk
                requestAnimationFrame(convertChunk);
             } else {
                // Finish
                const mp3bufFinal = mp3encoder.flush();
                if (mp3bufFinal.length > 0) {
                    mp3Data.push(mp3bufFinal);
                }
                const blob = new Blob(mp3Data, { type: 'audio/mp3' });
                resolve(blob);
                audioContext.close();
             }
        };

        convertChunk();

      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error("Erro ao ler o arquivo."));
    reader.readAsArrayBuffer(file);
  });
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};
