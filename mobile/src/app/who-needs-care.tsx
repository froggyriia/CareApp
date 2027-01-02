import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Chip, HelperText, IconButton, RadioButton, Text, TextInput } from 'react-native-paper';
import { useFamily, type Child, type Who } from '@/data/family-context';

const OPTIONS: { value: Who; title: string; sub: string }[] = [
  { value: 'me', title: 'Myself', sub: 'I book care for me' },
  { value: 'child', title: 'My child', sub: "I'm the parent or guardian" },
  { value: 'both', title: 'Both', sub: 'Me and my child' },
];
const CARE_NEEDS = ['Babysitting', 'Autism support', 'Mobility help', 'Homework help', 'Medical care'];

const emptyChild = (): Child => ({ firstName: '', birthDate: '', needs: [] });

//adds the slashes while typing: "01022018" -> "01/02/2018"
const formatDate = (text: string) => {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

//returns an error message, or '' if the date is fine (or not finished yet)
const birthDateError = (value: string) => {
  if (value.length < 10) return '';
  const [d, m, y] = value.split('/').map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return 'This date does not exist';
  const now = new Date();
  if (date > now) return 'This date is in the future';
  const age = (now.getTime() - date.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
  if (age >= 18) return 'Your child must be under 18';
  return '';
};

const isValidBirthDate = (value: string) => value.length === 10 && birthDateError(value) === '';

export default function WhoNeedsCare() {
  const { saveFamily } = useFamily();
  const [who, setWho] = useState<Who>('child');
  const [children, setChildren] = useState<Child[]>([emptyChild()]);
  const [area, setArea] = useState('');

  const hasChild = who === 'child' || who === 'both';
  const namedChildren = children.filter((c) => c.firstName.trim() !== '');

  //with a child: at least one named child, and every named child has a valid date of birth
  const canContinue = !hasChild || (namedChildren.length > 0 && namedChildren.every((c) => isValidBirthDate(c.birthDate)));

  //changes one field of one child in the list
  const updateChild = (index: number, changes: Partial<Child>) =>
    setChildren(children.map((c, i) => (i === index ? { ...c, ...changes } : c)));

  const toggleNeed = (index: number, need: string) => {
    const needs = children[index].needs;
    updateChild(index, { needs: needs.includes(need) ? needs.filter((n) => n !== need) : [...needs, need] });
  };

  const findCaregivers = () => {
    saveFamily({ who, children: hasChild ? namedChildren : [], area });
    //the tabs are already below this screen (after sign up or from Profile > Edit)
    router.dismissTo('/search');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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

              {children.map((child, i) => {
                const error = birthDateError(child.birthDate);
                return (
                  <View key={i} style={styles.childCard}>
                    {children.length > 1 && <Text variant="titleSmall">Child {i + 1}</Text>}
                    <View>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TextInput
                          mode="outlined"
                          label="First name"
                          value={child.firstName}
                          onChangeText={(t) => updateChild(i, { firstName: t })}
                          autoCapitalize="words"
                          style={{ flex: 1 }}
                        />
                        <TextInput
                          mode="outlined"
                          label="Date of birth"
                          placeholder="DD/MM/YYYY"
                          value={child.birthDate}
                          onChangeText={(t) => updateChild(i, { birthDate: formatDate(t) })}
                          keyboardType="number-pad"
                          maxLength={10}
                          error={error !== ''}
                          style={{ flex: 1 }}
                        />
                      </View>
                      {error !== '' && (
                        <HelperText type="error" style={{ textAlign: 'right' }}>{error}</HelperText>
                      )}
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
                );
              })}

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
            autoCapitalize="words"
            left={<TextInput.Icon icon="map-marker-outline" />}
          />

          <View>
            <Button mode="contained" onPress={findCaregivers} disabled={!canContinue}>
              Find caregivers
            </Button>
            {!canContinue && (
              <HelperText type="info">Add your child's first name and date of birth to continue</HelperText>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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