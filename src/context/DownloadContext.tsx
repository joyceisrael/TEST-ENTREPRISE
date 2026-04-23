import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';
import { DownloadItem, DownloadRequest, DownloadProgress } from '../types';
import { DownloadWebSocket } from '../api/videoApi';
import { getApiBaseUrl } from '../api/client';

const STORAGE_KEY = '@downloads';

interface DownloadContextType {
  downloads: DownloadItem[];
  activeDownloads: DownloadItem[];
  addDownload: (url: string, videoInfo: { title: string; thumbnail: string; uploader: string }, request: DownloadRequest) => Promise<void>;
  cancelDownload: (id: string) => void;
  clearCompleted: () => void;
  retryDownload: (id: string) => void;
}

const DownloadContext = createContext<DownloadContextType | undefined>(undefined);

export const useDownloads = () => {
  const context = useContext(DownloadContext);
  if (!context) {
    throw new Error('useDownloads must be used within DownloadProvider');
  }
  return context;
};

export const DownloadProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const [activeSockets, setActiveSockets] = useState<Map<string, DownloadWebSocket>>(new Map());

  const downloadToDevice = useCallback(async (fileName: string): Promise<string | undefined> => {
    try {
      const safeName = fileName.replace(/[\\/:*?"<>|]/g, '_');
      const dest = `${FileSystem.documentDirectory ?? ''}${safeName}`;
      const baseUrl = await getApiBaseUrl();
      const url = `${baseUrl}/api/file?name=${encodeURIComponent(fileName)}`;

      const res = await FileSystem.downloadAsync(url, dest);
      // Sauvegarde dans la galerie (avec permissions)
      try {
        const perm = await MediaLibrary.requestPermissionsAsync();
        if (perm.granted) {
          const asset = await MediaLibrary.createAssetAsync(res.uri);
          const info = await MediaLibrary.getAssetInfoAsync(asset);
          return info.localUri ?? asset.uri;
        }
      } catch {
        // Fallback si permissions refusées (Expo Go)
      }
      return res.uri;
    } catch (e) {
      console.log('Erreur downloadToDevice:', e);
      return undefined;
    }
  }, []);

  const addDownload = useCallback(async (
    url: string,
    videoInfo: { title: string; thumbnail: string; uploader: string },
    request: DownloadRequest
  ) => {
    const id = Math.random().toString(36).substring(7);
    
    const newDownload: DownloadItem = {
      id,
      url,
      title: videoInfo.title,
      thumbnail: videoInfo.thumbnail,
      uploader: videoInfo.uploader,
      format: request.format,
      quality: request.quality,
      status: 'pending',
      progress: 0,
      createdAt: new Date(),
    };

    setDownloads(prev => [newDownload, ...prev]);

    const ws = new DownloadWebSocket((progress: DownloadProgress) => {
      setDownloads(prev => {
        const download = prev.find(d => d.id === id);
        if (!download) return prev;

        const updatedDownload = { ...download };

        if (progress.type === 'progress' && progress.percent !== undefined) {
          updatedDownload.status = 'downloading';
          updatedDownload.progress = progress.percent;
        } else if (progress.type === 'finished') {
          updatedDownload.status = 'completed';
          updatedDownload.progress = 100;
          updatedDownload.completedAt = new Date();
          if (progress.fileName) {
            // Rempli temporairement: on va ensuite télécharger sur le téléphone
            getApiBaseUrl().then(baseUrl => {
              updatedDownload.localPath = `${baseUrl}/api/file?name=${encodeURIComponent(progress.fileName!)}`;
            });

            // Télécharger en arrière-plan sur le téléphone (offline)
            (async () => {
              const localUri = await downloadToDevice(progress.fileName as string);
              if (localUri) {
                setDownloads(current =>
                  current.map(item =>
                    item.id === id
                      ? { ...item, localPath: localUri }
                      : item
                  )
                );
              }
            })();
          }
        } else if (progress.type === 'error') {
          updatedDownload.status = 'error';
          updatedDownload.errorMessage = progress.message;
        }

        return prev.map(d => d.id === id ? updatedDownload : d);
      });
    });

    setActiveSockets(prev => new Map(prev).set(id, ws));

    try {
      await ws.connect(request);

      // Si le backend répond très vite (fichier déjà présent), yt-dlp peut ne pas envoyer de progress.
      // On passe quand même en "downloading" pour indiquer un état actif.
      setDownloads(prev =>
        prev.map(d =>
          d.id === id && (d.status === 'pending' || d.status === 'error')
            ? { ...d, status: 'downloading', progress: 0, errorMessage: undefined }
            : d
        )
      );
    } catch (error) {
      setDownloads(prev =>
        prev.map(d =>
          d.id === id
            ? { ...d, status: 'error', errorMessage: 'Connection failed' }
            : d
        )
      );
    }
  }, []);

  const cancelDownload = useCallback((id: string) => {
    const ws = activeSockets.get(id);
    if (ws) {
      ws.disconnect();
      setActiveSockets(prev => {
        const newMap = new Map(prev);
        newMap.delete(id);
        return newMap;
      });
    }

    setDownloads(prev =>
      prev.map(d =>
        d.id === id ? { ...d, status: 'error', errorMessage: 'Cancelled by user' } : d
      )
    );
  }, [activeSockets]);

  const clearCompleted = useCallback(() => {
    setDownloads(prev => prev.filter(d => d.status !== 'completed'));
  }, []);

  const retryDownload = useCallback((id: string) => {
    const download = downloads.find(d => d.id === id);
    if (!download) return;

    const request: DownloadRequest = {
      url: download.url,
      format: download.format,
      quality: download.quality,
    };

    setDownloads(prev =>
      prev.map(d =>
        d.id === id
          ? { ...d, status: 'pending', progress: 0, errorMessage: undefined }
          : d
      )
    );

    const ws = new DownloadWebSocket((progress: DownloadProgress) => {
      setDownloads(prev => {
        const d = prev.find(item => item.id === id);
        if (!d) return prev;

        const updated = { ...d };

        if (progress.type === 'progress' && progress.percent !== undefined) {
          updated.status = 'downloading';
          updated.progress = progress.percent;
        } else if (progress.type === 'finished') {
          updated.status = 'completed';
          updated.progress = 100;
          updated.completedAt = new Date();
        } else if (progress.type === 'error') {
          updated.status = 'error';
          updated.errorMessage = progress.message;
        }

        return prev.map(item => item.id === id ? updated : item);
      });
    });

    setActiveSockets(prev => new Map(prev).set(id, ws));

    ws.connect(request).catch(() => {
      setDownloads(prev =>
        prev.map(d =>
          d.id === id
            ? { ...d, status: 'error', errorMessage: 'Connection failed' }
            : d
        )
      );
    });
  }, [downloads]);

  // Charger les téléchargements depuis AsyncStorage au démarrage
  useEffect(() => {
    const loadDownloads = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          // Convertir les dates string en objets Date
          const downloadsWithDates = parsed.map((d: DownloadItem) => {
            const fixedStatus =
              d.status === 'pending' || d.status === 'downloading'
                ? 'error'
                : d.status;

            return {
              ...d,
              status: fixedStatus,
              errorMessage:
                fixedStatus === 'error' && (d.status === 'pending' || d.status === 'downloading')
                  ? 'Téléchargement interrompu (redémarrage de l’app)'
                  : d.errorMessage,
              createdAt: new Date(d.createdAt),
              completedAt: d.completedAt ? new Date(d.completedAt) : undefined,
            };
          });
          setDownloads(downloadsWithDates);
        }
      } catch (e) {
        console.error('Erreur chargement downloads:', e);
      }
    };
    loadDownloads();
  }, []);

  // Sauvegarder les téléchargements quand ils changent
  useEffect(() => {
    const saveDownloads = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(downloads));
      } catch (e) {
        console.error('Erreur sauvegarde downloads:', e);
      }
    };
    saveDownloads();
  }, [downloads]);

  const activeDownloads = downloads.filter(d => d.status === 'downloading' || d.status === 'pending');

  return (
    <DownloadContext.Provider
      value={{
        downloads,
        activeDownloads,
        addDownload,
        cancelDownload,
        clearCompleted,
        retryDownload,
      }}
    >
      {children}
    </DownloadContext.Provider>
  );
};
