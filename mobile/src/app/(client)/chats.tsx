import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Divider, List, Text } from 'react-native-paper';
import { caregivers } from '@/data/mock';
import { useChats } from '@/data/chats-context';

export default function Chats() {
  const { conversations } = useChats();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FEF9ED' }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingVertical: 16 }}>
        <Text variant="headlineSmall" style={{ paddingHorizontal: 16, marginBottom: 8 }}>Chats</Text>

        {Object.keys(conversations).length === 0 && (
          <Text variant="bodyMedium" style={{ paddingHorizontal: 16, color: '#5C5646' }}>
            No conversations yet. Message a caregiver from their profile.
          </Text>
        )}

        {Object.entries(conversations).map(([caregiverId, messages]) => {
          const c = caregivers.find((x) => x.id === caregiverId);
          const last = messages[messages.length - 1];
          if (!c || !last) return null;
          return (
            <View key={caregiverId}>
              <List.Item
                title={c.name}
                description={`${last.fromMe ? 'You: ' : ''}${last.text}`}
                descriptionNumberOfLines={1}
                left={() => (
                  <Avatar.Text label={c.initials} size={48} style={{ backgroundColor: c.avatarColor, marginLeft: 16 }} color="#1D1B16" />
                )}
                right={() => <Text variant="labelSmall" style={{ color: '#5C5646', alignSelf: 'center' }}>{last.time}</Text>}
                onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })}
              />
              <Divider />
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}