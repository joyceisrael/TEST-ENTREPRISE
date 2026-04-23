import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@backend_url';

export const SettingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [backendUrl, setBackendUrl] = useState('https://ordinary-earwig-73.loca.lt');

  useEffect(() => {
    loadIpAddress();
  }, []);

  const loadIpAddress = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        setBackendUrl(saved);
      }
    } catch (e) {
      console.error('Erreur chargement IP:', e);
    }
  };

  const saveIpAddress = async (value: string) => {
    setBackendUrl(value);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      console.error('Erreur sauvegarde IP:', e);
    }
  };

  const handleOpenGithub = () => {
    Linking.openURL('https://github.com');
  };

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
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textMuted,
      textTransform: 'uppercase',
      marginBottom: 12,
      marginLeft: 12,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    settingItemLast: {
      borderBottomWidth: 0,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    settingIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    settingText: {
      fontSize: 16,
      color: colors.text,
    },
    settingValue: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    aboutSection: {
      alignItems: 'center',
      marginTop: 40,
      paddingHorizontal: 20,
    },
    appIcon: {
      width: 80,
      height: 80,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    appName: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 4,
    },
    appVersion: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 24,
    },
    disclaimer: {
      fontSize: 12,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 18,
    },
    input: {
      flex: 1,
      fontSize: 14,
      color: colors.text,
      paddingVertical: 8,
      paddingHorizontal: 12,
      backgroundColor: colors.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    ipSection: {
      marginTop: 8,
    },
    ipLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 8,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Paramètres</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configuration Backend</Text>
          <View style={styles.card}>
            <View style={[styles.settingItem, styles.settingItemLast]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ipLabel}>Adresse IP du serveur</Text>
                <TextInput
                  style={styles.input}
                  value={backendUrl}
                  onChangeText={saveIpAddress}
                  placeholder="ex: https://ordinary-earwig-73.loca.lt"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>À propos</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Ionicons name="information-circle" size={18} color={colors.primary} />
                </View>
                <Text style={styles.settingText}>Version</Text>
              </View>
              <Text style={styles.settingValue}>1.0.0</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.settingItem, styles.settingItemLast]}
              onPress={handleOpenGithub}
            >
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Ionicons name="logo-github" size={18} color={colors.text} />
                </View>
                <Text style={styles.settingText}>GitHub</Text>
              </View>
              <Ionicons name="open-outline" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations</Text>
          <View style={styles.card}>
            <View style={[styles.settingItem, styles.settingItemLast]}>
              <Text style={[styles.settingText, { flex: 1, lineHeight: 20 }]}>
                Cette application permet de télécharger des vidéos YouTube à des fins personnelles uniquement. Respectez les droits d'auteur.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.aboutSection}>
          <View style={styles.appIcon}>
            <Ionicons name="logo-youtube" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.appName}>YouTube Downloader</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.disclaimer}>
            © 2024 - Application créée à des fins éducatives
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
