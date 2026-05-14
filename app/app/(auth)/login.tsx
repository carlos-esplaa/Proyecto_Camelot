import { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Image, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { signInWithGoogleIdToken } from '@/services/auth';
import { setDriveAccessToken } from '@/services/drive';

WebBrowser.maybeCompleteAuthSession();

const DRIVE_SCOPES = [
  'openid',
  'profile',
  'email',
  'https://www.googleapis.com/auth/drive.file',
];

export default function LoginScreen() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    scopes: DRIVE_SCOPES,
  });

  useEffect(() => {
    (async () => {
      if (response?.type === 'success') {
        const { id_token, access_token } = response.params;
        if (access_token) setDriveAccessToken(access_token);
        try {
          await signInWithGoogleIdToken(id_token);
        } catch (e) {
          Alert.alert('Error de acceso', String(e));
        }
      }
    })();
  }, [response]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🏕️</Text>
      <Text style={styles.title}>Camelot</Text>
      <Text style={styles.subtitle}>Gestión de tu grupo scout</Text>

      <Pressable
        disabled={!request}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        onPress={() => promptAsync()}
      >
        <Text style={styles.buttonText}>Iniciar sesión con Google</Text>
      </Pressable>

      <Text style={styles.help}>
        Usa la cuenta de Google asociada al grupo. Un scouter validará tu acceso.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F5F5F5',
  },
  logo: { fontSize: 72, marginBottom: 12 },
  title: { fontSize: 32, fontWeight: '700', color: '#2E7D32' },
  subtitle: { fontSize: 16, color: '#555', marginTop: 4, marginBottom: 48 },
  button: {
    backgroundColor: '#2E7D32',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  help: {
    marginTop: 24,
    fontSize: 13,
    color: '#777',
    textAlign: 'center',
    maxWidth: 320,
  },
});
