import { View, Text, StyleSheet } from 'react-native';
import { useAuthStore } from '@/store/authStore';

export default function JovenInicio() {
  const profile = useAuthStore((s) => s.profile);
  return (
    <View style={styles.c}>
      <Text style={styles.hi}>¡Hola, {profile?.nombre}! 🏕️</Text>
      <Text style={styles.sub}>Tus próximas actividades aparecerán aquí.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  hi: { fontSize: 24, fontWeight: '700' },
  sub: { color: '#666', marginTop: 8 },
});
