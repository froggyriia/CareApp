import { Tabs } from 'expo-router/js-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function CaregiverTabs() {
  return (
    < Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#755A00' }}>
        <Tabs.Screen name="requests" options={{ title: 'Requests', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="inbox-outline" color={color as string} size={size} /> }} />
        <Tabs.Screen name="schedule" options={{ title: 'Schedule', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="calendar-blank-outline" color={color as string} size={size} /> }} />
        <Tabs.Screen name="caregiver-chats" options={{ title: 'Chats', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="message-outline" color={color as string} size={size} /> }} />
        <Tabs.Screen name="earnings" options={{ title: 'Earnings', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="cash" color={color as string} size={size} /> }} />
        <Tabs.Screen name="caregiver-profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="account-outline" color={color as string} size={size} /> }} />
    </Tabs>
  );
}
