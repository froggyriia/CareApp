import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, Searchbar, Text } from 'react-native-paper';
import { CaregiverCard } from '@/components/caregiver-card';
import { caregivers, type CareType } from '@/data/mock';
import { router } from 'expo-router';

const CARE_TYPES: CareType[] = ['Elderly care', 'Child care'];
const selectedStyle = { backgroundColor: '#FFDF93', borderColor: '#FFDF93' };

export default function Search() {
  const [query, setQuery] = useState('');
  const [careType, setCareType] = useState<CareType | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const results = caregivers
    .filter((c) => careType === null || c.careType === careType)
    .filter((c) => !verifiedOnly || c.verified)
    .filter((c) => `${c.name} ${c.careType} ${c.specialty}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.rating - a.rating);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FEF9ED' }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Searchbar
          placeholder="Search caregivers or services"
          value={query}
          onChangeText={setQuery}
          style={{ backgroundColor: '#EFE8D8' }}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip icon="tune-variant" mode="outlined">Filters</Chip>
          {CARE_TYPES.map((t) => (
            <Chip
              key={t}
              mode="outlined"
              selected={careType === t}
              showSelectedCheck
              style={careType === t ? selectedStyle : undefined}
              // un 2e appui sur le même filtre l'enlève
              onPress={() => setCareType(careType === t ? null : t)}>
              {t}
            </Chip>
          ))}
          <Chip
            mode="outlined"
            selected={verifiedOnly}
            showSelectedCheck
            style={verifiedOnly ? selectedStyle : undefined}
            onPress={() => setVerifiedOnly(!verifiedOnly)}>
            Verified only
          </Chip>
        </ScrollView>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="titleSmall">Caregivers near you</Text>
          <Text variant="titleSmall" style={{ color: '#755A00' }}>Sort: Top rated</Text>
        </View>

               {results.length === 0 && <Text variant="bodyMedium">No caregivers match your search.</Text>}
        {results.map((c) => (
          <CaregiverCard
            key={c.id}
            caregiver={c}
            onPress={() => router.push({ pathname: '/caregiver/[id]', params: { id: c.id } })}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}