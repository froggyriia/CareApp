import { Tabs } from 'expo-router/js-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ClientTabs() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#755A00' }}>
      <Tabs.Screen name="search" options={{ title: 'Search',
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="magnify" color={color} size={size} /> }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings',
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="calendar-blank-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="chats" options={{ title: 'Chats',
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="message-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile',
        tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-outline" color={color} size={size} /> }} />
    </Tabs>
  );
}