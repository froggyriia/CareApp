import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';

export default function Welcome() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16, backgroundColor: '#FEF9ED' }}>
      <Text variant="displaySmall">CareB</Text>
      <Text variant="titleMedium">How will you use CareB?</Text>
      <Button mode="contained"> I'm looking for care</Button>
      <Button mode="outlined">I'm a caregiver</Button>
    </View>
  );
}