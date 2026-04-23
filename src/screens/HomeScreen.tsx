import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { useTheme } from '../theme/ThemeContext';
import { videoApi } from '../api/videoApi';
import { VideoInfo, SUPPORTED_FORMATS, SUPPORTED_QUALITIES, DownloadRequest } from '../types';
import { useDownloads } from '../context/DownloadContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { colors, gradients } = useTheme();
  const { addDownload } = useDownloads();
  
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<'MP4' | 'MP3' | 'WEBM'>('MP4');
  const [selectedQuality, setSelectedQuality] = useState<string>('1080p (HD)');
  const [showOptions, setShowOptions] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!url.trim()) {
      Toast.show({
        type: 'error',
        text1: 'URL requise',
        text2: 'Veuillez entrer une URL YouTube',
      });
      return;
    }

    setLoading(true);
    setVideoInfo(null);
    setShowOptions(false);

    try {
      const info = await videoApi.getVideoInfo(url);
      setVideoInfo(info);
      setShowOptions(true);
      Toast.show({
        type: 'success',
        text1: 'Vidéo trouvée',
        text2: info.title,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Erreur',
        text2: 'Impossible de récupérer les informations de la vidéo',
      });
    } finally {
      setLoading(false);
    }
  }, [url]);

  const handleDownload = useCallback(async () => {
    if (!videoInfo) return;

    const request: DownloadRequest = {
      url,
      format: selectedFormat,
      quality: selectedQuality,
    };

    await addDownload(url, videoInfo, request);
    
    Toast.show({
      type: 'success',
      text1: 'Téléchargement démarré',
      text2: videoInfo.title,
    });

    setUrl('');
    setVideoInfo(null);
    setShowOptions(false);
  }, [url, videoInfo, selectedFormat, selectedQuality, addDownload]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 30,
    },
    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    searchContainer: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      height: 50,
      color: colors.text,
      fontSize: 16,
      marginLeft: 12,
    },
    searchButton: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      flex: 1,
    },
    videoCard: {
      marginHorizontal: 20,
      backgroundColor: colors.card,
      borderRadius: 20,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
    },
    thumbnail: {
      width: '100%',
      height: 200,
      resizeMode: 'cover',
    },
    videoInfo: {
      padding: 16,
    },
    videoTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
    },
    videoMeta: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    optionsSection: {
      marginTop: 20,
      paddingHorizontal: 20,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    formatContainer: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 20,
    },
    formatButton: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    formatButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    formatText: {
      color: colors.text,
      fontWeight: '600',
    },
    formatTextActive: {
      color: '#FFFFFF',
    },
    qualityContainer: {
      gap: 8,
    },
    qualityButton: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    qualityButtonActive: {
      borderColor: colors.primary,
      backgroundColor: colors.surfaceLight,
    },
    qualityText: {
      color: colors.text,
      fontWeight: '500',
    },
    qualityTextActive: {
      color: colors.primary,
    },
    downloadButton: {
      marginHorizontal: 20,
      marginTop: 30,
      marginBottom: 40,
      height: 56,
      borderRadius: 16,
      overflow: 'hidden',
    },
    downloadButtonGradient: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 10,
    },
    downloadButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    emptyIcon: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });

  const getAvailableQualities = () => {
    if (selectedFormat === 'MP3') {
      return ['Audio MP3'];
    }
    return SUPPORTED_QUALITIES;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>YouTube Downloader</Text>
            <Text style={styles.subtitle}>Téléchargez vos vidéos préférées</Text>
          </View>

          <View style={styles.searchContainer}>
            <View style={styles.searchBox}>
              <Ionicons name="link" size={22} color={colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Coller l'URL YouTube..."
                placeholderTextColor={colors.textMuted}
                value={url}
                onChangeText={setUrl}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                onPress={handleSearch}
                disabled={loading}
              >
                <LinearGradient
                  colors={gradients.primary}
                  style={styles.searchButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Ionicons name="search" size={22} color="#FFFFFF" />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>

          {showOptions && videoInfo && (
            <>
              <View style={styles.videoCard}>
                <Image
                  source={{ uri: videoInfo.thumbnail }}
                  style={styles.thumbnail}
                />
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle} numberOfLines={2}>
                    {videoInfo.title}
                  </Text>
                  <Text style={styles.videoMeta}>
                    {videoInfo.uploader}
                  </Text>
                </View>
              </View>

              <View style={styles.optionsSection}>
                <Text style={styles.sectionTitle}>Format</Text>
                <View style={styles.formatContainer}>
                  {SUPPORTED_FORMATS.map((format) => (
                    <TouchableOpacity
                      key={format}
                      style={[
                        styles.formatButton,
                        selectedFormat === format && styles.formatButtonActive,
                      ]}
                      onPress={() => {
                        setSelectedFormat(format);
                        if (format === 'MP3') {
                          setSelectedQuality('Audio MP3');
                        } else {
                          setSelectedQuality('1080p (HD)');
                        }
                      }}
                    >
                      <Text
                        style={[
                          styles.formatText,
                          selectedFormat === format && styles.formatTextActive,
                        ]}
                      >
                        {format}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.sectionTitle}>Qualité</Text>
                <View style={styles.qualityContainer}>
                  {getAvailableQualities().map((quality) => (
                    <TouchableOpacity
                      key={quality}
                      style={[
                        styles.qualityButton,
                        selectedQuality === quality && styles.qualityButtonActive,
                      ]}
                      onPress={() => setSelectedQuality(quality)}
                    >
                      <Text
                        style={[
                          styles.qualityText,
                          selectedQuality === quality && styles.qualityTextActive,
                        ]}
                      >
                        {quality}
                      </Text>
                      {selectedQuality === quality && (
                        <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={styles.downloadButton}
                onPress={handleDownload}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={gradients.primary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.downloadButtonGradient}
                >
                  <Ionicons name="download" size={24} color="#FFFFFF" />
                  <Text style={styles.downloadButtonText}>
                    Télécharger
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          )}

          {!showOptions && !loading && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="videocam" size={50} color={colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>Aucune vidéo</Text>
              <Text style={styles.emptySubtitle}>
                Entrez une URL YouTube pour commencer le téléchargement
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
