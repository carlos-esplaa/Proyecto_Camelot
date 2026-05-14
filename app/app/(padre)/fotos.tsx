import { View, Text, StyleSheet } from 'react-native';

export default function PadreFotos() {
  return (
    <View style={styles.c}>
      <Text style={styles.t}>📸 Muro privado</Text>
      <Text style={styles.h}>Aquí aparecerán las fotos de las actividades del grupo.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  t: { fontSize: 22, fontWeight: '700' },
  h: { color: '#666', marginTop: 8 },
});
