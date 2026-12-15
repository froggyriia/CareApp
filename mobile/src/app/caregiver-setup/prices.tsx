import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Switch, Text, TextInput } from 'react-native-paper';
import { SetupStep, setupStyles as s } from '@/components/setup-step';
import { PLATFORM_FEE, formatEuro, toAmount, updateSetup, useCaregiverSetup } from '@/data/caregiver-setup';
import type { PriceKey, SetupPrice } from '@/data/mock';

// Step 3 : Prices (one-time visit, weekly, monthly, yearly plans)
export default function SetupPrices() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const setup = useCaregiverSetup();
  const [prices, setPrices] = useState<SetupPrice[]>(setup.prices);

  const change = (key: PriceKey, patch: Partial<SetupPrice>) =>
    setPrices((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  const enabled = prices.filter((p) => p.enabled);
  const allValid = enabled.every((p) => toAmount(p.amount) > 0);
  const canContinue = enabled.length > 0 && allValid;

  const next = () => {
    updateSetup({ prices });
    // TODO Firebase: save step 3 (and later create the Stripe prices for the plans)
    if (edit) router.back();
    else router.push('/caregiver-setup/add-ons');
  };

  return (
    <SetupStep
      step={3}
      title="Prices"
      subtitle="Choose what you offer. Clients pay in the app; CareB keeps 10% to cover insurance and payments."
      editing={!!edit}
      nextDisabled={!canContinue}
      onNext={next}>
      {prices.map((p) => {
        const amount = toAmount(p.amount);
        const invalid = p.enabled && amount === 0;
        return (
          <View key={p.key} style={[s.card, !p.enabled && { opacity: 0.6 }]}>
            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium">{p.label}</Text>
                <Text variant="bodySmall" style={s.muted}>{p.hint}</Text>
              </View>
              <Switch value={p.enabled} onValueChange={(v) => change(p.key, { enabled: v })} />
            </View>

            {p.enabled && (
              <View style={s.row}>
                <TextInput
                  mode="outlined"
                  dense
                  label="Price"
                  value={p.amount}
                  onChangeText={(t) => change(p.key, { amount: t.replace(/[^0-9.,]/g, '') })}
                  keyboardType="decimal-pad"
                  left={<TextInput.Affix text="€" />}
                  error={invalid}
                  style={{ width: 140, backgroundColor: '#FFFFFF' }}
                />
                <Text variant="bodyMedium" style={[s.muted, { flex: 1 }]}>
                  {invalid ? 'Enter a price' : `You get ${formatEuro(amount * (1 - PLATFORM_FEE))}`}
                </Text>
              </View>
            )}
          </View>
        );
      })}

      {enabled.length === 0 && (
        <Text variant="bodyMedium" style={{ color: '#BA1A1A' }}>Switch on at least one option.</Text>
      )}

      <Text variant="bodySmall" style={s.muted}>
        Clients see: free cancellation up to 24 h before. Later cancellations: €10 fee.
      </Text>
    </SetupStep>
  );
}
