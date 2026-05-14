import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuthStore } from '@/store/authStore';

export default function PadreInicio() {
  const profile = useAuthStore((s) => s.profile);
  return (
    <ScrollView contentContainerStyle={styles.c}>
      <Text style={styles.hi}>Hola, {profile?.nombre} 👋</Text>
      <Text style={styles.sub}>Bienvenido al panel de familias</Text>

      <Section title="📅 Próxima actividad" body="No hay actividades programadas." />
      <Section title="✅ Pendientes de confirmar" body="Sin pendientes." />
      <Section title="📸 Últimas fotos" body="Aún no hay fotos publicadas." />
    </ScrollView>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sTitle}>{title}</Text>
      <Text style={styles.sBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16 },
  hi: { fontSize: 24, fontWeight: '700' },
  sub: { color: '#666', marginBottom: 16 },
  section: { backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 12 },
  sTitle: { fontSize: 16, fontWeight: '600' },
  sBody: { color: '#666', marginTop: 6 },
});
