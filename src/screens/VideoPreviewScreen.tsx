import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { RouteProp } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { RootStackParamList } from '../types';

type VideoPreviewScreenRouteProp = RouteProp<RootStackParamList, 'VideoPreview'>;

interface VideoPreviewScreenProps {
  route: VideoPreviewScreenRouteProp;
}

export const VideoPreviewScreen: React.FC<VideoPreviewScreenProps> = ({ route }) => {
  const { colors, gradients } = useTheme();
  const { videoInfo } = route.params;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    thumbnailContainer: {
      width: '100%',
      height: 220,
      position: 'relative',
    },
    thumbnail: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    gradientOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 100,
    },
    content: {
      flex: 1,
      padding: 20,
    },
    title: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
      lineHeight: 28,
    },
    metaContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 20,
    },
    metaText: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    divider: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.textMuted,
    },
    infoCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 20,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    infoRowLast: {
      borderBottomWidth: 0,
    },
    infoLabel: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    infoValue: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
    },
    actionButton: {
      height: 56,
      borderRadius: 16,
      overflow: 'hidden',
      marginTop: 'auto',
    },
    actionButtonGradient: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 10,
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{ flex: 1 }}>
        <View style={styles.thumbnailContainer}>
          <Image source={{ uri: videoInfo.thumbnail }} style={styles.thumbnail} />
          <LinearGradient
            colors={['transparent', colors.background]}
            style={styles.gradientOverlay}
          />
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{videoInfo.title}</Text>

          <View style={styles.metaContainer}>
            <Text style={styles.metaText}>{videoInfo.uploader}</Text>
            <View style={styles.divider} />
            <Text style={styles.metaText}>YouTube</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Plateforme</Text>
              <Text style={styles.infoValue}>YouTube</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Chaîne</Text>
              <Text style={styles.infoValue}>{videoInfo.uploader}</Text>
            </View>
            <View style={[styles.infoRow, styles.infoRowLast]}>
              <Text style={styles.infoLabel}>Statut</Text>
              <Text style={[styles.infoValue, { color: colors.success }]}>
                Disponible
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.actionButton} activeOpacity={0.9}>
            <LinearGradient
              colors={gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.actionButtonGradient}
            >
              <Ionicons name="download" size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Télécharger cette vidéo</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
