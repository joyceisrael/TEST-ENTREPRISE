import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import { useDownloads } from '../context/DownloadContext';

export const DownloadsScreen: React.FC = () => {
  const { colors, gradients } = useTheme();
  const { downloads, cancelDownload, retryDownload } = useDownloads();

  const activeDownloads = downloads.filter(
    (d) => d.status === 'downloading' || d.status === 'pending'
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.text,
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
    downloadCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    downloadHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    downloadInfo: {
      flex: 1,
      marginRight: 12,
    },
    downloadTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 4,
    },
    downloadMeta: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
    },
    statusText: {
      fontSize: 11,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    progressContainer: {
      marginTop: 8,
    },
    progressBarBackground: {
      height: 6,
      backgroundColor: colors.surfaceLight,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      borderRadius: 3,
    },
    progressText: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 6,
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 12,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      gap: 6,
    },
    actionButtonText: {
      fontSize: 13,
      fontWeight: '600',
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'downloading':
        return colors.info;
      case 'pending':
        return colors.warning;
      case 'completed':
        return colors.success;
      case 'error':
        return colors.error;
      default:
        return colors.textMuted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'downloading':
        return 'Téléchargement...';
      case 'pending':
        return 'En attente';
      case 'completed':
        return 'Terminé';
      case 'error':
        return 'Erreur';
      default:
        return status;
    }
  };

  const renderDownloadItem = (download: typeof downloads[0]) => {
    const statusColor = getStatusColor(download.status);

    return (
      <View key={download.id} style={styles.downloadCard}>
        <View style={styles.downloadHeader}>
          <View style={styles.downloadInfo}>
            <Text style={styles.downloadTitle} numberOfLines={2}>
              {download.title}
            </Text>
            <Text style={styles.downloadMeta}>
              {download.format} • {download.quality}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}20` },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {getStatusLabel(download.status)}
            </Text>
          </View>
        </View>

        {(download.status === 'downloading' || download.status === 'pending') && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBarBackground}>
              <LinearGradient
                colors={gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.progressBarFill,
                  { width: `${download.progress}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {download.progress.toFixed(1)}%
            </Text>
          </View>
        )}

        {download.status === 'error' && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: `${colors.primary}20` },
              ]}
              onPress={() => retryDownload(download.id)}
            >
              <Ionicons name="refresh" size={16} color={colors.primary} />
              <Text
                style={[
                  styles.actionButtonText,
                  { color: colors.primary },
                ]}
              >
                Réessayer
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: `${colors.error}20` },
              ]}
              onPress={() => cancelDownload(download.id)}
            >
              <Ionicons name="close" size={16} color={colors.error} />
              <Text
                style={[
                  styles.actionButtonText,
                  { color: colors.error },
                ]}
              >
                Annuler
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {(download.status === 'downloading' || download.status === 'pending') && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: `${colors.error}20` },
              ]}
              onPress={() => cancelDownload(download.id)}
            >
              <Ionicons name="stop-circle" size={16} color={colors.error} />
              <Text
                style={[
                  styles.actionButtonText,
                  { color: colors.error },
                ]}
              >
                Arrêter
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Téléchargements</Text>
      </View>

      <ScrollView style={styles.content}>
        {activeDownloads.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="download-outline" size={40} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Aucun téléchargement actif</Text>
            <Text style={styles.emptySubtitle}>
              Retournez à l'accueil pour démarrer un téléchargement
            </Text>
          </View>
        ) : (
          activeDownloads.map(renderDownloadItem)
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
