import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@backend_ip';

export const getApiBaseUrl = async (): Promise<string> => {
  try {
    const savedIp = await AsyncStorage.getItem(STORAGE_KEY);
    if (savedIp) {
      return `http://${savedIp}`;
    }
  } catch (e) {
    console.error('Erreur chargement IP:', e);
  }
  // Fallback IP par défaut
  return 'http://172.20.10.11:8000';
};

export const getWsBaseUrl = async (): Promise<string> => {
  try {
    const savedIp = await AsyncStorage.getItem(STORAGE_KEY);
    if (savedIp) {
      return `ws://${savedIp}`;
    }
  } catch (e) {
    console.error('Erreur chargement IP WS:', e);
  }
  return 'ws://172.20.10.11:8000';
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
