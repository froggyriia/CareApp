import { ScrollView, StyleSheet, View, Linking } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, Button, Chip, IconButton, Text } from "react-native-paper";
import { CURRENT_CLIENT, useBookings, type Booking } from "@/data/bookings-context";
import { formatShort } from "@/data/dates";
import { useFamily } from "@/data/family-context";
import { caregivers } from "@/data/mock";

const PLATFORM_FEE = 0.1 //CareB keeps 10% of each payment

//end time of a visit : one-time visit = 3h, other services = 2h
const endTime = (b: Booking) =>{
    const [h, m] = b.time.split(':').map(Number);
    const hours = b.service.startsWith('One-time') ? 3 : 2;
    return `${String(h + hours).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

};

export default function Visit() {
    const { id } = useLocalSearchParams<{ id: string}>();
    const { bookings, checkIn, checkOut, cancelBooking } = useBookings();
    const family = useFamily();

    const b = bookings.find((x) => x.id === id);
    if (!b) {
        return (
            <SafeAreaView style={styles.screen}>
                <IconButton icon="arrow-left" onPress={() => router.back()}/>
                <Text variant="bodyLarge" style={{ padding: 16}}>Visit not found</Text>
            </SafeAreaView>
        );
    }

    // the demo client (Anna) has a real family profile, the others are mock data

    const isDemoClient = b.clientName === CURRENT_CLIENT;
    const clientName = isDemoClient ? family.parentName : b.clientName;
    const forChild = b.forWho !== 'me';
    const who = forChild ? b.forWho : clientName;
    const child = isDemoClient ? family.children.find((c) => c.firstName === b.forWho) : undefined;
    const needs = [...(child?.needs ?? []), ... (b.addOns ??[])];
    const area = isDemoClient ? family.area : 'Shared after confirmation';
    const earnings = (b.total * (1 - PLATFORM_FEE)).toFixed(2);

// the conversation is stored under the caregiver's side
    const openChat = () => {
        const c = caregivers.find((x) => x.name === b.caregiverName);
        if (c) router.push({ pathname: '/caregiver-chat/[id]', params: { id: c.id}});
    };

    //open the area in Google Maps (app if installed, otherwise the browser)
    const openMap = () => {
        const query = encodeURIComponent(`${area}, Malta`);
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    };

    const cancel = () => {
        //TODO firebase/stripe : full refund to the client
        cancelBooking(b.id)
        router.back();
    };

    return (
      <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <Text variant="titleLarge">Visit</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={styles.header}>
          <Avatar.Text size={48} label={who.slice(0, 1)} style={{ backgroundColor: '#C5F1F4' }} color="#1D1B16" />
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium">{who}</Text>
            <Text variant="bodyMedium" style={styles.muted}>
              {forChild ? `Guardian: ${clientName} · ` : ''}{formatShort(b.date)}, {b.time}–{endTime(b)}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text variant="titleSmall">Care notes from {clientName}</Text>
          {needs.length > 0 ? (
            <View style={styles.chips}>
              {needs.map((n) => (
                <Chip key={n} compact style={styles.chip}>{n}</Chip>
              ))}
            </View>
          ) : (
            <Text variant="bodyMedium" style={styles.muted}>No special needs.</Text>
          )}
          <Text variant="bodyMedium" style={styles.muted}>{b.service}</Text>
        </View>

        <View style={[styles.card, styles.row]}>
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall">{area}</Text>
            <Text variant="bodySmall" style={styles.muted}>Entrance code shared in chat</Text>
          </View>
          <Button compact onPress={openMap} disabled= {!isDemoClient}>Open map</Button>
        </View>

        <View style={styles.card}>
          <Text variant="titleSmall">Check-in & check-out</Text>
          <View style={styles.row}>
            <Text variant="bodyMedium">Checked in</Text>
            <Text variant="bodyMedium">{b.checkedIn ?? '—'}</Text>
          </View>
          <View style={styles.row}>
            <Text variant="bodyMedium">Checked out</Text>
            <Text variant="bodyMedium">{b.checkedOut ?? '—'}</Text>
          </View>

          {!b.checkedIn && (
            <Button mode="contained" onPress={() => checkIn(b.id)}>Check in</Button>
          )}
          {b.checkedIn && !b.checkedOut && (
            <Button mode="contained" onPress={() => checkOut(b.id)}>Check out</Button>
          )}
          {b.checkedOut && (
            <Text variant="bodyMedium" style={styles.done}>Visit finished</Text>
          )}
          <Text variant="bodySmall" style={styles.muted}>
            Check in when you arrive. {clientName} gets a notification.
          </Text>
        </View>

        <View style={styles.row}>
          <Text variant="bodyMedium" style={styles.muted}>You get after the visit</Text>
          <Text variant="titleMedium">€{earnings}</Text>
        </View>

        <Button mode="outlined" icon="message-outline" onPress={openChat}>Message {clientName}</Button>

        {!b.checkedIn && (
          <Button icon="close" textColor="#BA1A1A" onPress={cancel}>
            Cancel visit (full refund to client)
          </Button>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    screen: { flex:1, backgroundColor: '#FEF9ED'},
    muted: { color: '#5C5646'},
    topBar: { flexDirection: 'row', alignItems: 'center'},
    header: {flexDirection: 'row', alignItems: 'center', gap: 12},
    card: { gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE'},
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6},
    chip: { backgroundColor: '#C5F1F4'},
    done: { color: '#755A00', textAlign: 'center'},
});
