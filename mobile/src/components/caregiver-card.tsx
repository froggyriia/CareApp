import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar, IconButton, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Caregiver } from '@/data/mock';
import { toggleFavorite, useFavorites } from '@/data/favorites';

type Props = { caregiver: Caregiver; onPress?: () => void };

export function CaregiverCard({ caregiver: c, onPress }: Props) {
  const saved = useFavorites().includes(c.id);

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Avatar.Text label={c.initials} size={56} style={{ backgroundColor: c.avatarColor }} color="#1D1B16" />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.row}>
          <Text variant="titleMedium">{c.name}</Text>
          {c.verified && <MaterialCommunityIcons name="check-decagram" size={18} color="#1D706D" />}
        </View>
        <Text variant="bodyMedium" style={{ color: '#5C5646' }}>{c.specialty}</Text>
        <View style={styles.row}>
          <MaterialCommunityIcons name="star" size={16} color="#B8860B" />
          <Text variant="bodyMedium">{c.rating}</Text>
          <Text variant="bodyMedium" style={{ color: '#5C5646' }}>{c.careType} · {c.specialty}</Text>
        </View>
        <Text variant="labelLarge">{c.priceFrom}</Text>
      </View>
      {/* save / unsave the caregiver, without opening the profile */}
      <IconButton
        icon={saved ? 'heart' : 'heart-outline'}
        iconColor={saved ? '#BA1A1A' : '#1D1B16'}
        size={24}
        style={{ margin: 0 }}
        onPress={() => toggleFavorite(c.id)}
        accessibilityLabel={saved ? `Remove ${c.name} from saved caregivers` : `Save ${c.name}`}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 16, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});