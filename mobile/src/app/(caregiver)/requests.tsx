import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Text } from 'react-native-paper';
import { careRequests, CareRequest } from '@/data/mock';

export default function Requests() {
    const [requests, setRequests] = useState<CareRequest[]>(careRequests);

    //TODO : firebase to save the answer (accepted/declined)
    const answer = (id: string) => {
        setRequests((list) => list.filter((r) => r.id !== id));
    };

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
                <Text variant="headlineSmall">Requests</Text>
                <Text variant="bodyMedium" style={styles.muted}>
                    {requests.length} waiting for your answer
                </Text>

                {requests.length === 0 && (
                    <Text variant="bodyMedium" style={styles.muted}> No new requests.</Text>
                )}

                {requests.map((r) => (
                    <View key={r.id} style={styles.card}>
                        <View style={styles.header}>
                            <Avatar.Text size={44} label={r.initials} style={{ backgroundColor: r.avatarColor }} />
                            <View style={{ flex: 1 }}>
                                <Text variant="titleMedium">
                                    {r.clientName}{r.forWho ? ` for ${r.forWho}` : ''}
                                </Text>
                                <Text variant="bodyMedium" style={styles.muted}>{r.service}</Text>
                            </View>
                            <Text variant="labelMedium" style={styles.badge}>{r.hoursLeft} h left</Text>

                        </View>

                        <View style={styles.row}>
                            <Text variant="bodyMedium" style={styles.muted}>When</Text>
                            <Text variant="bodyMedium">{r.when}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text variant="bodyMedium" style={styles.muted}>Add-ons</Text>
                            <Text variant="bodyMedium">{r.addOns}</Text>
                        </View>
                        <View style={styles.row}>
                            <Text variant="bodyMedium" style={styles.muted}>You get</Text>
                            <Text variant="titleSmall">{r.earnings}</Text>
                        </View>

                        <View style={styles.buttons}>
                            <Button mode="outlined" style={{ flex: 1 }} onPress={() => answer(r.id)}>Decline</Button>
                            <Button mode="contained" style={{ flex: 1 }} onPress={() => answer(r.id)}>Accept</Button>
                        </View>
                    </View>
                ))}

                <Text variant="bodyMedium" style={[styles.muted, { textAlign: 'center' }]}>
                    Unanswered requests expire after 24 h and the client's hold is released.
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FEF9ED' },
    muted: { color: '#5C5646' },
    card: { gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE' },
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
    badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden', backgroundColor: '#FFDF93' },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    buttons: { flexDirection: 'row', gap: 12, marginTop: 8 },
});