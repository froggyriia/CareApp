import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Divider, IconButton, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { caregivers, getProfile } from '@/data/mock';
import { toggleFavorite, useFavorites } from '@/data/favorites';

function Badge({ label }: { label: string }) {
  return (
    <View style={styles.badge}>
      <MaterialCommunityIcons name="check-decagram" size={16} color="#00363A" />
      <Text variant="labelLarge" style={{ color: '#00363A' }}>{label}</Text>
    </View>
  );
}

export default function CaregiverProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const favorites = useFavorites();
  const c = caregivers.find((x) => x.id === id);
  if (!c) return <Text style={{ padding: 24 }}>Caregiver not found</Text>;
  const p = getProfile(c.id);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <IconButton
          icon={favorites.includes(c.id) ? 'heart' : 'heart-outline'}
          iconColor={favorites.includes(c.id) ? '#BA1A1A' : '#1D1B16'}
          onPress={() => toggleFavorite(c.id)}
        />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
        <View style={styles.row}>
          <Avatar.Text label={c.initials} size={80} style={{ backgroundColor: c.avatarColor }} color="#1D1B16" />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="headlineSmall">{c.name}</Text>
            <Text variant="bodyMedium" style={styles.muted}>{c.careType} · {p.years} years' experience</Text>
            <View style={styles.row}>
              <MaterialCommunityIcons name="star" size={16} color="#B8860B" />
              <Text variant="bodyMedium">{c.rating} · {c.reviews} reviews</Text>
            </View>
          </View>
        </View>

        {c.verified && (
          <View style={[styles.row, { flexWrap: 'wrap', gap: 8 }]}>
            <Badge label="ID verified" />
            <Badge label={`${p.certificates.length} certificates checked`} />
          </View>
        )}

        <View style={{ gap: 8 }}>
          <Text variant="titleMedium">About</Text>
          <Text variant="bodyLarge">{p.about}</Text>
        </View>

        <View>
          <Text variant="titleMedium" style={{ marginBottom: 4 }}>Certificates</Text>
          {p.certificates.map((cert) => (
            <View key={cert}>
              <View style={styles.line}>
                <Text variant="bodyLarge" style={{ flex: 1 }}>{cert}</Text>
                <Text variant="labelLarge" style={{ color: '#1D706D' }}>Checked</Text>
              </View>
              <Divider />
            </View>
          ))}
        </View>

        <View>
          <Text variant="titleMedium" style={{ marginBottom: 4 }}>Services & prices</Text>
          {p.prices.map((item) => (
            <View key={item.label}>
              <View style={styles.line}>
                <Text variant="bodyLarge" style={{ flex: 1 }}>{item.label}</Text>
                <Text variant="titleMedium">{item.price}</Text>
              </View>
              <Divider />
            </View>
          ))}
          <Text variant="bodyMedium" style={[styles.muted, { marginTop: 8 }]}>{p.add0ons}</Text>
        </View>

        <Text variant="bodySmall" style={styles.muted}>
          Free cancellation up to 24 h before. Later cancellations: €10 fee.
        </Text>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Button mode="outlined" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: c.id } })}>
          Message
        </Button>
       <Button
            mode="contained"
            style={{ flex: 1.4 }}
            onPress={() => router.push({ pathname: '/booking/[id]', params: { id: c.id } })}>
            Request booking
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  muted: { color: '#5C5646' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#C5F1F4', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  line: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  bottomBar: { flexDirection: 'row', gap: 12, padding: 16, backgroundColor: '#F5EEDE' },
});