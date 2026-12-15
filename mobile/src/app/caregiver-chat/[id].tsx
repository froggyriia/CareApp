import { useRef, useState, type ComponentRef } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, IconButton, Text, TextInput } from "react-native-paper";
import { caregivers } from "@/data/mock";
import { useChats } from "@/data/chats-context";
import { CURRENT_CLIENT, STATUS_COLORS, isActive, useBookings } from "@/data/bookings-context";
import { formatShort } from "@/data/dates";
import { useFamily } from "@/data/family-context";
import { hideContactInfo } from "@/data/contact-filter";

// caregiver side of a conversation : same message as the client chat,
// but "fromMe" (sent by the client) is shown in the left
export default function CaregiverChat(){
    const { id} = useLocalSearchParams<{ id: string}>();
    const { conversations, replyAsCaregiver} = useChats();
    const { bookings} = useBookings();
    const { parentName} = useFamily();
    const [ text, setText] = useState('');
    const [ notice, setNotice] = useState(false);
    const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

    const c = caregivers.find((x) => x.id === id);
    if (!c) return <Text style={{ padding: 24}}>Conversation not found</Text>;

    const messages = conversations [c.id] ?? [];
    const initials = parentName.split(' ').map((w) => w[0]).join('').slice(0, 2);
    //booking between this client and this caregiver (if any)
    const booking = bookings.find((b) => isActive(b) && b.clientName === CURRENT_CLIENT && b.caregiverName === c.name);
    // contact details only once the booking is confirmed
    const canShareContact = booking?.status === 'Confirmed';

    const send = () => {
        const  t = text.trim();
        if(!t) return;
        const { text: safeText, hidden} = canShareContact ? { text: t, hidden: false} : hideContactInfo(t);
        replyAsCaregiver(c.id, safeText);
        setNotice(hidden);
        setText('');
    };

    return (
        <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <IconButton icon="arrow-left" onPress={() => router.back()} />
          <Avatar.Text label={initials} size={40} style={{ backgroundColor: '#FFDF93' }} color="#1D1B16" />
          <Text variant="titleMedium" style={{ flex: 1 }}>{parentName}</Text>
        </View>

        {booking && (
          <View style={styles.banner}>
            <Text variant="bodyMedium" style={{ flex: 1 }}>
              Visit for {booking.forWho === 'me' ? parentName : booking.forWho} · {formatShort(booking.date)}, {booking.time}
            </Text>
            <Text variant="labelMedium" style={[styles.status, { backgroundColor: STATUS_COLORS[booking.status] }]}>
              {booking.status}
            </Text>
          </View>
        )}

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          {messages.length === 0 && (
            <Text variant="bodyMedium" style={[styles.muted, { textAlign: 'center' }]}>Say hello to {parentName}</Text>
          )}
          {messages.map((m) => {
            const mine = !m.fromMe; // the caregiver's messages
            return (
              <View key={m.id} style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                <Text variant="bodyLarge" style={{ color: mine ? '#FFFFFF' : '#1D1B16' }}>
                  {mine || canShareContact ? m.text : hideContactInfo(m.text).text}
                </Text>
                <Text variant="labelSmall" style={{ color: mine ? '#F5EEDE' : '#5C5646', alignSelf: 'flex-end' }}>{m.time}</Text>
              </View>
            );
          })}
        </ScrollView>

        {notice && (
          <Text variant="bodySmall" style={styles.notice}>
            Phone numbers and email addresses are hidden until the booking is confirmed.
          </Text>
        )}

        <View style={styles.inputBar}>
          <TextInput mode="outlined" placeholder="Message" value={text} onChangeText={setText} onSubmitEditing={send} returnKeyType="send" dense style={{ flex: 1 }} />
          <IconButton icon="send" mode="contained" containerColor="#755A00" iconColor="#FFFFFF" disabled={text.trim() === ''} onPress={send} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FEF9ED'},
    header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 16},
    muted: { color: '#5C5646'},
    banner: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, padding: 12, borderRadius:12, backgroundColor: '#F5EEDE'},
    status: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden'},
    bubble: {maxWidth: '80%', padding: 12, borderRadius: 16, gap: 4 },
    mine: {alignSelf: 'flex-end', backgroundColor: '#755A00', borderBottomRightRadius: 4},
    theirs: {alignSelf: 'flex-start', backgroundColor: '#F5EEDE', borderBottomLeftRadius : 4},
    inputBar: { flexDirection: 'row', alignItems: 'center', gap:4, paddingHorizontal: 12, paddingVertical: 8},
    notice: { marginHorizontal: 16, padding: 8, borderRadius: 8, backgroundColor: '#C5F1F4', color: '#1D706D'},
});