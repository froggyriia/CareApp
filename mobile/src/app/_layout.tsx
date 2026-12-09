import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';
import { theme } from '@/theme';
import { BookingsProvider } from '@/data/bookings-context';

export default function RootLayout() {
  return (
    <PaperProvider theme={theme}>
      <BookingsProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </BookingsProvider>
    </PaperProvider>
  );
}