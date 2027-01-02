import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Divider, IconButton, List, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { STATUS_COLORS, useBookings } from '@/data/bookings-context';
import { formatShort } from '@/data/dates';
import { caregivers } from '@/data/mock';
import { mapFirebaseError } from '@/hooks/use-firebase-error-handler';

export default function BookingDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, cancelBooking } = useBookings();
  const b = bookings.find((x) => x.id === id);
  if (!b) return <Text style={{ padding: 24 }}>Booking not found</Text>;

  const firstName = b.caregiverName.split(' ')[0];
  const caregiverId = caregivers.find((x) => x.id === b.caregiverId)?.id;
  const initials = b.caregiverName.split(' ').map((w) => w[0]).join('');
  const confirmed = b.status === 'Confirmed';
  const waiting = b.status === 'Waiting';
  const closed = b.status === 'Declined' || b.status === 'Cancelled' || b.status === 'Expired';
  const addOnsText = b.addOns && b.addOns.length > 0 ? ` + ${b.addOns.join(', ').toLowerCase()}` : '';

  //only a Waiting request can be cancelled from the app (the rules refuse a confirmed one)
  const cancel = () =>
    Alert.alert(
      'Cancel request?',
      'The amount held on your card will be released.',
      [
        { text: 'Keep it', style: 'cancel' },
        {
          text: 'Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(b.id);
              router.back();
            } catch (err) {
              Alert.alert("Couldn't cancel the request", mapFirebaseError(err));
            }
          },
        },
      ],
    );

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <Text variant="titleLarge">Booking</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        <View style={styles.card}>
          <Avatar.Text label={initials} size={48} style={{ backgroundColor: '#FDDF91' }} color="#1D1B16" />
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium">Visit with {b.caregiverName}</Text>
            <Text variant="bodyMedium" style={styles.muted}>{formatShort(b.date)} · {b.time} · for {b.forWho}</Text>
          </View>
          <Text variant="labelMedium" style={[styles.status, { backgroundColor: STATUS_COLORS[b.status] }]}>
            {b.status}
          </Text>
        </View>

        {confirmed && (
          <View style={{ gap: 8 }}>
            <Text variant="titleMedium">Visit tracking</Text>
            <View style={styles.row}>
              <MaterialCommunityIcons name="check-circle" size={20} color="#1D706D" />
              <Text variant="bodyLarge">{b.checkedIn ? `Checked in ${b.checkedIn}` : 'Not checked in yet'}</Text>
            </View>
            <View style={styles.row}>
              <MaterialCommunityIcons name="clock-outline" size={20} color="#5C5646" />
              <Text variant="bodyLarge">{b.checkedOut ? `Checked out ${b.checkedOut}` : 'Check-out pending'}</Text>
            </View>
            <Text variant="bodySmall" style={styles.muted}>Times are shown in your review after the visit.</Text>
          </View>
        )}

        <View style={{ gap: 4 }}>
          <View style={styles.row}>
            <Text variant="bodyLarge" style={{ flex: 1 }}>{b.service}{addOnsText}</Text>
            <Text variant="titleMedium">€{b.total.toFixed(2)}</Text>
          </View>
          <Text variant="bodySmall" style={styles.muted}>
            {confirmed ? 'Charged to Visa •• 4242' : closed ? 'Hold released, nothing charged' : 'Held on your card, not charged yet'}
          </Text>
        </View>

        <View>
          <Divider />
          <List.Item title="Invoice PDF for insurance" left={(props) => <List.Icon {...props} icon="file-document-outline" />} onPress={() => {}} />
          <List.Item title="Add to Apple / Google Calendar" left={(props) => <List.Icon {...props} icon="calendar-plus" />} onPress={() => {}} />
          <List.Item
            title={`Message ${firstName}`}
            left={(props) => <List.Icon {...props} icon="message-outline" />}
            onPress={() => caregiverId && router.push({ pathname: '/chat/[id]', params: { id: caregiverId } })}/>
          {waiting && (
            <List.Item
              title="Cancel request"
              titleStyle={{ color: '#BA1A1A' }}
              left={(props) => <List.Icon {...props} icon="close-circle-outline" color="#BA1A1A" />}
              onPress={cancel}
            />
          )}
          {confirmed && (
            <List.Item
              title="Cancel booking"
              description="Not available yet. Contact support to cancel a confirmed visit."
              disabled
              left={(props) => <List.Icon {...props} icon="close-circle-outline" />}
            />
          )}
          <Divider />
        </View>
      </ScrollView>

      {confirmed && (
        <View style={{ padding: 16 }}>
          {b.rating ? (
            <Text variant="titleMedium" style={{ textAlign: 'center', color: '#B8860B' }}>
              {'★'.repeat(b.rating)}{'☆'.repeat(5 - b.rating)}  You rated this visit
            </Text>
          ) : b.checkedOut ? (
            <Button mode="contained" onPress={() => router.push({ pathname: '/rate/[id]', params: { id: b.id } })}>
              Rate this visit
            </Button>
          ) : (
            <Text variant="bodyMedium" style={[styles.muted, { textAlign: 'center' }]}>
              You can rate the visit after check-out.
            </Text>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  header: { flexDirection: 'row', alignItems: 'center' },
  muted: { color: '#5C5646' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE' },
  status: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});