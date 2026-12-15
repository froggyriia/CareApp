import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, Text } from 'react-native-paper';
import { CURRENT_CLIENT, useBookings, type Booking } from '@/data/bookings-context';
import { formatShort } from '@/data/dates';
import { useFamily } from '@/data/family-context';

const PLATFORM_FEE = 0.1; //CareB keeps 10% of each payment

// what the caregiver gets for one booking
const net = (b: Booking) => b.total * (1 - PLATFORM_FEE);

// where a confirmed visit is : paid after check-out, in progress after check-in
const stateOf = (b: Booking) => (b.checkedOut ? 'Paid' : b.checkedIn ? 'In progress' : 'Upcoming');

const STATE_COLORS: Record<string, string> = {
    Paid: '#C5F1F4',
    'In progress': '#FFDF93',
    Upcoming: '#F5EEDE',
};

export default function Earnings(){
    const { bookings } = useBookings();
    const { parentName } = useFamily();

    //TODO firebase : only the bookings of the connected caregiver
    const visits = bookings
        .filter((b) => b.status === 'Confirmed')
        .sort((a, b) => b.date.localeCompare(a.date));


    const paid = visits.filter((b) => b.checkedOut).reduce((sum, b) => sum + net(b), 0);
    const coming = visits.filter((b) => !b.checkedOut).reduce((sum, b) => sum + net(b), 0);

    return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text variant="headlineSmall">Earnings</Text>

        {/* totals */}
        <View style={styles.totals}>
          <View style={[styles.card, styles.totalCard]}>
            <Text variant="bodySmall" style={styles.muted}>Paid to you</Text>
            <Text variant="headlineSmall">€{paid.toFixed(2)}</Text>
          </View>
          <View style={[styles.card, styles.totalCard]}>
            <Text variant="bodySmall" style={styles.muted}>Coming up</Text>
            <Text variant="headlineSmall">€{coming.toFixed(2)}</Text>
          </View>
        </View>

        {/* TODO Stripe: real payouts to the caregiver's IBAN */}
        <Text variant="bodySmall" style={styles.muted}>
          You get the money after each visit, minus the 10% CareB fee. Payouts go to your IBAN with Stripe.
        </Text>

        <Text variant="titleMedium" style={{ marginTop: 8 }}>Visits</Text>

        {visits.length === 0 && (
          <Text variant="bodyMedium" style={styles.muted}>No confirmed visits yet.</Text>
        )}

        {visits.map((b) => {
          const clientName = b.clientName === CURRENT_CLIENT ? parentName : b.clientName;
          const who = b.forWho === 'me' ? clientName : b.forWho;
          const state = stateOf(b);
          return (
            <View key={b.id} style={[styles.card, styles.row]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="titleSmall">{who}</Text>
                <Text variant="bodySmall" style={styles.muted}>
                  {formatShort(b.date)} · {b.service}
                </Text>
                <Chip compact style={[styles.chip, { backgroundColor: STATE_COLORS[state] }]} onPress={() => router.push({ pathname: '/visit/[id]', params: { id: b.id } })}>
                  {state}
                </Chip>
              </View>
              <Text variant="titleMedium">€{net(b).toFixed(2)}</Text>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
  
const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FEF9ED'},
    muted: { color: '#5C5646'},
    totals: { flexDirection: 'row', gap: 12},
    card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12},
    totalCard: { flex: 1, gap: 4},
    row: { flexDirection: 'row', alignItems: 'center', gap: 12},
    chip: { alignSelf: 'flex-start', marginTop: 4},
});