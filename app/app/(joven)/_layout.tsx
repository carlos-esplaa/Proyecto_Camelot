import { Tabs } from 'expo-router';

export default function JovenLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#2E7D32' }}>
      <Tabs.Screen name="inicio" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="actividades" options={{ title: 'Actividades' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Cuenta' }} />
    </Tabs>
  );
}
