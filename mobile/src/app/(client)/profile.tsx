import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Text } from 'react-native-paper';

export default function Profile() {
  return (
    <View style={{ flex: 1, padding: 24, paddingTop: 64, gap: 16, backgroundColor: '#FEF9ED' }}>
      <Text variant="headlineSmall">Profile</Text>
      {/*shortcut for demo to passe from patient to caregiver*/}
      <Button mode="outlined" icon="swap-horizontal" onPress={() => router.replace('/requests')}>
        Switch to caregiver view
      </Button>
    </View>
  );
}