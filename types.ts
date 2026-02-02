export interface AudioFile {
  id: string;
  file: File;
  name: string;
  size: number;
  status: 'idle' | 'converting' | 'completed' | 'error' | 'analyzing';
  progress: number;
  mp3Blob?: Blob;
  mp3Url?: string;
  analysis?: string; // AI Summary/Tags
  errorMessage?: string;
}

export enum ProcessingStatus {
  IDLE = 'idle',
  CONVERTING = 'converting',
  COMPLETED = 'completed',
  ERROR = 'error',
  ANALYZING = 'analyzing'
}

export type Bitrate = 128 | 192 | 320;

// Global definition for LameJS loaded via script tag
declare global {
  interface Window {
    lamejs: any;
  }
}
