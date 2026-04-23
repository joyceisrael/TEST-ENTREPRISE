import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@backend_url';

// Scanner le réseau local pour trouver le backend
const scanNetwork = async (): Promise<string | null> => {
  const commonIPs = [
    '192.168.1.65:8000',
    '192.168.1.1:8000',
    '192.168.0.1:8000',
    '172.20.10.11:8000',
    '10.0.0.1:8000',
    'localhost:8000',
  ];

  for (const ip of commonIPs) {
    try {
      const response = await axios.get(`http://${ip}/api/info?url=test`, {
        timeout: 1000,
      });
      // Si le backend répond, c'est la bonne IP
      return `http://${ip}`;
    } catch (e) {
      // Continue avec la prochaine IP
    }
  }
  return null;
};

export const getApiBaseUrl = async (): Promise<string> => {
  try {
    const savedUrl = await AsyncStorage.getItem(STORAGE_KEY);
    if (savedUrl) {
      // Vérifier si l'URL sauvegardée fonctionne toujours
      try {
        await axios.get(`${savedUrl}/api/info?url=test`, { timeout: 2000 });
        return savedUrl;
      } catch (e) {
        // URL ne fonctionne plus, scanner le réseau
        console.log('URL sauvegardée inactive, scan du réseau...');
      }
    }

    // Scanner automatiquement le réseau
    const foundIp = await scanNetwork();
    if (foundIp) {
      await AsyncStorage.setItem(STORAGE_KEY, foundIp);
      return foundIp;
    }
  } catch (e) {
    console.error('Erreur chargement URL:', e);
  }
  // Fallback: IP locale par défaut (doit être sur le même Wi-Fi)
  return 'http://192.168.1.70:8000';
};

export const getWsBaseUrl = async (): Promise<string> => {
  const apiUrl = await getApiBaseUrl();
  return apiUrl.replace('http://', 'ws://');
};

export const createApiClient = async () => {
  const baseURL = await getApiBaseUrl();
  return axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

// Client par défaut pour compatibilité (sera remplacé par createApiClient)
const apiClient = axios.create({
  baseURL: 'http://172.20.10.11:8000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;
