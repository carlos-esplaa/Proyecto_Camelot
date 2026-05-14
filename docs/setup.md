# Guía de setup completo

## 1. Firebase

### Crear proyecto

1. https://console.firebase.google.com → crear proyecto `camelot-scout`
2. Activar:
   - **Authentication** → método Google
   - **Firestore Database** (modo producción, región `europe-west1`)
   - **Storage**
   - **Functions** (requiere plan Blaze; free tier no se cobra)

### Obtener credenciales

Project Settings → General → Tus apps → "Web app" → registra una app → copia el config a `app/.env`.

## 2. Google Cloud (mismo proyecto que Firebase)

### Habilitar APIs

En https://console.cloud.google.com (mismo proyecto):

- Google Drive API
- Cloud Vision API

### OAuth Client IDs

APIs & Services → Credentials → Create Credentials → OAuth client ID:

- **Web client** (para el flujo en Expo Web)
- **iOS client** (bundle ID `com.camelot.scout`)
- **Android client** (package `com.camelot.scout`)

Copiar IDs a `app/.env`.

### Service Account (para Cloud Functions)

IAM & Admin → Service Accounts → Create:
- Nombre: `camelot-drive-bot`
- Rol: ninguno aquí (se asignará en Drive)

Después: Keys → Add key → JSON → descargar.

En la Unidad Compartida de Drive del grupo, **añadir el email de la service account** como **Administrador de contenido** (`...iam.gserviceaccount.com`).

## 3. Firebase Secrets (para Functions)

```bash
cd functions
firebase functions:secrets:set DRIVE_SA_KEY < ../path/to/service-account.json
firebase functions:secrets:set DRIVE_ROOT_FOLDER_ID
# (pegar el ID de la Unidad Compartida — sale en la URL de Drive)
```

## 4. Arrancar en local

### App

```bash
cd app
npm install
npm start
```

### Functions

```bash
cd functions
npm install
npm run serve    # emulador local
# o:
npm run deploy   # desplegar a producción
```

## 5. Crear primer scouter (manualmente)

Tras tu primer login, Firestore creará tu usuario con `rol: 'padre'` e `inactivo`.

En Firebase Console → Firestore → colección `users` → tu doc:

- `rol` → `scouter`
- `activo` → `true`

Reinicia la app y entrarás como scouter.

## 6. Estructura de Drive

La app espera (y crea automáticamente) esta estructura dentro de tu Unidad Compartida:

```
[GRUPO SCOUT]/
├── ACTIVIDADES/{año}/{slug-actividad}/{Fotos,Finanzas,Documentos}/
├── FINANZAS/Facturas/{año}/
├── HISTORICO/{año}/...   ← actividades cerradas
└── APP-CAMELOT/          ← logs y configuración interna
```

Las carpetas existentes (HISTORICO, archivos, consejos, etc.) no se tocan.
