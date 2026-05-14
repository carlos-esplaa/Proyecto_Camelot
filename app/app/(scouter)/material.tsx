import { View, Text, StyleSheet } from 'react-native';

export default function Material() {
  return (
    <View style={styles.c}>
      <Text style={styles.t}>📦 Material</Text>
      <Text style={styles.h}>Inventario y préstamos. (Pendiente Fase 3)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  t: { fontSize: 22, fontWeight: '700' },
  h: { color: '#666', marginTop: 8 },
});
