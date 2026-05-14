import { View, Text, Pressable, StyleSheet } from 'react-native';
import { signOut } from '@/services/auth';
import { useAuthStore } from '@/store/authStore';

export default function Ajustes() {
  const profile = useAuthStore((s) => s.profile);
  return (
    <View style={styles.c}>
      <Text style={styles.t}>⚙️ Ajustes</Text>
      <Text style={styles.email}>{profile?.email}</Text>
      <Text style={styles.role}>Rol: {profile?.rol}</Text>
      <Pressable style={styles.btn} onPress={() => signOut()}>
        <Text style={styles.btnText}>Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  t: { fontSize: 22, fontWeight: '700' },
  email: { color: '#444', marginTop: 16 },
  role: { color: '#666', marginTop: 4 },
  btn: {
    marginTop: 32,
    padding: 12,
    backgroundColor: '#D32F2F',
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: 'white', fontWeight: '600' },
});
