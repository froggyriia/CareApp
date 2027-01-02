import { useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { caregivers } from '@/data/mock';
import { useBookings } from '@/data/bookings-context';
import { mapFirebaseError } from '@/hooks/use-firebase-error-handler';

export default function RequestSent() {
  const { id, bookingId, when, total } = useLocalSearchParams<{ id: string; bookingId: string; when: string; total: string }>();
  const { cancelBooking } = useBookings();
  const [cancelling, setCancelling] = useState(false);
  const c = caregivers.find((x) => x.id === id);
  const firstName = c?.name.split(' ')[0] ?? 'The caregiver';

  const steps = [
    { icon: 'check-circle', title: 'Request sent', sub: 'Amount held, not charged' },
    { icon: 'numeric-2-circle-outline', title: `${firstName} confirms`, sub: "Waiting · we'll notify you" },
    { icon: 'numeric-3-circle-outline', title: 'Booking confirmed', sub: 'Charged and added to your calendar' },
  ] as const;

  //the request is still Waiting, so the client can cancel it (hold released)
  const cancel = async () => {
    if (!bookingId) return;
    setCancelling(true);
    try {
      await cancelBooking(bookingId);
      router.dismissTo({ pathname: '/caregiver/[id]', params: { id } });
    } catch (err) {
      Alert.alert("Couldn't cancel the request", mapFirebaseError(err));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FEF9ED', padding: 24, gap: 24 }}>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 24 }}>
        <MaterialCommunityIcons name="check-circle" size={64} color="#755A00" />
        <Text variant="headlineMedium">Request sent</Text>
        <Text variant="bodyLarge" style={{ textAlign: 'center', color: '#5C5646' }}>
          {firstName} has 24 hours to confirm. €{total} is on hold on your card.
        </Text>
      </View>

      <View style={{ gap: 16 }}>
        {steps.map((s) => (
          <View key={s.title} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <MaterialCommunityIcons name={s.icon} size={28} color="#755A00" />
            <View>
              <Text variant="titleMedium">{s.title}</Text>
              <Text variant="bodyMedium" style={{ color: '#5C5646' }}>{s.sub}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE', gap: 4 }}>
        <Text variant="titleMedium">{c?.name}</Text>
        <Text variant="bodyMedium">{when}</Text>
      </View>

      <View style={{ gap: 12, marginTop: 'auto' }}>
        <Button mode="contained" onPress={() => router.dismissTo('/bookings')}>View my bookings</Button>
        <Button mode="outlined" onPress={() => router.push({ pathname: '/chat/[id]', params: { id } })}>
            Message {firstName}
        </Button>
        <Button textColor="#BA1A1A" disabled={cancelling} onPress={cancel}>
          Cancel request
        </Button>
      </View>
    </SafeAreaView>
  );
}