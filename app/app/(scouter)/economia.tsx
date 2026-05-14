import { View, Text, StyleSheet } from 'react-native';

export default function Economia() {
  return (
    <View style={styles.c}>
      <Text style={styles.t}>💰 Economía</Text>
      <Text style={styles.h}>Presupuestos, gastos, escaneo OCR de facturas. (Pendiente Fase 3-4)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  t: { fontSize: 22, fontWeight: '700' },
  h: { color: '#666', marginTop: 8 },
});
