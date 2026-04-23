import apiClient from './client';
import { VideoInfo, DownloadRequest, DownloadProgress, WS_BASE_URL } from '../types';

export const videoApi = {
  async getVideoInfo(url: string): Promise<VideoInfo> {
    const response = await apiClient.get<VideoInfo>('/api/info', {
      params: { url },
    });
    return response.data;
  },

  async openDownloadsFolder(): Promise<void> {
    await apiClient.post('/api/open_folder');
  },
};

export class DownloadWebSocket {
  private ws: WebSocket | null = null;
  private onProgress: (progress: DownloadProgress) => void;
  private opened = false;

  constructor(onProgress: (progress: DownloadProgress) => void) {
    this.onProgress = onProgress;
  }

  connect(request: DownloadRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(`${WS_BASE_URL}/api/download`);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          this.opened = true;
          this.ws?.send(JSON.stringify(request));
          resolve();
        };

        this.ws.onmessage = (event) => {
          const data: DownloadProgress = JSON.parse(event.data);
          this.onProgress(data);
          // Fermer si finished ou error
          if (data.type === 'finished' || data.type === 'error') {
            setTimeout(() => this.disconnect(), 500);
          }
        };

        this.ws.onerror = (error) => {
          // Evite le LogBox rouge (console.error) dans Expo Go
          console.log('WebSocket error:', error);
          // Ne rejette pas: certains devices donnent un onerror même si ça continue
          if (!this.opened) {
            resolve();
          }
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket closed', {
            code: event.code,
            reason: event.reason,
          });
          this.ws = null;
          this.opened = false;
          if (!this.opened) {
            resolve();
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
