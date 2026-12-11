import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SegmentedButtons, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { CURRENT_CLIENT, useBookings, type Booking } from '@/data/bookings-context';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

//14 days starting today
const DAYS = Array.from({ length: 14 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return d;
});

//end time of a visit: one-time visit = 3 h, other services = 2 h
const endTime = (b: Booking) => {
  const [h, m] = b.time.split(':').map(Number);
  const hours = b.service.startsWith('One-time') ? 3 : 2;
  return `${String(h + hours).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const openDetails = (id: string) => router.push({ pathname: '/booking-details/[id]', params: { id } });

export default function Bookings() {
  const { bookings } = useBookings();
  const [tab, setTab] = useState('upcoming');
  const [selected, setSelected] = useState(0);

  //TODO Firebase: bookings of the connected client
  const mine = bookings.filter((b) => b.clientName === CURRENT_CLIENT);
  const shown = mine.filter((b) => (tab === 'upcoming' ? b.status === 'Confirmed' : b.status === 'Waiting'));

  const date = DAYS[selected];
  const daySlots = mine.filter((b) => b.day === date.getDate()).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text variant="headlineSmall">Bookings</Text>

        <SegmentedButtons
          value={tab}
          onValueChange={setTab}
          buttons={[
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'requests', label: 'Requests' },
            { value: 'calendar', label: 'Calendar' },
          ]}
        />

        {tab === 'calendar' ? (
          <>
            {/*day strip: 14 days, a dot under days with a visit */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {DAYS.map((d, i) => {
                const isSelected = i === selected;
                const hasVisit = mine.some((b) => b.day === d.getDate());
                return (
                  <Pressable key={i} onPress={() => setSelected(i)} style={[styles.dayButton, isSelected && styles.daySelected]}>
                    <Text variant="bodySmall" style={isSelected ? styles.white : styles.muted}>{WEEKDAYS[d.getDay()]}</Text>
                    <Text variant="titleMedium" style={isSelected ? styles.white : undefined}>{d.getDate()}</Text>
                    <View style={[styles.dot, hasVisit && { backgroundColor: isSelected ? '#FFFFFF' : '#755A00' }]} />
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text variant="titleMedium">
              {WEEKDAYS[date.getDay()]} {date.getDate()} {MONTHS[date.getMonth()]}
            </Text>

            {daySlots.length === 0 && (
              <Text variant="bodyMedium" style={styles.muted}>No visits this day.</Text>
            )}

            {daySlots.map((b) => {
              const confirmed = b.status === 'Confirmed';
              return (
                <Pressable key={b.id} onPress={() => openDetails(b.id)} style={[styles.slot, confirmed ? styles.visit : styles.pending]}>
                  <View style={styles.times}>
                    <Text variant="bodyMedium">{b.time}</Text>
                    <Text variant="bodyMedium" style={styles.muted}>{endTime(b)}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="titleSmall">{b.caregiverName}</Text>
                    <Text variant="bodySmall" style={styles.muted}>
                      {b.service} · for {b.forWho === 'me' ? 'you' : b.forWho}
                      {confirmed ? '' : ' · waiting for confirmation'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </>
        ) : (
          <>
            {shown.length === 0 && (
              <Text variant="bodyMedium" style={styles.muted}>
                {tab === 'upcoming' ? 'No confirmed bookings yet.' : 'No pending requests.'}
              </Text>
            )}

            {shown.map((b) => (
              <Pressable key={b.id} style={styles.card} onPress={() => openDetails(b.id)}>
                <View style={styles.date}>
                  <Text variant="bodySmall">{b.weekday}</Text>
                  <Text variant="titleLarge">{b.day}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleMedium">{b.service} · {b.caregiverName}</Text>
                  <Text variant="bodyMedium" style={styles.muted}>
                    {b.time} · for {b.forWho === 'me' ? 'you' : b.forWho} · €{b.total}
                  </Text>
                </View>
                <Text
                  variant="labelMedium"
                  style={[styles.status, { backgroundColor: b.status === 'Confirmed' ? '#C5F1F4' : '#FFDF93' }]}>
                  {b.status}
                </Text>
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
  white: { color: '#FFFFFF' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: '#F5EEDE' },
  date: { width: 48, alignItems: 'center' },
  status: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  dayButton: { alignItems: 'center', paddingVertical: 8, width: 48, borderRadius: 12, gap: 2 },
  daySelected: { backgroundColor: '#755A00' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  slot: { flexDirection: 'row', gap: 16, padding: 12, borderRadius: 12 },
  visit: { backgroundColor: '#FFDF93' },
  pending: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#755A00' },
  times: { width: 48 },
});