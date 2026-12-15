import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Checkbox, Divider, HelperText, IconButton, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { useFamily } from '@/data/family-context';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { auth } from '@/firebaseConfig'
import { useFirebaseError } from '@/hooks/use-firebase-error-handler';

export default function SignUp() {
  const { role: initialRole } = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState(initialRole === 'caregiver' ? 'caregiver' : 'client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const { setParentName } = useFamily();
  const { error, clearError, runWithErrorHandling } = useFirebaseError();
  
  //simple verification before activating the button
  const emailValid = email.includes('@') && email.includes('.');
  const passwordValid = password.length >= 8;
  const canSubmit = name.trim() !== '' && emailValid && passwordValid && agreed;

  const createAccount = async () => {
    clearError()
    const userCredential = await runWithErrorHandling(() => createUserWithEmailAndPassword(auth, email, password))
    if(!userCredential) return
    await updateProfile(userCredential.user, { displayName: name })
    if (role === 'client') {
      setParentName(name.trim());
      router.replace('/who-needs-care');
    } else {
      router.replace('/requests');
    }      
  };

  const signUpGoogle = () => {
    console.log('Signup with Google')
  }

  return (
    <SafeAreaView style={styles.screen}>
      <IconButton icon="arrow-left" onPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text variant="headlineMedium">Create your account</Text>

        <SegmentedButtons
          value={role}
          onValueChange={setRole}
          buttons={[
            { value: 'client', label: 'I need care' },
            { value: 'caregiver', label: "I'm a caregiver" },
          ]}
        />

        {error && <HelperText type='error'>{error}</HelperText>}
        <TextInput mode="outlined" label="Full name" value={name} onChangeText={setName} autoComplete="name" />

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
          <HelperText type={password !== '' && !passwordValid ? 'error' : 'info'}>At least 8 characters</HelperText>
        </View>

        <Checkbox.Item
          mode="android"
          position="leading"
          status={agreed ? 'checked' : 'unchecked'}
          onPress={() => setAgreed(!agreed)}
          label="I agree to the Terms and Privacy Policy and confirm I'm 18 or older."
          labelStyle={{ textAlign: 'left' }}
          style={{ paddingHorizontal: 0 }}
        />

        <Button mode="contained" disabled={!canSubmit} onPress={createAccount}>
          Create account
        </Button>

        <View style={styles.orRow}>
          <Divider style={{ flex: 1 }} />
          <Text variant="bodyMedium" style={styles.muted}>or</Text>
          <Divider style={{ flex: 1 }} />
        </View>

        <Button mode="outlined" icon="google" onPress={() => signUpGoogle()}>Continue with Google</Button>
        <Button mode="outlined" icon="apple" onPress={() => {}}>Continue with Apple</Button>

        <View style={styles.signInRow}>
          <Text variant="bodyMedium">Already have an account?</Text>
          <Button compact onPress={() => router.push('/sign-in')}>Sign in</Button>
        </View>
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
