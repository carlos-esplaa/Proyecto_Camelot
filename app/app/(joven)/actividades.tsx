import { View, Text, StyleSheet } from 'react-native';

export default function JovenActividades() {
  return (
    <View style={styles.c}>
      <Text style={styles.t}>Mis actividades</Text>
      <Text style={styles.h}>Confirma tu asistencia a las próximas actividades.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1, padding: 24 },
  t: { fontSize: 22, fontWeight: '700' },
  h: { color: '#666', marginTop: 8 },
});
