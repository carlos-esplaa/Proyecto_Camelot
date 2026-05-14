import { Tabs } from 'expo-router';

export default function PadreLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#2E7D32' }}>
      <Tabs.Screen name="inicio" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="actividades" options={{ title: 'Actividades' }} />
      <Tabs.Screen name="fotos" options={{ title: 'Fotos' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Cuenta' }} />
    </Tabs>
  );
}
