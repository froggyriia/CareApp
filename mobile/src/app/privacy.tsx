import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Card, Divider, IconButton, List, Switch, Text } from 'react-native-paper';
import { useAuth } from '@/data/auth-context';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

//who can see what (matches the Firestore rules planned in issue #13)
const WHO_SEES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'account-lock-outline',
    title: 'Only you',
    text: 'Your email, phone number, payment details and your full family profile.',
  },
  {
    icon: 'account-heart-outline',
    title: 'Caregivers you book',
    text: 'Your name and area, and for each booking only the care needs and emergency contact of the person in care.',
  },
  {
    icon: 'shield-account-outline',
    title: 'CareB admins',
    text: "Caregivers' ID documents and certificates, only to verify them. Never shared with other users.",
  },
];

export default function Privacy() {
  const [recommendations, setRecommendations] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const { signOut } = useAuth();

  // TODO Firebase: export the user's documents (server) and email them
  const downloadData = () =>
    Alert.alert('Request sent', "We'll email you a copy of your data within 30 days.");

  // TODO Firebase: deleteUser() + delete the user's documents (server).
  // For now it only signs out, the guards in _layout then go back to Welcome
  const deleteAccount = () =>
    Alert.alert(
      'Delete your account?',
      'Your profile, family details and messages will be deleted. Payment receipts are kept for legal reasons.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: signOut },
      ],
    );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <Text variant="titleLarge">Privacy & data</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="bodyMedium" style={styles.muted}>
          CareB follows the EU GDPR. Information about the people in care, like a child's needs, is only used to
          match you with caregivers and to inform the caregivers you book.
        </Text>

        <Text variant="titleMedium" style={styles.section}>Who can see your data</Text>
        <Card mode="contained" style={styles.card}>
          <Card.Content style={{ gap: 16 }}>
            {WHO_SEES.map((w) => (
              <View key={w.title} style={styles.row}>
                <MaterialCommunityIcons name={w.icon} size={24} color="#1D706D" />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall">{w.title}</Text>
                  <Text variant="bodySmall" style={styles.muted}>{w.text}</Text>
                </View>
              </View>
            ))}
            <Text variant="bodySmall" style={{ color: '#1D706D' }}>
              Phone numbers and emails stay hidden in the chat until a booking is confirmed.
            </Text>
          </Card.Content>
        </Card>

        <Text variant="titleMedium" style={styles.section}>Your choices</Text>
        <Card mode="contained" style={styles.card}>
          <List.Item
            title="Personalised suggestions"
            description="Use your bookings to suggest caregivers"
            right={() => <Switch value={recommendations} onValueChange={setRecommendations} color="#755A00" />}
          />
          <Divider />
          <List.Item
            title="News and offers by email"
            description="Rewards, new features, tips"
            right={() => <Switch value={marketing} onValueChange={setMarketing} color="#755A00" />}
          />
        </Card>

        <Text variant="titleMedium" style={styles.section}>Your data</Text>
        <Button mode="outlined" icon="download-outline" onPress={downloadData}>
          Download my data
        </Button>
        <Button mode="text" icon="delete-outline" textColor="#BA1A1A" onPress={deleteAccount}>
          Delete my account
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  topBar: { flexDirection: 'row', alignItems: 'center' },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  muted: { color: '#5C5646' },
  section: { marginTop: 8 },
  card: { backgroundColor: '#F5EEDE' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});