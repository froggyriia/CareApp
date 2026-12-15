import {useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';  
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, IconButton, SegmentedButtons, Switch, Text} from 'react-native-paper';

const SLOTS =['08-13', '13-18', '20-08'];

type DayHours = { day: string; open: boolean; slots: string[]};

// start data, as in the wireframe (in wating for firebase)

const initialWeek: DayHours[] = [
    { day: 'Mon', open: true, slots: ['08-13', '13-18'] },
    { day: 'Tue', open: true, slots: ['08-13', '13-18'] },
    { day: 'Wed', open: true, slots: ['08-13', '13-18'] },
    { day: 'Thu', open: true, slots: ['08-13', '13-18'] },
    { day: 'Fri', open: true, slots: ['08-13', '13-18'] },
    { day: 'Sat', open: false, slots: [] },
    { day: 'Sun', open: false, slots: [] },
];

export default function Availability() {
    const [weekAhead, setWeekAhead] = useState('4');
    const [week, setWeek] = useState<DayHours[]>(initialWeek);
    const [timeOff, setTimeOff] = useState<string[]>(['24-26 Dec']);

    //turn a whole day on or off
    const toggleDay = (day: string) => {
        setWeek((list) =>
            list.map((d) => (d.day === day ? { ...d, open: !d.open, slots: d.open ? [] : ['08-13']} : d)),
        );
    }

    //select or unselect one time slot of a day
    const toggleSlot = (day: string, slot: string) => {
        setWeek((list) =>
            list.map((d) => {
                if (d.day !== day) return d;
                    const slots = d.slots.includes(slot) ? d.slots.filter((s) => s !== slot) : [...d.slots, slot];
                return { ...d, slots, open: slots.length > 0 };
            }),
        );
    };

    const save = () => {
        //TODO : firebase to save the caregiver's availability
        router.back();
    };

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.topBar }>
                <IconButton icon="arrow-left" onPress={() => router.back()} />
                    <View>
                <Text variant="titleLarge">Availability</Text>
                <Text variant="bodySmall" style={styles.muted}>Profil setup</Text>
                </View>
            </View>
        
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
            <Text variant="titleMedium"> Open for bookings</Text>
            <SegmentedButtons
                value={weekAhead}
                onValueChange={setWeekAhead}
                buttons={[
                    { value: '2', label: '2 weeks' },
                    { value: '4', label: '4 weeks' },
                    { value: '8', label: '8 weeks' },
                ]}
            />
            <Text variant="bodySmall" style={styles.muted}>Clients can request slots up to this far ahead</Text>   

            <Text variant="titleMedium" style={{ marginTop: 8 }}>Weekly hours</Text> 
            {week.map((d) => (
                <View key={d.day} style={styles.dayRow}>
                    <Text variant="bodyMedium" style={styles.dayName}>{d.day}</Text>
                    <View style={styles.slots}>
                        {d.open ? (
                            SLOTS.map((slot) => (
                                <Chip
                                    key={slot}
                                    compact
                                    selected={d.slots.includes(slot)}
                                    showSelectedCheck={false}
                                    style={d.slots.includes(slot) ? styles.slotOn : styles.slotOff}
                                    onPress={() => toggleSlot(d.day, slot)}>
                                        {slot}
                                </Chip>
                            ))
                        ) : (
                            <Text variant="bodyMedium" style={styles.muted}>Unavailable</Text>
                        )}
                    </View>
                    <Switch value={d.open} onValueChange={() => toggleDay(d.day)} />
                </View>
            ))}

            <Text variant="titleMedium" style={{ marginTop: 8 }}>Time off</Text>
            <View style={styles.slots}>
                {timeOff.map((t)=> (
                    <Chip key={t} onClose={() => setTimeOff((list) => list.filter((x) => x !== t))}>{t}</Chip>
                ))}

                {/* TODO : open a date picker*/}

                <Chip icon= "plus" mode="outlined" onPress={() => {}}>Add dates</Chip>
            </View>
        </ScrollView>
        
        <View style={{ padding: 16}}>
            <Button mode="contained" onPress={save}>Save my hours</Button>
        </View>
    </SafeAreaView>
);
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FEF9ED'},
    muted: { color: '#5C5646'},
    topBar: { flexDirection: 'row', alignItems: 'center'},
    dayRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    dayName: { width: 36 },
    slots: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
    slotOn: { backgroundColor: '#C5F1F4' },
    slotOff: { backgroundColor: '#F5EEDE' },
});
                            


                  