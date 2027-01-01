import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, IconButton, Text, TextInput } from 'react-native-paper';
import { caregivers } from '@/data/mock';
import { useChats } from '@/data/chats-context';
import { useAccount } from '@/data/auth-context';
import { STATUS_COLORS, isActive, useBookings } from '@/data/bookings-context';
import { formatShort } from '@/data/dates';
import { hideContactInfo } from '@/data/contact-filter';


export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { conversations, sendMessage } = useChats();
  const { bookings } = useBookings();
  const { uid } = useAccount();
  const [text, setText] = useState('');
  const [notice, setNotice] = useState(false);
  
  //hide the notice after 5 seconds
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(false), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const c = caregivers.find((x) => x.id === id);
  if (!c) return <Text style={{ padding: 24 }}>Conversation not found</Text>;

  const firstName = c.name.split(' ')[0];
  const messages = conversations[c.id] ?? [];
  //reservation linked to this caregiver for the current client (if any)
  const booking = bookings.find((b) => isActive(b) && b.clientId === uid && b.caregiverId === c.id);
  //contact details can only be shared once the booking is confirmed
  const canShareContact = booking?.status === 'Confirmed';
  
  const send = () => {
    const t = text.trim();
    if (!t) return;
    const { text: safeText, hidden } = canShareContact ? { text: t, hidden: false } : hideContactInfo(t);
    sendMessage(c.id, safeText);
    setNotice(hidden);
    setText('');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <IconButton icon="arrow-left" onPress={() => router.back()} />
          <Avatar.Text label={c.initials} size={40} style={{ backgroundColor: c.avatarColor }} color="#1D1B16" />
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium">{c.name}</Text>
            <Text variant="bodySmall" style={styles.muted}>Usually replies within an hour</Text>
          </View>
        </View>

        {booking && (
          <View style={styles.banner}>
            <Text variant="bodyMedium" style={{ flex: 1 }}>
              Visit for {booking.forWho === 'me' ? 'you' : booking.forWho} · {formatShort(booking.date)}, {booking.time}
            </Text>
            <Text
              variant="labelMedium"
              style={[styles.status, { backgroundColor: STATUS_COLORS[booking.status] }]}>
              {booking.status}
            </Text>
          </View>
        )}

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          {messages.length === 0 && (
            <Text variant="bodyMedium" style={[styles.muted, { textAlign: 'center' }]}>
              Say hello to {firstName} 👋
            </Text>
          )}
          {messages.map((m) => (
            <View key={m.id} style={[styles.bubble, m.fromMe ? styles.mine : styles.theirs]}>
              <Text variant="bodyLarge" style={{ color: m.fromMe ? '#FFFFFF' : '#1D1B16' }}>{m.fromMe || canShareContact ? m.text : hideContactInfo(m.text).text}</Text>
              <Text variant="labelSmall" style={{ color: m.fromMe ? '#F5EEDE' : '#5C5646', alignSelf: 'flex-end' }}>
                {m.time}
              </Text>
            </View>
          ))}
        </ScrollView>

        {notice && (
          <Text variant="bodySmall" style={styles.notice}>
            For your safety, phone numbers and email addresses are hidden until your booking is confirmed.
          </Text>
        )}
        
        <View style={styles.inputBar}>
          <TextInput
            mode="outlined"
            placeholder="Message"
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            returnKeyType="send"
            dense
            style={{ flex: 1 }}
          />
          <IconButton
            icon="send"
            mode="contained"
            containerColor="#755A00"
            iconColor="#FFFFFF"
            disabled={text.trim() === ''}
            onPress={send}
            accessibilityLabel="Send message"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 16 },
  muted: { color: '#5C5646' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, padding: 12, borderRadius: 12, backgroundColor: '#F5EEDE' },
  status: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 16, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#755A00', borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#F5EEDE', borderBottomLeftRadius: 4 },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8 },
  notice: { marginHorizontal: 16, padding:8, borderRadius: 8, backgroundColor: '#C5F1F4', color: '#1D706D'},
});