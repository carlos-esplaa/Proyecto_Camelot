import { useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { watchAuth, loadUserProfile } from '@/services/auth';
import { useAuthStore } from '@/store/authStore';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { firebaseUser, profile, loading, setFirebaseUser, setProfile, setLoading } =
    useAuthStore();

  useEffect(() => {
    const unsub = watchAuth(async (u) => {
      setFirebaseUser(u);
      if (u) {
        const p = await loadUserProfile(u.uid);
        setProfile(p);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [setFirebaseUser, setProfile, setLoading]);

  useEffect(() => {
    if (loading) return;
    const inAuthGroup = segments[0] === '(auth)';

    if (!firebaseUser && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (firebaseUser && profile && inAuthGroup) {
      const home = roleHome(profile.rol);
      router.replace(home);
    }
  }, [firebaseUser, profile, loading, segments, router]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return <Slot />;
}

function roleHome(rol: string) {
  switch (rol) {
    case 'scouter':
      return '/(scouter)/dashboard' as const;
    case 'padre':
      return '/(padre)/inicio' as const;
    case 'joven':
      return '/(joven)/inicio' as const;
    default:
      return '/(auth)/pending' as const;
  }
}
