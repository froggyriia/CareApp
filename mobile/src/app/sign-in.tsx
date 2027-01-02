import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, IconButton, Text, TextInput, HelperText } from 'react-native-paper';
import { useAuth } from '@/data/auth-context';
import { useFirebaseError } from '@/hooks/use-firebase-error-handler';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { signIn } = useAuth();
  const { error, isLoading, runWithErrorHandling } = useFirebaseError();
  
  //simple verification before activating the button
  const emailValid = email.trim().includes('@') && email.includes('.');
  const canSubmit = emailValid && password !== '' && !isLoading;

  //no navigation here: the role comes from users/{uid} and the guards in _layout open the right tabs
  const submit = () => runWithErrorHandling(() => signIn(email, password));

  return (
    <SafeAreaView style={styles.screen}>
      <IconButton icon="arrow-left" onPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="headlineMedium">Sign In</Text>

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

        <Button mode="contained" disabled={!canSubmit} loading={isLoading} onPress={submit}>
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
