import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Chip, Text } from 'react-native-paper';
import { SetupStep, setupStyles as s } from '@/components/setup-step';
import { updateSetup, useCaregiverSetup } from '@/data/caregiver-setup';
import type { CheckStatus } from '@/data/mock';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

const STATUS: Record<CheckStatus, { label: string; bg: string; color: string }> = {
  todo: { label: 'To do', bg: '#FFDF93', color: '#1D1B16' },
  pending: { label: 'In review', bg: '#E7DDF6', color: '#1D1B16' },
  verified: { label: 'Verified', bg: '#C5F1F4', color: '#1D706D' },
};

function CheckCard({ icon, title, text, status, action, onPress }: {
  icon: IconName; title: string; text: string; status: CheckStatus; action: string; onPress: () => void;
}) {
  const st = STATUS[status];
  return (
    <View style={s.card}>
      <View style={s.row}>
        <MaterialCommunityIcons name={icon} size={28} color="#1D1B16" />
        <Text variant="titleMedium" style={{ flex: 1 }}>{title}</Text>
        <Chip compact style={{ backgroundColor: st.bg }} textStyle={{ color: st.color }}>{st.label}</Chip>
      </View>
      <Text variant="bodyMedium" style={s.muted}>{text}</Text>
      {status === 'todo' && (
        <Button mode="contained-tonal" onPress={onPress} style={{ alignSelf: 'flex-start' }}>{action}</Button>
      )}
    </View>
  );
}

// Step 5 : Verification (ID, police conduct certificate, payouts with Stripe)
export default function SetupVerification() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const setup = useCaregiverSetup();
  const [idCheck, setIdCheck] = useState<CheckStatus>(setup.idCheck);
  const [conduct, setConduct] = useState<CheckStatus>(setup.conductCertificate);
  const [payouts, setPayouts] = useState<CheckStatus>(setup.payouts);

  const certsUploaded = setup.certificates.filter((c) => c.uploaded).length;
  const allStarted = idCheck !== 'todo' && conduct !== 'todo' && payouts !== 'todo';

  const next = () => {
    updateSetup({ idCheck, conductCertificate: conduct, payouts });
    // TODO Firebase: save step 5
    if (edit) {
      router.back();
      return;
    }
    // close the setup steps first, so "Save my hours" on Availability (step 6) lands on the Profile tab
    router.dismissTo('/caregiver-profile');
    router.push('/availability');
  };

  return (
    <SetupStep
      step={5}
      title="Verification"
      subtitle="Families only see verified caregivers in search. Checks usually take 1–2 working days."
      editing={!!edit}
      nextLabel="Next: availability"
      nextDisabled={!allStarted}
      onNext={next}>
      <CheckCard
        icon="card-account-details-outline"
        title="ID check"
        text="Take a photo of your ID card or passport, then a selfie."
        status={idCheck}
        action="Start ID check"
        // TODO : Stripe Identity (or the Connect onboarding) and set to 'verified' from the webhook
        onPress={() => setIdCheck('pending')}
      />
      <CheckCard
        icon="shield-account-outline"
        title="Police conduct certificate"
        text="Upload a certificate issued in the last 6 months. Required to work with children and vulnerable adults."
        status={conduct}
        action="Upload certificate"
        // TODO : document picker + Firebase Storage, checked by an admin
        onPress={() => setConduct('pending')}
      />
      <CheckCard
        icon="bank-outline"
        title="Payouts"
        text="Connect a bank account with Stripe so you get paid after each visit."
        status={payouts}
        action="Set up payouts"
        // TODO : call the server (POST /caregivers) and open the Stripe-hosted onboarding link
        onPress={() => setPayouts('pending')}
      />

      <View style={[s.card, { backgroundColor: '#FEF9ED', borderWidth: 1, borderColor: '#D0C6B4' }]}>
        <View style={s.row}>
          <MaterialCommunityIcons name="certificate-outline" size={24} color="#1D1B16" />
          <Text variant="bodyMedium" style={{ flex: 1 }}>
            {certsUploaded} of {setup.certificates.length} certificates uploaded. CareB checks them with the issuer.
          </Text>
        </View>
        {certsUploaded < setup.certificates.length && (
          <Button compact onPress={() => router.push({ pathname: '/caregiver-setup/cv', params: { edit: '1' } })} style={{ alignSelf: 'flex-start' }}>
            Upload the rest
          </Button>
        )}
      </View>

      {!allStarted && (
        <Text variant="bodySmall" style={s.muted}>Start the 3 checks to continue. You can set your hours while we review them.</Text>
      )}
    </SetupStep>
  );
}
