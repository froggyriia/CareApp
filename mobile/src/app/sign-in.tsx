import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, IconButton, SegmentedButtons, Text, TextInput, HelperText } from 'react-native-paper';
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/firebaseConfig'
import { useFamily } from '@/data/family-context';
import { useFirebaseError } from '@/hooks/use-firebase-error-handler';

export default function SignIn() {
  const { role: initialRole } = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState(initialRole === 'caregiver' ? 'caregiver' : 'client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { setParentName } = useFamily();
  const { error, clearError, runWithErrorHandling } = useFirebaseError();
  
  //simple verification before activating the button
  const emailValid = email.includes('@') && email.includes('.');

  const signIn = async () => {
    clearError()
    const userCredential = await runWithErrorHandling(() => signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    ));
    if (!userCredential) return;
    if (role === 'client') {
      if (userCredential?.user.displayName) setParentName(userCredential.user.displayName)
      router.replace('/who-needs-care');
    } else {
      router.replace('/requests');
    } 
  };

  return (
    <SafeAreaView style={styles.screen}>
      <IconButton icon="arrow-left" onPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="headlineMedium">Sign In</Text>

        <SegmentedButtons
          value={role}
          onValueChange={setRole}
          buttons={[
            { value: 'client', label: 'I need care' },
            { value: 'caregiver', label: "I'm a caregiver" },
          ]}
        />

        {error && <HelperText type='error'>{error}</HelperText>}

        <TextInput
          mode="outlined"
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={email !== '' && !emailValid}
        />

        <View>
          <TextInput
            mode="outlined"
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} onPress={() => setShowPassword(!showPassword)} />}
          />
        </View>

        <Button mode="contained" disabled={!emailValid} onPress={signIn}>
          Login
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  content: { paddingHorizontal: 24, paddingBottom: 24, gap: 16 },
  muted: { color: '#5C5646' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  signInRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
