import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { theme } from '@/theme';
import { BookingsProvider } from '@/data/bookings-context';
import { ChatsProvider } from '@/data/chats-context';

export default function RootLayout() {
  return (
    <PaperProvider theme={theme}>
      <BookingsProvider>
        <ChatsProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </ChatsProvider>
      </BookingsProvider>
    </PaperProvider>
  );
}