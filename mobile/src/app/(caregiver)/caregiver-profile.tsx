import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Text } from 'react-native-paper';

export default function CaregiverProfile() {
  return (
    <View style={{ flex: 1, padding: 24, paddingTop: 64, gap: 16, backgroundColor: '#FEF9ED' }}>
      <Text variant="headlineSmall">Profile</Text>
      {/* Raccourci de démo : revenir côté client */}
      <Button mode="outlined" icon="swap-horizontal" onPress={() => router.replace('/search')}>
        Switch to client view
      </Button>
    </View>
  );
}