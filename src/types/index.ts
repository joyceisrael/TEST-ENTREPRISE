export interface VideoInfo {
  title: string;
  thumbnail: string;
  uploader: string;
}

export interface DownloadRequest {
  url: string;
  format: 'MP4' | 'MP3' | 'WEBM';
  quality: string;
}

export interface DownloadProgress {
  type: 'progress' | 'finished' | 'error';
  percent?: number;
  message?: string;
  fileName?: string;
}

export interface DownloadItem {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  uploader: string;
  format: 'MP4' | 'MP3' | 'WEBM';
  quality: string;
  status: 'pending' | 'downloading' | 'completed' | 'error';
  progress: number;
  createdAt: Date;
  completedAt?: Date;
  errorMessage?: string;
  localPath?: string;
  fileName?: string;
}

export type RootStackParamList = {
  MainTabs: undefined;
  VideoPreview: { url: string; videoInfo: VideoInfo };
  DownloadProgress: { downloadId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Downloads: undefined;
  Library: undefined;
  Settings: undefined;
};

// IP locale du PC (Wi-Fi: 172.20.10.11)
export const API_BASE_URL = 'http://172.20.10.11:8000';
export const WS_BASE_URL = 'ws://172.20.10.11:8000';

export const SUPPORTED_FORMATS = ['MP4', 'MP3', 'WEBM'] as const;
export const SUPPORTED_QUALITIES = [
  '1080p (HD)',
  '720p (HD)',
  '480p (SD)',
  '360p (SD)',
  'Audio MP3',
] as const;
