import { useState} from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text } from 'react-native-paper';
import { scheduleDays, scheduleSlots } from '@/data/mock';

export default function Schedule() {
  const [selectedDay, setSelectedDay] = useState(8);

  const day = scheduleDays.find((d)=> d.day === selectedDay);
  const slots = scheduleSlots.filter((s) => s.day === selectedDay);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={styles.titleRow}>
        <Text variant="headlineSmall">Schedule</Text>
        {/* TODO : open the avilability screen (profile setup) */}
        <Button compact onPress={() => {}}>Edit hours</Button>
        </View>

        {/* week strip : one button per day */}
        <View style={styles.week}>
          {scheduleDays.map((d) => {
            const selected = d.day === selectedDay;
            return (
              <Pressable
                key={d.day}
                onPress={() => setSelectedDay(d.day)}
                style={[styles.dayButton, selected && styles.daySelected]}>
                  <Text variant="bodySmall" style ={selected ? styles.white : styles.muted}>{d.weekday}</Text>
                  <Text variant="titleMedium" style ={selected ? styles.white : undefined}>{d.day}</Text>
                </Pressable>
            );
          })}
        </View>

        <Text variant="titleMedium">{day?.label}</Text>
        {day?.off && (
          <Text variant="bodyMedium" style={styles.muted}>Unavailable - Not open for bookings</Text>
        )}

        {!day?.off && slots.length === 0 && (
          <Text variant="bodyMedium" style={styles.muted}>No bookings or plans for this day.</Text>
        )}

        {slots.map((s) => (
          <View
            key={s.id}
            style={[
              styles.slot,
              s.kind === 'visit' && styles.visit,
              s.kind === 'plan' && styles.plan,
              s.kind === 'free' && styles.free,
            ]}>

            <View style={styles.times}>
              <Text variant="bodyMedium">{s.start}</Text>
              <Text variant="bodyMedium" style={styles.muted}>{s.end}</Text>
            </View>
            <View style={{flex: 1, gap: 2}}>
              <Text variant="titleSmall">{s.title}</Text>
              <Text variant="bodySmall" style={styles.muted}>{s.subtitle}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
  white: { color: '#FFFFFF' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  week: { flexDirection: 'row', justifyContent: 'space-between'},
  dayButton: { alignItems: 'center', paddingVertical: 8, width: 44, borderRadius: 12 },
  daySelected: { backgroundColor: '#755A00' },
  slot: { flexDirection: 'row', gap: 16, padding: 12, borderRadius: 12 },
  visit: { backgroundColor: '#FFDF93' },
  plan: { backgroundColor: '#C5F1F4' },
  free: { borderWidth: 1, borderColor: '#D9D2BF' },
  times: { width: 48 },
});