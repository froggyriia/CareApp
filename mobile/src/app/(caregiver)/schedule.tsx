import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { useAccount } from '@/data/auth-context';
import { isActive, useBookings, type Booking } from '@/data/bookings-context';
import { MONTHS, WEEKDAYS, toISODate } from '@/data/dates';


//7 days starting today
const WEEK = Array.from({ length: 7 }, (_, i) => {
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

export default function Schedule() {
  const { bookings } = useBookings();
  const { uid } = useAccount();
  //visits of the signed-in caregiver (the bookings context already loads where caregiverId == uid)
  const mine = bookings.filter((b) => b.caregiverId === uid && isActive(b));
  const [selected, setSelected] = useState(0);

  const date = WEEK[selected];
  const weekend = date.getDay() === 0 || date.getDay() === 6;

  const slots = mine
    .filter((b) => b.date === toISODate(date))
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={styles.titleRow}>
          <Text variant="headlineSmall">Schedule</Text>
          <Button compact onPress={() => router.push('/availability')}>Edit hours</Button>
        </View>

        {/* week strip: one button per day */}
        <View style={styles.week}>
          {WEEK.map((d, i) => {
            const isSelected = i === selected;
            const hasVisit = mine.some((b) => b.date === toISODate(d));
            return (
              <Pressable key={i} onPress={() => setSelected(i)} style={[styles.dayButton, isSelected && styles.daySelected]}>
                <Text variant="bodySmall" style={isSelected ? styles.white : styles.muted}>{WEEKDAYS[d.getDay()]}</Text>
                <Text variant="titleMedium" style={isSelected ? styles.white : undefined}>{d.getDate()}</Text>
                <View style={[styles.dot, hasVisit && { backgroundColor: isSelected ? '#FFFFFF' : '#755A00' }]} />
              </Pressable>
            );
          })}
        </View>

        <Text variant="titleMedium">
          {WEEKDAYS[date.getDay()]} {date.getDate()} {MONTHS[date.getMonth()]}
        </Text>

        {slots.length === 0 && (
          <Text variant="bodyMedium" style={styles.muted}>
            {weekend ? 'Unavailable - Not open for bookings' : 'No visits this day.'}
          </Text>
        )}

        {slots.map((b) => {
          const confirmed = b.status === 'Confirmed';
          const clientName = b.clientName;
          const who = b.forWho === 'me' ? clientName : `${b.forWho} · guardian ${clientName}`;
          return (
            <Pressable
              key={b.id}
              onPress={() =>
                confirmed
                ? router.push({ pathname: '/visit/[id]', params: { id: b.id}})
                : router.push('/requests')
              }
              style={[styles.slot, confirmed ? styles.visit : styles.pending]}>
              <View style={styles.times}>
                <Text variant="bodyMedium">{b.time}</Text>
                <Text variant="bodyMedium" style={styles.muted}>{endTime(b)}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="titleSmall">{who}</Text>
                <Text variant="bodySmall" style={styles.muted}>
                  {b.service}{confirmed ? '' : ' · waiting for your answer'}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
  white: { color: '#FFFFFF' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayButton: { alignItems: 'center', paddingVertical: 8, width: 44, borderRadius: 12, gap: 2 },
  daySelected: { backgroundColor: '#755A00' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  slot: { flexDirection: 'row', gap: 16, padding: 12, borderRadius: 12 },
  visit: { backgroundColor: '#FFDF93' },
  pending: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#755A00' },
  times: { width: 48 },
});