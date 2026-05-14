import { Tabs } from 'expo-router';

export default function ScouterLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#2E7D32', headerShown: true }}>
      <Tabs.Screen name="dashboard" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="actividades" options={{ title: 'Actividades' }} />
      <Tabs.Screen name="material" options={{ title: 'Material' }} />
      <Tabs.Screen name="economia" options={{ title: 'Economía' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
