import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Checkbox, IconButton, Text, TextInput } from 'react-native-paper';
import { SetupStep, setupStyles as s } from '@/components/setup-step';
import { addOnsSummary, toAmount, updateSetup, useCaregiverSetup } from '@/data/caregiver-setup';
import { ADD_ON_OPTIONS, type SetupAddOn } from '@/data/mock';

const isSuggested = (name: string) => ADD_ON_OPTIONS.some((a) => a.name === name);

// Step 4 : Add-ons (extras the client can add to a booking)
export default function SetupAddOns() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const setup = useCaregiverSetup();
  const [addOns, setAddOns] = useState<SetupAddOn[]>(setup.addOns);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  const change = (name: string, patch: Partial<SetupAddOn>) =>
    setAddOns((list) => list.map((a) => (a.name === name ? { ...a, ...patch } : a)));

  const addCustom = () => {
    const name = newName.trim();
    if (!name || toAmount(newPrice) === 0 || addOns.some((a) => a.name.toLowerCase() === name.toLowerCase())) return;
    setAddOns((list) => [...list, { name, enabled: true, amount: newPrice }]);
    setNewName('');
    setNewPrice('');
  };

  const allValid = addOns.every((a) => !a.enabled || toAmount(a.amount) > 0);

  const next = () => {
    updateSetup({ addOns });
    // TODO Firebase: save step 4
    if (edit) router.back();
    else router.push('/caregiver-setup/verification');
  };

  return (
    <SetupStep
      step={4}
      title="Add-ons"
      subtitle="Optional extras clients can add when they book. You can skip this step."
      editing={!!edit}
      nextDisabled={!allValid}
      onNext={next}>
      <View style={s.card}>
        {addOns.map((a) => (
          <View key={a.name} style={s.row}>
            <Checkbox.Android status={a.enabled ? 'checked' : 'unchecked'} onPress={() => change(a.name, { enabled: !a.enabled })} />
            <Text variant="bodyLarge" style={{ flex: 1 }} onPress={() => change(a.name, { enabled: !a.enabled })}>
              {a.name}
            </Text>
            <TextInput
              mode="outlined"
              dense
              value={a.amount}
              onChangeText={(t) => change(a.name, { amount: t.replace(/[^0-9.,]/g, '') })}
              keyboardType="decimal-pad"
              left={<TextInput.Affix text="+€" />}
              disabled={!a.enabled}
              error={a.enabled && toAmount(a.amount) === 0}
              style={{ width: 100, backgroundColor: '#FFFFFF' }}
              accessibilityLabel={`${a.name} price`}
            />
            {!isSuggested(a.name) && (
              <IconButton
                icon="close"
                size={18}
                onPress={() => setAddOns((list) => list.filter((x) => x.name !== a.name))}
                accessibilityLabel={`Remove ${a.name}`}
              />
            )}
          </View>
        ))}
      </View>

      <Text variant="titleMedium" style={s.section}>Add your own</Text>
      <View style={s.row}>
        <TextInput mode="outlined" dense label="Name" placeholder="e.g. Dog walking" value={newName} onChangeText={setNewName} style={{ flex: 1 }} />
        <TextInput
          mode="outlined"
          dense
          label="Price"
          value={newPrice}
          onChangeText={(t) => setNewPrice(t.replace(/[^0-9.,]/g, ''))}
          keyboardType="decimal-pad"
          left={<TextInput.Affix text="€" />}
          style={{ width: 100 }}
        />
      </View>
      <Button mode="outlined" icon="plus" onPress={addCustom} disabled={newName.trim() === '' || toAmount(newPrice) === 0} style={{ alignSelf: 'flex-start' }}>
        Add
      </Button>

      <Text variant="titleMedium" style={s.section}>Clients will see</Text>
      <Text variant="bodyMedium" style={s.muted}>{addOnsSummary({ ...setup, addOns })}</Text>
    </SetupStep>
  );
}
