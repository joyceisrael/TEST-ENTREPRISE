# YouTube Downloader Mobile

Application mobile premium React Native pour télécharger des vidéos YouTube.

## Architecture

L'application se connecte au backend FastAPI (`/api`) via :
- **HTTP API** : Récupération des métadonnées vidéo
- **WebSocket** : Téléchargement avec progression en temps réel

## Fonctionnalités

- ✅ Interface moderne et premium (dark theme)
- ✅ Recherche de vidéos par URL
- ✅ Prévisualisation des vidéos (titre, miniature, chaîne)
- ✅ Choix du format (MP4, MP3, WebM)
- ✅ Choix de la qualité (1080p, 720p, 480p, 360p, Audio)
- ✅ Téléchargement avec barre de progression en temps réel
- ✅ Historique des téléchargements
- ✅ Gestion des erreurs et retry

## Prérequis

- Node.js 18+
- Backend FastAPI en cours d'exécution (`cd api && python main.py`)

## Installation

```bash
cd mobile
npm install
```

## Démarrage

1. **Démarrer le backend** (dans un autre terminal) :
```bash
cd api
python main.py
```

2. **Démarrer l'app mobile** :
```bash
cd mobile
npx expo start
```

3. **Sur mobile** :
   - Scanner le QR code avec l'app Expo Go (iOS/Android)
   - Ou appuyez sur `a` pour Android ou `i` pour iOS (émulateur)

## Structure du projet

```
mobile/
├── App.tsx                 # Point d'entrée
├── src/
│   ├── api/               # Client API & WebSocket
│   │   ├── client.ts      # Axios client
│   │   └── videoApi.ts    # API vidéo
│   ├── components/        # Composants réutilisables
│   ├── context/           # Contextes React
│   │   └── DownloadContext.tsx  # Gestion des téléchargements
│   ├── navigation/        # Configuration navigation
│   │   └── AppNavigator.tsx
│   ├── screens/           # Écrans
│   │   ├── HomeScreen.tsx
│   │   ├── DownloadsScreen.tsx
│   │   ├── LibraryScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── VideoPreviewScreen.tsx
│   ├── theme/             # Thème et couleurs
│   │   ├── colors.ts
│   │   └── ThemeContext.tsx
│   └── types/             # Types TypeScript
│       └── index.ts
└── assets/                # Images et ressources
```

## Connexion Backend

L'application se connecte au backend via les variables configurées dans `src/types/index.ts` :

```typescript
export const API_BASE_URL = 'http://localhost:8000';
export const WS_BASE_URL = 'ws://localhost:8000';
```

**Important** : Pour tester sur un vrai appareil, remplacez `localhost` par l'IP de votre machine.

## Technologies utilisées

- **React Native** (Expo SDK 52)
- **TypeScript**
- **React Navigation** (Bottom Tabs + Native Stack)
- **Axios** (HTTP client)
- **WebSocket** (temps réel)
- **Expo Linear Gradient** (UI premium)

## Personnalisation

### Couleurs
Modifiez `src/theme/colors.ts` pour changer le thème.

### API URL
Modifiez `src/types/index.ts` pour changer l'URL du backend.

## Licence

Projet éducatif uniquement. Respectez les droits d'auteur.
