import { View, Text, StyleSheet } from 'react-native';

export default function PadreActividades() {
  return (
    <View style={styles.c}>
      <Text style={styles.t}>📅 Actividades</Text>
      <Text style={styles.h}>Aquí verás las actividades de tus hijos y podrás confirmar asistencia.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  t: { fontSize: 22, fontWeight: '700' },
  h: { color: '#666', marginTop: 8 },
});
