import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { router } from 'expo-router';

export default function Welcome() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16, backgroundColor: '#FEF9ED' }}>
      <Text variant="displaySmall">CareB</Text>
      <Text variant="titleMedium">How will you use CareB?</Text>
            <Button mode="contained" onPress={() => router.push({ pathname: '/sign-up', params: { role: 'client' } })}>
        I'm looking for care
      </Button>
      <Button mode="outlined" onPress={() => router.push({ pathname: '/sign-up', params: { role: 'caregiver' } })}>
        I'm a caregiver
      </Button>
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
        <Text variant="bodyMedium">Already have an account?</Text>
        <Button compact onPress={() => router.replace('/search')}>Sign in</Button>
      </View>
    </View>
  );
}