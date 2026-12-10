import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SegmentedButtons, Text } from 'react-native-paper';
import { CURRENT_CLIENT, useBookings } from '@/data/bookings-context';
import { router } from 'expo-router';

export default function Bookings() {
  const { bookings } = useBookings();
  const [tab, setTab] = useState('upcoming');

    const shown = bookings
    .filter((b) => b.clientName === CURRENT_CLIENT)
    .filter((b) => (tab === 'upcoming' ? b.status === 'Confirmed' : b.status === 'Waiting'));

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
          ]}
        />

        {shown.length === 0 && (
          <Text variant="bodyMedium" style={styles.muted}>
            {tab === 'upcoming' ? 'No confirmed bookings yet.' : 'No pending requests.'}
          </Text>
        )}

               {shown.map((b) => (
          <Pressable
            key={b.id}
            style={styles.card}
            onPress={() => router.push({ pathname: '/booking-details/[id]', params: { id: b.id } })}>
            <View style={styles.date}>
              <Text variant="bodySmall">{b.weekday}</Text>
              <Text variant="titleLarge">{b.day}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="titleMedium">{b.service} · {b.caregiverName}</Text>
              <Text variant="bodyMedium" style={styles.muted}>{b.time} · for {b.forWho} · €{b.total}</Text>
            </View>
            <Text
              variant="labelMedium"
              style={[styles.status, { backgroundColor: b.status === 'Confirmed' ? '#C5F1F4' : '#FFDF93' }]}>
              {b.status}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: '#F5EEDE' },
  date: { width: 48, alignItems: 'center' },
  status: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
});