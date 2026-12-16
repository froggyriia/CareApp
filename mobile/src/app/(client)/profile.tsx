import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Avatar, Button, Card, Chip, Divider, IconButton, List, ProgressBar, Switch, Text } from 'react-native-paper';
import { caregivers, type Caregiver } from '@/data/mock';
import { CURRENT_CLIENT, isActive, useBookings } from '@/data/bookings-context';
import { useFamily } from '@/data/family-context';
import { useFavorites } from '@/data/favorites';

const REWARD_EVERY = 5; //1 free add-on every 5 confirmed bookings

//what the client loses by booking outside the app
const PROTECTION = [
  { icon: 'shield-check-outline', title: 'Insured visits', text: 'Every visit booked in CareB is covered by our liability insurance.' },
  { icon: 'cash-lock', title: 'Secure payment', text: 'Your card is only charged when the caregiver accepts. Free cancellation within their cancellation window, full refund if they cancel or do not show up.' },
  { icon: 'clipboard-text-clock-outline', title: 'Visit log', text: 'Check-in, check-out and notes for every visit, in one place.' },
  { icon: 'file-document-outline', title: 'Receipts', text: 'Download receipts for your insurer or tax return.' },
] as const;

// one caregiver line: tap to open the profile, message, or book
function CarerRow({ c, subtitle, action, first }: { c: Caregiver; subtitle: string; action: string; first: boolean }) {
  return (
    <View>
      {!first && <Divider />}
      <Pressable
        style={styles.carerRow}
        onPress={() => router.push({ pathname: '/caregiver/[id]', params: { id: c.id } })}>
        <Avatar.Text label={c.initials} size={44} style={{ backgroundColor: c.avatarColor }} color="#1D1B16" />
        <View style={{ flex: 1 }}>
          <Text variant="titleSmall">{c.name}</Text>
          <Text variant="bodySmall" style={styles.muted}>{subtitle}</Text>
        </View>
        <IconButton
          icon="message-outline"
          onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })}
        />
        <Button
          mode="contained-tonal"
          compact
          onPress={() => router.push({ pathname: '/booking/[id]', params: { id: c.id } })}>
          {action}
        </Button>
      </Pressable>
    </View>
  );
}

