import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Divider, List, Text } from 'react-native-paper';
import { useChats } from '@/data/chats-context';
import { clientNameOf, useBookings } from '@/data/bookings-context';

export default function CaregiverChats() {
    const { conversations } = useChats();
    const { bookings } = useBookings();

    // conversations of the signed-in caregiver, one per client (key = clientId)
    // TODO firebase : chats where participants contains uid

    const list = Object.entries(conversations).filter(([, messages]) => messages.length > 0);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FEF9ED'}} edges= {['top']}>
            <ScrollView contentContainerStyle={{ paddingVertical: 16}}>
                <Text variant="headlineSmall" style={{ paddingHorizontal: 16, marginBottom: 8}}>Chats</Text>

                {list.length === 0 && (
                    <Text variant='bodyMedium' style={{ paddingHorizontal: 16, color: '#5C5646'}}>
                        No conversation yet. Client can message you from your profile.
                    </Text>
                )}

                {list.map(([clientId, messages]) => {
                    const last = messages[messages.length - 1];
                    const clientName = clientNameOf(clientId, bookings);

                    //fromMe = sent by the client, so here it is the other person
                    const initials = clientName.split(' ').map((w) => w[0]).join('').slice(0, 2);
                    return (
                        <View key={clientId}>
                            <List.Item
                            title={clientName}
                            description={`${last.fromMe ? '' : 'You:'}${last.text}`}
                            descriptionNumberOfLines={1}
                            left={() => (
                                <Avatar.Text label={initials} size={48} style={{ backgroundColor: '#FFDF93', marginLeft: 16}} color="#1D1B16" />
                            )}
                            right={() => <Text variant="labelSmall" style={{ color: '#5C5646', alignSelf: 'center'}}>{last.time}</Text>}
                            onPress={() => router.push({ pathname: '/caregiver-chat/[id]', params: { id: clientId }})}
                        />
                        <Divider />
                        </View>
                    );
                })}
            </ScrollView>
        </SafeAreaView>
    );
}