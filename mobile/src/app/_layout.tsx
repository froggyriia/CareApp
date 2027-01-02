import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SplashScreen, Stack } from 'expo-router';
import { Button, PaperProvider, Text } from 'react-native-paper';
import { theme } from '@/theme';
import { AuthProvider, useAuth } from '@/data/auth-context';
import { BookingsProvider } from '@/data/bookings-context';
import { ChatsProvider } from '@/data/chats-context';
import { FamilyProvider } from '@/data/family-context';

//keep the splash screen until Firebase has told us if someone is signed in
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <FamilyProvider>
          <BookingsProvider>
            <ChatsProvider>
              <RootNavigator />
            </ChatsProvider>
          </BookingsProvider>
        </FamilyProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

// The guards decide which screens exist for the current login state.
// Signing in, signing up or signing out only changes the auth state: the stack then
// drops the screens that are no longer allowed and opens the first allowed one,
// so the back button can never go from the app to Welcome (or the other way).
function RootNavigator() {
  const { state } = useAuth();
  const loading = state.status === 'loading';

  useEffect(() => {
    if (!loading) SplashScreen.hide();
  }, [loading]);

  if (loading) return null;
  if (state.status === 'error') return <AuthError message={state.message} />;

  const signedIn = state.status === 'signedIn';
  const isClient = signedIn && state.account.role === 'client';
  const isCaregiver = signedIn && state.account.role === 'caregiver';

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={state.status === 'signedOut'}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>

      {/* older Firebase accounts without users/{uid} */}
      <Stack.Protected guard={state.status === 'needsRole'}>
        <Stack.Screen name="choose-role" />
      </Stack.Protected>

      <Stack.Protected guard={isClient}>
        <Stack.Screen name="(client)" />
        <Stack.Screen name="who-needs-care" />
        <Stack.Screen name="caregiver/[id]" />
        <Stack.Screen name="booking/[id]" />
        <Stack.Screen name="booking/sent" />
        <Stack.Screen name="booking-details/[id]" />
        <Stack.Screen name="chat/[id]" />
        <Stack.Screen name="rate/[id]" />
      </Stack.Protected>

      <Stack.Protected guard={isCaregiver}>
        <Stack.Screen name="(caregiver)" />
        <Stack.Screen name="caregiver-setup/index" />
        <Stack.Screen name="caregiver-setup/cv" />
        <Stack.Screen name="caregiver-setup/prices" />
        <Stack.Screen name="caregiver-setup/add-ons" />
        <Stack.Screen name="caregiver-setup/verification" />
        <Stack.Screen name="availability" />
        <Stack.Screen name="caregiver-chat/[id]" />
        <Stack.Screen name="visit/[id]" />
      </Stack.Protected>

      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="privacy" />
        <Stack.Screen name="help" />
      </Stack.Protected>
    </Stack>
  );
}

// signed in with Firebase, but users/{uid} could not be loaded (e.g. first start offline)
function AuthError({ message }: { message: string }) {
  const { retry, signOut } = useAuth();
  return (
    <View style={styles.error}>
      <Text variant="headlineSmall">{"Couldn't load your account"}</Text>
      <Text variant="bodyMedium" style={styles.muted}>{message}</Text>
      <Button mode="contained" onPress={retry}>Try again</Button>
      <Button onPress={signOut}>Sign out</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, justifyContent: 'center', padding: 24, gap: 16, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
});