export default function Profile() {
  const { bookings } = useBookings();
  const { who, children, area, parentName } = useFamily();
  const [notifications, setNotifications] = useState(true);
  const favorites = useFavorites();
  const initials = parentName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  //TODO Firebase: bookings of the connected client
  const myBookings = bookings.filter((b) => b.clientName === CURRENT_CLIENT && isActive(b));
  const confirmed = myBookings.filter((b) => b.status === 'Confirmed');
  const totalSpent = confirmed.reduce((sum, b) => sum + b.total, 0);

  //caregivers the client already had a confirmed visit with
  const booked = caregivers
    .map((c) => ({ c, visits: confirmed.filter((b) => b.caregiverName === c.name) }))
    .filter((x) => x.visits.length > 0);

  //saved with the heart but never booked (a booked one stays in "Booked before")
  const saved = caregivers.filter((c) => favorites.includes(c.id) && !booked.some((x) => x.c.id === c.id));
  
  //people in care, from "Who needs care?"
  const careProfiles = [
    ...(who !== 'child' ? [{ name: 'Me', needs: [] as string[] }] : []),
    ...(who !== 'me' ? children.map((k) => ({ name: k.firstName, needs: k.needs })) : []),
  ];

  const done = confirmed.length % REWARD_EVERY;
  const left = REWARD_EVERY - done;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/*Header*/}
        <View style={styles.header}>
          <Avatar.Text label={initials || '?'} size={64} style={{ backgroundColor: '#FFDF93' }} color="#1D1B16" />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="titleLarge">{parentName}</Text>
            <Text variant="bodyMedium" style={styles.muted}>{area} · Member since 2026</Text>
            <Chip compact icon="check-decagram" style={styles.verified} textStyle={{ color: '#1D706D' }}>
              ID verified
            </Chip>
          </View>
        </View>

                {/* Caregivers already booked: book again in one tap */}
        <Text variant="titleMedium" style={styles.section}>Booked before</Text>
        <Card mode="contained" style={styles.card}>
          {booked.length === 0 ? (
            <Card.Content>
              <Text variant="bodyMedium" style={styles.muted}>
                Caregivers you've had a visit with will appear here, so you can book them again in one tap.
              </Text>
            </Card.Content>
          ) : (
            booked.map(({ c, visits }, i) => (
              <CarerRow
                key={c.id}
                c={c}
                first={i === 0}
                subtitle={`${visits.length} visit${visits.length > 1 ? 's' : ''} · ${c.specialty}`}
                action="Book again"
              />
            ))
          )}
        </Card>

        {/* Saved with the heart in Search */}
        <Text variant="titleMedium" style={styles.section}>Saved caregivers</Text>
        <Card mode="contained" style={styles.card}>
          {saved.length === 0 ? (
            <Card.Content>
              <Text variant="bodyMedium" style={styles.muted}>Tap ♡ on a caregiver in Search to save them here.</Text>
            </Card.Content>
          ) : (
            saved.map((c, i) => (
              <CarerRow key={c.id} c={c} first={i === 0} subtitle={`${c.careType} · ${c.specialty}`} action="Book" />
            ))
          )}
        </Card>

        {/*Care profiles: shared with the caregiver at each booking*/}
        <View style={styles.sectionRow}>
          <Text variant="titleMedium">Care profiles</Text>
          <Button compact onPress={() => router.push('/who-needs-care')}>Edit</Button>
        </View>
        <Card mode="contained" style={styles.card}>
          <Card.Content style={{ gap: 12 }}>
            {careProfiles.map((p) => (
              <View key={p.name} style={{ gap: 6 }}>
                <Text variant="titleSmall">{p.name === 'Me' ? 'Me' : `${p.name} (child)`}</Text>
                <View style={styles.chips}>
                  {p.needs.length === 0 ? (
                    <Text variant="bodySmall" style={styles.muted}>No specific needs</Text>
                  ) : (
                    p.needs.map((n) => (
                      <Chip key={n} compact style={styles.need}>{n}</Chip>
                    ))
                  )}
                </View>
              </View>
            ))}
            <Divider />
            <View style={styles.inline}>
              <MaterialCommunityIcons name="phone-alert-outline" size={20} color="#BA1A1A" />
              <Text variant="bodyMedium" style={{ flex: 1 }}>Emergency contact: Mark B. (partner)</Text>
            </View>
            <Text variant="bodySmall" style={styles.muted}>
              Shared automatically with your caregiver for each booking, so you never have to explain it again.
            </Text>
          </Card.Content>
        </Card>

        {/*CareB protection: what you lose outside the app*/}
        <Card mode="contained" style={[styles.card, { backgroundColor: '#C5F1F4' }]}>
          <Card.Content style={{ gap: 12 }}>
            <Text variant="titleMedium">Your CareB protection</Text>
            {PROTECTION.map((p) => (
              <View key={p.title} style={styles.row}>
                <MaterialCommunityIcons name={p.icon} size={22} color="#1D706D" />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall">{p.title}</Text>
                  <Text variant="bodySmall">{p.text}</Text>
                </View>
              </View>
            ))}
            <Text variant="labelMedium" style={{ color: '#1D706D' }}>
              Only for visits booked and paid through CareB.
            </Text>
          </Card.Content>
        </Card>

        {/* Rewards */}
        <Card mode="contained" style={styles.card}>
          <Card.Content style={{ gap: 8 }}>
            <View style={styles.inline}>
              <MaterialCommunityIcons name="gift-outline" size={22} color="#755A00" />
              <Text variant="titleMedium">CareB rewards</Text>
            </View>
            <ProgressBar progress={done / REWARD_EVERY} color="#755A00" style={styles.progress} />
            <Text variant="bodySmall" style={styles.muted}>
              {left} more booking{left > 1 ? 's' : ''} to get a free add-on (medication reminders or grocery run).
            </Text>
          </Card.Content>
        </Card>

        {/* Payments */}
        <Text variant="titleMedium" style={styles.section}>Payments</Text>
        <Card mode="contained" style={styles.card}>
          <List.Item
            title="Visa •••• 4242"
            description="Default payment method"
            left={(props) => <List.Icon {...props} icon="credit-card-outline" />}
          />
          <Divider />
          <List.Item
            title="Receipts"
            description={`${confirmed.length} receipt${confirmed.length > 1 ? 's' : ''} · €${totalSpent} spent`}
            left={(props) => <List.Icon {...props} icon="receipt" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => router.push('/bookings')}
          />
        </Card>

        {/* Settings */}
        <Text variant="titleMedium" style={styles.section}>Settings</Text>
        <Card mode="contained" style={styles.card}>
          <List.Item
            title="Notifications"
            description="Booking updates and messages"
            left={(props) => <List.Icon {...props} icon="bell-outline" />}
            right={() => <Switch value={notifications} onValueChange={setNotifications} color="#755A00" />}
          />
          <Divider />
          <List.Item
            title="Privacy & data"
            left={(props) => <List.Icon {...props} icon="shield-account-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => router.push('/privacy')}
          />
          <Divider />
          <List.Item
            title="Help & support"
            left={(props) => <List.Icon {...props} icon="help-circle-outline" />}
            right={(props) => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => router.push('/help')}
          />
        </Card>

        {/* Demo shortcut */}
        <Button mode="outlined" icon="swap-horizontal" onPress={() => router.replace('/requests')}>
          Switch to caregiver view
        </Button>
        <Button icon="logout" textColor="#BA1A1A" onPress={() => router.replace('/')}>
          Sign out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 4 },
  muted: { color: '#5C5646' },
  verified: { alignSelf: 'flex-start', backgroundColor: '#C5F1F4' },
  section: { marginTop: 8 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  card: { backgroundColor: '#F5EEDE' },
  carerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  need: { backgroundColor: '#FFDF93' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  progress: { height: 8, borderRadius: 4 },
});