import { useEffect } from 'react';
import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useAuth } from '@/data/auth-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

//petite fonction pour éviter de répéter le même code pour chaque onglet
const icon = (name: IconName) => ({ color, size }: { color: unknown; size: number }) => (
  <MaterialCommunityIcons name={name} color={color as string} size={size} />
);

export default function ClientTabs() {
  const { pendingOnboarding, finishOnboarding } = useAuth();

  //right after sign up: open "Who needs care?" once, on top of the tabs
  useEffect(() => {
    if (!pendingOnboarding) return;
    finishOnboarding();
    router.push('/who-needs-care');
  }, [pendingOnboarding, finishOnboarding]);

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#755A00' }}>
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: icon('magnify') }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarIcon: icon('calendar-blank-outline') }} />
      <Tabs.Screen name="chats" options={{ title: 'Chats', tabBarIcon: icon('message-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('account-outline') }} />
    </Tabs>
  );
}