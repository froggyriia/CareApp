import { Alert, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Card, Divider, IconButton, List, Text } from 'react-native-paper';

//answers match the payment flow (issue #12) and the verification steps of the caregiver setup
const FAQ = [
  {
    q: 'How do I book a caregiver?',
    a: 'Open a caregiver from Search, tap "Request booking", choose the service, day, time and add-ons. The caregiver has 24 h to accept.',
  },
  {
    q: 'When am I charged?',
    a: "Your card is only charged when the caregiver accepts. Cancellation is free within the caregiver's cancellation window; after that a late cancellation fee applies.",
  },
  {
    q: 'How are caregivers verified?',
    a: 'CareB checks their ID, a recent police conduct certificate and their certificates before their profile shows in search.',
  },
  {
    q: 'Why are phone numbers hidden in the chat?',
    a: 'Contact details are shared once a booking is confirmed. Booking and paying through CareB keeps your visit insured and refundable.',
  },
  {
    q: "What if the caregiver doesn't show up?",
    a: 'You get a full refund. Report it from the booking details so we can follow up with the caregiver.',
  },
];

export default function Help() {
  // TODO : real support chat or ticket (Firestore)
  const reportProblem = () =>
    Alert.alert('Message sent', 'Thanks! Our support team will get back to you within 24 h.');

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <Text variant="titleLarge">Help & support</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Safety first: CareB is not an emergency service */}
        <View style={styles.emergency}>
          <MaterialCommunityIcons name="phone-alert-outline" size={24} color="#BA1A1A" />
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall">In an emergency, call 112</Text>
            <Text variant="bodySmall" style={styles.muted}>CareB support can't send help to your home.</Text>
          </View>
          <Button mode="contained" buttonColor="#BA1A1A" compact onPress={() => Linking.openURL('tel:112')}>
            Call
          </Button>
        </View>

        <Text variant="titleMedium" style={styles.section}>Frequently asked questions</Text>
        <Card mode="contained" style={styles.card}>
          {FAQ.map((f, i) => (
            <View key={f.q}>
              {i > 0 && <Divider />}
              <List.Accordion title={f.q} titleNumberOfLines={2} style={styles.card}>
                <Text variant="bodyMedium" style={styles.answer}>{f.a}</Text>
              </List.Accordion>
            </View>
          ))}
        </Card>

        <Text variant="titleMedium" style={styles.section}>Still need help?</Text>
        <Button mode="contained" icon="message-alert-outline" onPress={reportProblem}>
          Contact support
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
  answer: { paddingHorizontal: 16, paddingBottom: 16, color: '#5C5646' },
  emergency: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#BA1A1A' },
});