import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Divider, List, Text } from 'react-native-paper';
import { caregivers } from '@/data/mock';
import { useChats } from '@/data/chats-context';
import { useFamily } from '@/data/family-context';

export default function CaregiverChats() {
    const { conversations } = useChats();
    const { parentName } = useFamily();

    // the messages of the demo client (Anna), seen from the caregiver side
    // TODO firebase : only the conversations of the connected caregiver, with all their clients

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

                {list.map(([caregiverId, messages]) => {
                    const c = caregivers.find((x) => x.id === caregiverId);
                    const last = messages[messages.length - 1];
                    if (!c) return null;

                    //fromMe = sent by the client, so here it is the other person
                    const initials = parentName.split(' ').map((w) => w[0]).join('').slice(0, 2);
                    return (
                        <View key={caregiverId}>
                            <List.Item
                            title={parentName}
                            description={`${last.fromMe ? '' : 'You:'}${last.text}`}
                            descriptionNumberOfLines={1}
                            left={() => (
                                <Avatar.Text label={initials} size={48} style={{ backgroundColor: '#FFDF93', marginLeft: 16}} color="#1D1B16" />
                            )}
                            right={() => <Text variant="labelSmall" style={{ color: '#5C5646', alignSelf: 'center'}}>{last.time}</Text>}
                            onPress={() => router.push({ pathname: '/caregiver-chat/[id]', params: { id: c.id}})}
                        />
                        <Divider />
                        </View>
                    );
                })}
            </ScrollView>
        </SafeAreaView>
    );
}