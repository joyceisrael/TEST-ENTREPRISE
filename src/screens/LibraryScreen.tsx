import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import * as Sharing from 'expo-sharing';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useDownloads } from '../context/DownloadContext';
import { getApiBaseUrl } from '../api/client';

export const LibraryScreen: React.FC = () => {
  const { colors } = useTheme();
  const { downloads, clearCompleted } = useDownloads();
  const [selectedVideo, setSelectedVideo] = useState<{ url: string; fileName: string } | null>(null);

  const completedDownloads = downloads.filter((d) => d.status === 'completed');

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.text,
    },
    clearButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: colors.surface,
    },
    clearButtonText: {
      fontSize: 13,
      color: colors.error,
      fontWeight: '600',
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    emptyIcon: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    videoCard: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    thumbnail: {
      width: 120,
      height: 80,
      resizeMode: 'cover',
    },
    videoInfo: {
      flex: 1,
      padding: 12,
      justifyContent: 'center',
    },
    videoTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    videoMeta: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    completedBadge: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.success,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContainer: {
      flex: 1,
      backgroundColor: '#000000',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      padding: 16,
    },
    videoPlayer: {
      flex: 1,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bibliothèque</Text>
        {completedDownloads.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={clearCompleted}>
            <Text style={styles.clearButtonText}>Vider</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content}>
        {completedDownloads.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="albums-outline" size={40} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Aucune vidéo</Text>
            <Text style={styles.emptySubtitle}>
              Vos téléchargements terminés apparaîtront ici
            </Text>
          </View>
        ) : (
          completedDownloads.map((download) => (
            <TouchableOpacity
              key={download.id}
              style={styles.videoCard}
              activeOpacity={0.85}
              onPress={async () => {
                // Lire directement depuis le backend
                if (download.fileName) {
                  const baseUrl = await getApiBaseUrl();
                  const videoUrl = `${baseUrl}/api/file?name=${encodeURIComponent(download.fileName)}`;
                  setSelectedVideo({ url: videoUrl, fileName: download.fileName });
                }
              }}
              onLongPress={async () => {
                if (download.localPath && !download.localPath.startsWith('http')) {
                  const canShare = await Sharing.isAvailableAsync();
                  if (canShare) {
                    await Sharing.shareAsync(download.localPath);
                  }
                }
              }}
            >
              <Image
                source={{ uri: download.thumbnail }}
                style={styles.thumbnail}
              />
              <View style={styles.videoInfo}>
                <Text style={styles.videoTitle} numberOfLines={2}>
                  {download.title}
                </Text>
                <Text style={styles.videoMeta}>
                  {download.format} • {download.quality}
                </Text>
              </View>
              <View style={styles.completedBadge}>
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        visible={selectedVideo !== null}
        animationType="slide"
        onRequestClose={() => setSelectedVideo(null)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setSelectedVideo(null)}>
              <Ionicons name="close" size={30} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          {selectedVideo && (
            <Video
              source={{ uri: selectedVideo.url }}
              style={styles.videoPlayer}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              isLooping
            />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
};
