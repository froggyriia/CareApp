import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, HelperText, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { useAuth } from '@/data/auth-context';
import type { Role } from '@/data/schema';
import { useFirebaseError } from '@/hooks/use-firebase-error-handler';

// Shown once for a Firebase account that has no users/{uid} yet
// (made before the profiles existed, or the profile write failed at sign up).
// The role can't be changed afterwards (see schema.ts and firestore.rules).
export default function ChooseRole() {
  const { state, chooseRole, signOut } = useAuth();
  const user = state.status === 'needsRole' ? state.user : null;
  const [role, setRole] = useState<Role>('client');
  const [name, setName] = useState(user?.displayName ?? '');
  const { error, isLoading, runWithErrorHandling } = useFirebaseError();

  const canSubmit = name.trim() !== '' && !isLoading;

  //the guards in _layout open the right tabs once the profile exists
  const submit = () => runWithErrorHandling(() => chooseRole(role, name));

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="headlineMedium">Finish setting up your account</Text>
        <Text variant="bodyMedium" style={styles.muted}>
          {user?.email ? `Signed in as ${user.email}. ` : ''}
          {"How will you use CareB? You can't change this later."}
        </Text>

        <SegmentedButtons
          value={role}
          onValueChange={(v) => setRole(v as Role)}
          buttons={[
            { value: 'client', label: 'I need care' },
            { value: 'caregiver', label: "I'm a caregiver" },
          ]}
        />

        {error && <HelperText type="error">{error}</HelperText>}
        <TextInput mode="outlined" label="Full name" value={name} onChangeText={setName} autoComplete="name" />

        <Button mode="contained" disabled={!canSubmit} loading={isLoading} onPress={submit}>
          Continue
        </Button>
        <Button onPress={signOut} disabled={isLoading}>Sign out</Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  content: { padding: 24, gap: 16 },
  muted: { color: '#5C5646' },
});
