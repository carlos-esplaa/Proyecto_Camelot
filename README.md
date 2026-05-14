# 🏕️ Camelot

App de gestión integral para grupo scout. Integración con Google Drive existente.

## Estructura

```
camelot/
├── app/         → Aplicación Expo (iOS + Android + Web)
├── functions/   → Firebase Cloud Functions (backend)
└── docs/        → Documentación del proyecto
```

## Stack

- **Frontend:** Expo (React Native) + TypeScript + Expo Router
- **Backend:** Firebase (Auth + Firestore + Storage + Functions)
- **Integración:** Google Drive API v3 + Google Cloud Vision (OCR)
- **State:** Zustand
- **Notificaciones:** Expo Notifications

## Setup inicial

### 1. Pre-requisitos

- Node.js 20+ ([descargar](https://nodejs.org))
- Cuenta de Google (la del grupo scout)
- Firebase CLI: `npm install -g firebase-tools`
- Expo CLI: `npm install -g expo`

### 2. Crear proyecto Firebase

1. Ve a https://console.firebase.google.com
2. Crear proyecto → "camelot-scout"
3. Habilitar **Authentication** → Google provider
4. Habilitar **Firestore Database** (modo producción)
5. Habilitar **Storage**
6. Habilitar **Functions** (requiere plan Blaze — pero el free tier sigue siendo gratis hasta los límites)

### 3. Habilitar APIs de Google

En https://console.cloud.google.com (mismo proyecto):

- Google Drive API
- Google Cloud Vision API

### 4. Configurar app

```bash
cd app
npm install
cp .env.example .env
# Rellenar .env con tus claves de Firebase
npx expo start
```

### 5. Configurar functions

```bash
cd functions
npm install
firebase login
firebase use --add  # selecciona tu proyecto
firebase deploy --only functions
```

## Roles de usuario

- **Scouter:** acceso total (gestión, finanzas, material)
- **Padre:** ver fotos, actividades, confirmar asistencia de hijos
- **Joven (escultas/rover):** ver actividades, confirmar su asistencia

## Fases de desarrollo

Ver [docs/roadmap.md](docs/roadmap.md).
