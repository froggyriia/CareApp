import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Chip, HelperText, IconButton, Text, TextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBookings } from '@/data/bookings-context';
import { formatShort } from '@/data/dates';
import { mapFirebaseError } from '@/hooks/use-firebase-error-handler';

const TAGS = ['Punctual', 'Kind', 'Professional', 'Clear communication', 'Great with kids'];

export default function RateVisit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, rateBooking } = useBookings();
  const [stars, setStars] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [review, setReview] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const b = bookings.find((x) => x.id === id);
  if (!b) return <Text style={{ padding: 24 }}>Booking not found</Text>;

  const firstName = b.caregiverName.split(' ')[0];
  const initials = b.caregiverName.split(' ').map((w) => w[0]).join('');

  const toggleTag = (tag: string) =>
    setTags(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]);

  //saved as reviews/{bookingId} in Firestore, only once and only after the visit is checked out
  const submit = async () => {
    setSending(true);
    setError(null);
    try {
      await rateBooking(b.id, { stars, tags, text: review });
      router.back();
    } catch (err) {
      setError(mapFirebaseError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="close" onPress={() => router.back()} />
        <Text variant="titleLarge">Rate the visit</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, gap: 24 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Avatar.Text label={initials} size={64} style={{ backgroundColor: '#FDDF91' }} color="#1D1B16" />
          <Text variant="headlineSmall">How was {firstName}?</Text>
          <Text variant="bodyMedium" style={styles.muted}>Visit for {b.forWho} · {formatShort(b.date)}</Text>

          {/*5 start : we fill the stars up to the selected rating */}
          <View style={{ flexDirection: 'row' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <IconButton
                key={n}
                icon={n <= stars ? 'star' : 'star-outline'}
                iconColor="#B8860B"
                size={36}
                onPress={() => setStars(n)}
                accessibilityLabel={`${n} star${n > 1 ? 's' : ''}`}
              />
            ))}
          </View>
        </View>

        {b.checkedIn && (
          <View style={styles.card}>
            <Text variant="labelLarge" style={styles.muted}>From check-in / check-out</Text>
            <View style={styles.row}>
              <MaterialCommunityIcons name="login" size={18} color="#1D706D" />
              <Text variant="bodyLarge">Arrived {b.checkedIn}</Text>
            </View>
            <View style={styles.row}>
              <MaterialCommunityIcons name="logout" size={18} color="#1D706D" />
              <Text variant="bodyLarge">{b.checkedOut ? `Left ${b.checkedOut}` : 'Check-out not recorded yet'}</Text>
            </View>
          </View>
        )}

        <View style={{ gap: 8 }}>
          <Text variant="titleMedium">What went well?</Text>
          <View style={styles.chips}>
            {TAGS.map((tag) => {
              const selected = tags.includes(tag);
              return (
                <Chip
                  key={tag}
                  mode="outlined"
                  selected={selected}
                  showSelectedCheck
                  style={selected ? { backgroundColor: '#FFDF93' } : undefined}
                  onPress={() => toggleTag(tag)}>
                  {tag}
                </Chip>
              );
            })}
          </View>
        </View>

        <TextInput
          mode="outlined"
          label="Your review (optional)"
          value={review}
          onChangeText={setReview}
          multiline
          numberOfLines={4}
          style={{ minHeight: 100 }}
        />

        {error && <HelperText type="error">{error}</HelperText>}
        <Button mode="contained" disabled={stars === 0 || sending} loading={sending} onPress={submit}>
          Submit review
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  header: { flexDirection: 'row', alignItems: 'center' },
  muted: { color: '#5C5646' },
  card: { gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});