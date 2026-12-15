import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Text } from 'react-native-paper';
import { CURRENT_CLIENT, useBookings } from '@/data/bookings-context';
import { useFamily } from '@/data/family-context';
import { formatShort } from '@/data/dates';

const PLATFORM_FEE = 0.1; // CareB keeps 10% of each payment
const HOUR = 60 * 60 * 1000;
const AVATAR_COLORS = ['#FDDF91', '#E7DDF6', '#C5F1F4', '#FED9D3'];

export default function Requests() {
  const { bookings, confirmBooking, declineBooking } = useBookings();
  const { parentName } = useFamily();
  
  //TODO Firebase: only show the requests sent to the connected caregiver
  const requests = bookings.filter((b) => b.status === 'Waiting');

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text variant="headlineSmall">Requests</Text>
        <Text variant="bodyMedium" style={styles.muted}>
          {requests.length} waiting for your answer
        </Text>

        {requests.length === 0 && (
          <Text variant="bodyMedium" style={styles.muted}>No new requests.</Text>
        )}

        {requests.map((r, i) => {
            const clientName = r.clientName === CURRENT_CLIENT ? parentName : r.clientName;
            const initials = clientName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
            const hoursLeft = Math.max(0, 24 - Math.floor((Date.now() - r.createdAt) / HOUR));
            const earnings = (r.total * (1 - PLATFORM_FEE)).toFixed(2);

          return (
            <View key={r.id} style={styles.card}>
              <View style={styles.header}>
                <Avatar.Text size={44} label={initials} style={{ backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }} color="#1D1B16" />
                <View style={{ flex: 1 }}>
                  <Text variant="titleMedium">
                    {clientName}{r.forWho !== 'me' ? ` · for ${r.forWho}` : ''}
                  </Text>
                  <Text variant="bodyMedium" style={styles.muted}>{r.service}</Text>
                </View>
                <Text variant="labelMedium" style={styles.badge}>{hoursLeft} h left</Text>
              </View>

              <View style={styles.row}>
                <Text variant="bodyMedium" style={styles.muted}>When</Text>
                <Text variant="bodyMedium">{formatShort(r.date)}, {r.time}</Text>
              </View>
              <View style={styles.row}>
                <Text variant="bodyMedium" style={styles.muted}>Add-ons</Text>
                <Text variant="bodyMedium">{r.addOns && r.addOns.length > 0 ? r.addOns.join(', ') : '—'}</Text>
              </View>
              <View style={styles.row}>
                <Text variant="bodyMedium" style={styles.muted}>You get</Text>
                <Text variant="titleSmall">€{earnings}</Text>
              </View>

              <View style={styles.buttons}>
                <Button mode="outlined" style={{ flex: 1 }} onPress={() => declineBooking(r.id)}>Decline</Button>
                <Button mode="contained" style={{ flex: 1 }} onPress={() => confirmBooking(r.id)}>Accept</Button>
              </View>
            </View>
          );
        })}

        <Text variant="bodyMedium" style={[styles.muted, { textAlign: 'center' }]}>
          Unanswered requests expire after 24 h and the client's hold is released.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
  card: { gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden', backgroundColor: '#FFDF93' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 8 },
});