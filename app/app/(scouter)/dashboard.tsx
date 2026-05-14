import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuthStore } from '@/store/authStore';

export default function ScouterDashboard() {
  const profile = useAuthStore((s) => s.profile);
  return (
    <ScrollView contentContainerStyle={styles.c}>
      <Text style={styles.hi}>Hola, {profile?.nombre} 👋</Text>
      <Text style={styles.sub}>Panel de scouter</Text>

      <View style={styles.grid}>
        <Card emoji="📅" title="Próximas actividades" value="—" />
        <Card emoji="👥" title="Pendientes de confirmar" value="—" />
        <Card emoji="💰" title="Gastos del mes" value="—" />
        <Card emoji="📦" title="Material prestado" value="—" />
      </View>
    </ScrollView>
  );
}

function Card({ emoji, title, value }: { emoji: string; title: string; value: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardEmoji}>{emoji}</Text>
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { padding: 16 },
  hi: { fontSize: 24, fontWeight: '700' },
  sub: { color: '#666', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%',
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardEmoji: { fontSize: 28 },
  cardValue: { fontSize: 20, fontWeight: '700', marginTop: 4 },
  cardTitle: { fontSize: 13, color: '#666' },
});
