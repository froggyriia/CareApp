import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, IconButton, RadioButton, Text, TextInput } from 'react-native-paper';
import { useFamily, type Child, type Who } from '@/data/family-context';

const OPTIONS: { value: Who; title: string; sub: string }[] = [
  { value: 'me', title: 'Myself', sub: 'I book care for me' },
  { value: 'child', title: 'My child', sub: "I'm the parent or guardian" },
  { value: 'both', title: 'Both', sub: 'Me and my child' },
];
const CARE_NEEDS = ['Babysitting', 'Autism support', 'Mobility help', 'Homework help', 'Medical care'];

const emptyChild = (): Child => ({ firstName: '', birthDate: '', needs: [] });

export default function WhoNeedsCare() {
  const { saveFamily } = useFamily();
  const [who, setWho] = useState<Who>('child');
  const [children, setChildren] = useState<Child[]>([emptyChild()]);
  const [area, setArea] = useState('');

  const hasChild = who === 'child' || who === 'both';

  // Modifie un champ d'un enfant précis dans la liste
  const updateChild = (index: number, changes: Partial<Child>) =>
    setChildren(children.map((c, i) => (i === index ? { ...c, ...changes } : c)));

  const toggleNeed = (index: number, need: string) => {
    const needs = children[index].needs;
    updateChild(index, { needs: needs.includes(need) ? needs.filter((n) => n !== need) : [...needs, need] });
  };

  const findCaregivers = () => {
  saveFamily({ who, children: children.filter((c) => c.firstName.trim() !== ''), area });
  router.replace('/search');
};

  return (
    <SafeAreaView style={styles.screen}>
      <IconButton icon="arrow-left" onPress={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View>
          <Text variant="headlineMedium">Who needs care?</Text>
          <Text variant="bodyMedium" style={styles.muted}>You can change this later</Text>
        </View>

        <View style={{ gap: 8 }}>
          {OPTIONS.map((o) => {
            const selected = who === o.value;
            return (
              <Pressable key={o.value} onPress={() => setWho(o.value)} style={[styles.option, selected && styles.optionSelected]}>
                <RadioButton.Android value={o.value} status={selected ? 'checked' : 'unchecked'} onPress={() => setWho(o.value)} />
                <View>
                  <Text variant="titleMedium">{o.title}</Text>
                  <Text variant="bodyMedium" style={styles.muted}>{o.sub}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {hasChild && (
          <View style={{ gap: 12 }}>
            <Text variant="titleMedium">Your child</Text>
            <Text variant="bodyMedium" style={styles.muted}>
              As the guardian you manage your child's profile, bookings, payments and chats. Your child doesn't need an account.
            </Text>

            {children.map((child, i) => (
              <View key={i} style={styles.childCard}>
                {children.length > 1 && <Text variant="titleSmall">Child {i + 1}</Text>}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TextInput
                    mode="outlined"
                    label="First name"
                    value={child.firstName}
                    onChangeText={(t) => updateChild(i, { firstName: t })}
                    style={{ flex: 1 }}
                  />
                  <TextInput
                    mode="outlined"
                    label="Date of birth"
                    placeholder="DD/MM/YYYY"
                    value={child.birthDate}
                    onChangeText={(t) => updateChild(i, { birthDate: t })}
                    keyboardType="numbers-and-punctuation"
                    style={{ flex: 1 }}
                  />
                </View>
                <Text variant="titleSmall">Care needs</Text>
                <View style={styles.chips}>
                  {CARE_NEEDS.map((need) => {
                    const selected = child.needs.includes(need);
                    return (
                      <Chip
                        key={need}
                        mode="outlined"
                        selected={selected}
                        showSelectedCheck
                        style={selected ? { backgroundColor: '#FFDF93' } : undefined}
                        onPress={() => toggleNeed(i, need)}>
                        {need}
                      </Chip>
                    );
                  })}
                </View>
              </View>
            ))}

            <Button mode="text" icon="plus" onPress={() => setChildren([...children, emptyChild()])} style={{ alignSelf: 'flex-start' }}>
              Add another child
            </Button>
          </View>
        )}

        <TextInput
          mode="outlined"
          label="Your area"
          placeholder="e.g. Sliema"
          value={area}
          onChangeText={setArea}
          left={<TextInput.Icon icon="map-marker-outline" />}
        />

        <Button mode="contained" onPress={findCaregivers}>
          Find caregivers
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  content: { paddingHorizontal: 24, paddingBottom: 24, gap: 20 },
  muted: { color: '#5C5646' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: '#D0C6B4' },
  optionSelected: { backgroundColor: '#FFF1C7', borderColor: '#755A00' },
  childCard: { gap: 12, padding: 12, borderRadius: 16, backgroundColor: '#F5EEDE' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});