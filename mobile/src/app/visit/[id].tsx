import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View, Linking } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, Button, Chip, IconButton, Text } from "react-native-paper";
import { useBookings, type Booking } from "@/data/bookings-context";
import { formatShort } from "@/data/dates";
import { demoClients } from "@/data/mock";
import { mapFirebaseError } from "@/hooks/use-firebase-error-handler";

const PLATFORM_FEE = 0.1 //CareB keeps 10% of each payment

//end time of a visit : one-time visit = 3h, other services = 2h
const endTime = (b: Booking) =>{
    const [h, m] = b.time.split(':').map(Number);
    const hours = b.service.startsWith('One-time') ? 3 : 2;
    return `${String(h + hours).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

};

export default function Visit() {
    const { id } = useLocalSearchParams<{ id: string}>();
    const { bookings, checkIn, checkOut } = useBookings();
    const [busy, setBusy] = useState(false);

    const b = bookings.find((x) => x.id === id);
    if (!b) {
        return (
            <SafeAreaView style={styles.screen}>
                <IconButton icon="arrow-left" onPress={() => router.back()}/>
                <Text variant="bodyLarge" style={{ padding: 16}}>Visit not found</Text>
            </SafeAreaView>
        );
    }

    // care needs come with the booking (copied at request time). The demo clients from mock.ts
    // still fill the area and old bookings, until the client's profile is in the booking too
    const demoClient = demoClients.find((c) => c.id === b.clientId);
    const clientName = b.clientName;
    const forChild = b.forWho !== 'me';
    const who = forChild ? (b.childFirstName ?? b.forWho) : clientName;
    const child = demoClient?.children?.find((c) => c.firstName === b.forWho);
    const needs = [...(b.careNeeds ?? child?.needs ?? []), ... (b.addOns ??[])];
    const area = demoClient?.area ?? 'Shared after confirmation';
    const earnings = (b.total * (1 - PLATFORM_FEE)).toFixed(2);

    // the conversation with this client (key = clientId)
    const openChat = () => router.push({ pathname: '/caregiver-chat/[id]', params: { id: b.clientId } });

    //open the area in Google Maps (app if installed, otherwise the browser)
    const openMap = () => {
        const query = encodeURIComponent(`${area}, Malta`);
        Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    };

    // check-in and check-out are timestamps set by the server; the rules only allow them on a Confirmed visit
    const update = async (action: (id: string) => Promise<void>, failTitle: string) => {
        setBusy(true);
        try {
            await action(b.id);
        } catch (err) {
            Alert.alert(failTitle, mapFirebaseError(err));
        } finally {
            setBusy(false);
        }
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
          <Button compact onPress={openMap} disabled={!demoClient?.area}>Open map</Button>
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
            <Button mode="contained" loading={busy} disabled={busy} onPress={() => update(checkIn, "Couldn't check in")}>Check in</Button>
          )}
          {b.checkedIn && !b.checkedOut && (
            <Button mode="contained" loading={busy} disabled={busy} onPress={() => update(checkOut, "Couldn't check out")}>Check out</Button>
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

        {/* Cancelling a confirmed visit needs a refund and a fee (server/Cloud Function), not in the app yet */}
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
