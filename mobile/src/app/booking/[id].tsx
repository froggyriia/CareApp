import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Checkbox, Chip, HelperText, IconButton, SegmentedButtons, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { caregivers, getProfile } from '@/data/mock';
import { useBookings } from '@/data/bookings-context';
import { useFamily } from '@/data/family-context';
import { MONTHS, WEEKDAYS, toISODate } from '@/data/dates';
import { mapFirebaseError } from '@/hooks/use-firebase-error-handler';

const TIMES = ['08:00', '10:00', '14:00', '17:00'];
const ADD_ONS = [
  { id: 'meds', label: 'Medication reminders', price: 5 },
  { id: 'grocery', label: 'Grocery run', price: 8 },
];

//7 next days for booking starting from tomorrow
const DAYS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i + 1);
  return d;
});

export default function RequestBooking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { who, children } = useFamily();
  // Les choix "Care for" : moi et/ou chacun de mes enfants, selon "Who needs care?"
  const careOptions = [
    ...(who !== 'child' ? [{ value: 'me', label: 'Me' }] : []),
    ...(who !== 'me' ? children.map((k) => ({ value: k.firstName, label: `${k.firstName} (child)` })) : []),
  ];
  if (careOptions.length === 0) careOptions.push({ value: 'me', label: 'Me' });
  const [careFor, setCareFor] = useState(careOptions.find((o) => o.value !== 'me')?.value ?? 'me');
  const [service, setService] = useState('0');
  const [day, setDay] = useState(0);
  const [time, setTime] = useState('10:00');
  const [addOns, setAddOns] = useState<string[]>([]);
  const { addBooking } = useBookings();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const c = caregivers.find((x) => x.id === id);
  if (!c) return <Text style={{ padding: 24 }}>Caregiver not found</Text>;
  const p = getProfile(c.id);

  const chosen = p.prices[Number(service)];
  const date = DAYS[day];
  const when = `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}, ${time}`;
  const total = chosen.amount + ADD_ONS.filter((a) => addOns.includes(a.id)).reduce((sum, a) => sum + a.price, 0);

  const toggleAddOn = (addOnId: string) =>
    setAddOns(addOns.includes(addOnId) ? addOns.filter((x) => x !== addOnId) : [...addOns, addOnId]);

  //creates the Waiting request in Firestore, then opens the "request sent" screen
  const submit = async () => {
    setSending(true);
    setError(null);
    const child = careFor === 'me' ? undefined : children.find((k) => k.firstName === careFor);
    try {
      const bookingId = await addBooking({
        caregiverId: c.id,
        service: chosen.label,
        date: toISODate(date),
        time,
        forWho: careFor,
        total,
        addOns: ADD_ONS.filter((a) => addOns.includes(a.id)).map((a) => a.label),
        childFirstName: child?.firstName,
        careNeeds: child && child.needs.length > 0 ? child.needs : undefined,
      });
      router.push({ pathname: '/booking/sent', params: { id: c.id, bookingId, when, total: String(total) } });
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
        <View>
          <Text variant="headlineSmall">Request booking</Text>
          <Text variant="bodyMedium" style={styles.muted}>with {c.name}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        <View style={{ gap: 8 }}>
            <Text variant="titleSmall">Care for</Text>
            {careOptions.length > 1 ? (
                <SegmentedButtons value={careFor} onValueChange={setCareFor} buttons={careOptions} />
        ) : (
            <Chip icon="account-heart" style={{ alignSelf: 'flex-start', backgroundColor: '#FFDF93' }}>
                {careOptions[0].label}
            </Chip>
        )}
        {careFor !== 'me' && (
            <Text variant="bodySmall" style={styles.muted}>You book for {careFor} as their guardian</Text>
        )}
        </View>

        <View style={{ gap: 8 }}>
          <Text variant="titleSmall">Service</Text>
          <SegmentedButtons
            value={service}
            onValueChange={setService}
            buttons={p.prices.map((item, i) => ({ value: String(i), label: item.short }))}
          />
        </View>

        <View style={{ gap: 8 }}>
          <Text variant="titleSmall">Start date · {MONTHS[DAYS[0].getMonth()]}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {DAYS.map((d, i) => {
              const selected = i === day;
              return (
                <Pressable key={i} onPress={() => setDay(i)} style={[styles.day, selected && styles.daySelected]}>
                  <Text variant="bodySmall" style={{ color: selected ? '#FFFFFF' : '#1D1B16' }}>{WEEKDAYS[d.getDay()]}</Text>
                  <Text variant="titleLarge" style={{ color: selected ? '#FFFFFF' : '#1D1B16' }}>{d.getDate()}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={{ gap: 8 }}>
          <Text variant="titleSmall">Time</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {TIMES.map((t) => (
              <Chip
                key={t}
                mode="outlined"
                selected={time === t}
                style={time === t ? { backgroundColor: '#FFDF93' } : undefined}
                onPress={() => setTime(t)}>
                {t}
              </Chip>
            ))}
          </View>
        </View>

        <View>
          <Text variant="titleSmall">Add-ons</Text>
                    {ADD_ONS.map((a) => (
            <Checkbox.Item
              key={a.id}
              mode="android"
              label={`${a.label}   +€${a.price}`}
              status={addOns.includes(a.id) ? 'checked' : 'unchecked'}
              onPress={() => toggleAddOn(a.id)}
              position="leading"
              labelStyle={{ textAlign: 'left' }}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text variant="bodyMedium" style={{ flex: 1 }}>{chosen.label} · {when}</Text>
          <Text variant="headlineSmall">€{total}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <MaterialCommunityIcons name="lock" size={14} color="#5C5646" />
          <Text variant="bodySmall" style={[styles.muted, { flex: 1 }]}>
            We only hold the amount on your card. You're charged when {c.name.split(' ')[0]} confirms.
          </Text>
        </View>
        {error && <HelperText type="error" style={{ paddingHorizontal: 0 }}>{error}</HelperText>}
        <Button mode="contained" loading={sending} disabled={sending} onPress={submit}>
          Continue to payment
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  header: { flexDirection: 'row', alignItems: 'center', paddingRight: 16 },
  muted: { color: '#5C5646' },
  day: { width: 64, paddingVertical: 10, alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: '#D0C6B4', backgroundColor: '#FFFFFF' },
  daySelected: { backgroundColor: '#755A00', borderColor: '#755A00' },
  summary: { padding: 16, gap: 10, backgroundColor: '#F5EEDE', borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});