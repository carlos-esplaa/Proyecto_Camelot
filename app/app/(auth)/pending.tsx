import { View, Text, Pressable, StyleSheet } from 'react-native';
import { signOut } from '@/services/auth';

export default function PendingScreen() {
  return (
    <View style={styles.c}>
      <Text style={styles.emoji}>⏳</Text>
      <Text style={styles.title}>Acceso pendiente</Text>
      <Text style={styles.body}>
        Tu cuenta está esperando aprobación de un scouter. Recibirás acceso en cuanto te validen.
      </Text>
      <Pressable style={styles.btn} onPress={() => signOut()}>
        <Text style={styles.btnText}>Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emoji: { fontSize: 64 },
  title: { fontSize: 24, fontWeight: '700', marginTop: 16 },
  body: { fontSize: 15, color: '#555', textAlign: 'center', marginTop: 12, maxWidth: 320 },
  btn: { marginTop: 32, padding: 12 },
  btnText: { color: '#2E7D32', fontWeight: '600' },
});
