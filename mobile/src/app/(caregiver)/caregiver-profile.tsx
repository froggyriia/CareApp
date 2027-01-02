import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Avatar, Button, Chip, Divider, IconButton, ProgressBar, Text } from 'react-native-paper';
import { useAuth } from '@/data/auth-context';
import { addOnsSummary, formatEuro, initialsOf, isVerified, setupChecklist, toAmount, useCaregiverSetup } from '@/data/caregiver-setup';

type SetupRoute = '/caregiver-setup' | '/caregiver-setup/cv' | '/caregiver-setup/prices' | '/caregiver-setup/add-ons' | '/caregiver-setup/verification';

const ROUTES: Record<string, SetupRoute> = {
  profile: '/caregiver-setup',
  cv: '/caregiver-setup/cv',
  prices: '/caregiver-setup/prices',
  'add-ons': '/caregiver-setup/add-ons',
  verification: '/caregiver-setup/verification',
};

// open one setup step in edit mode (the button says Save and comes back here)
const editStep = (pathname: SetupRoute) => router.push({ pathname, params: { edit: '1' } });

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text variant="titleMedium" style={{ flex: 1 }}>{title}</Text>
        <IconButton icon="pencil-outline" size={20} onPress={onEdit} accessibilityLabel={`Edit ${title}`} />
      </View>
      {children}
    </View>
  );
}

export default function CaregiverProfile() {
  // TODO Firebase: load the rest of the profile from caregivers/{uid} (the name already comes from the account)
  const p = useCaregiverSetup();
  const { signOut } = useAuth();
  const checklist = setupChecklist(p);
  const doneCount = checklist.filter((c) => c.done).length;
  const firstMissing = checklist.find((c) => !c.done);
  const verified = isVerified(p);
  const prices = p.prices.filter((x) => x.enabled && toAmount(x.amount) > 0);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Avatar.Text label={initialsOf(p.name)} size={72} style={{ backgroundColor: '#FDDF91' }} color="#1D1B16" />
          <View style={styles.headerText}>
            <Text variant="titleLarge">{p.name || 'Your name'}</Text>
            <Text variant="bodyMedium" style={styles.muted}>
              {p.careType} · {p.years || 0} years' experience · {p.area || '—'}
            </Text>
            {verified ? (
              <Chip compact icon="check-decagram" style={styles.verified} textStyle={{ color: '#1D706D' }}>Verified</Chip>
            ) : (
              <Chip compact icon="clock-outline" style={styles.pending}>Not verified yet</Chip>
            )}
          </View>
        </View>

        {/* Who can see the profile. Only an admin can set the checks to 'verified'.
            TODO Firebase: admin custom claim + rules so unverified profiles are not readable by clients */}
        <View style={[styles.visibility, verified ? styles.visible : styles.hidden]}>
          <MaterialCommunityIcons name={verified ? 'eye-outline' : 'eye-off-outline'} size={24} color="#1D1B16" />
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall">{verified ? 'Verified: you can accept requests' : 'Not verified yet'}</Text>
            <Text variant="bodySmall" style={styles.muted}>
              {verified
                ? 'Your profile shows in search. Your ID and documents stay private, only CareB admins see them.'
                : "You can't accept requests until a CareB admin has checked your ID and documents. Until then, your profile is hidden from families."}
            </Text>
          </View>
        </View>

        {/* Setup progress, hidden once everything is done */}
        {firstMissing && (
          <View style={styles.setupCard}>
            <Text variant="titleMedium">Finish your profile</Text>
            <Text variant="bodyMedium" style={styles.muted}>
              {doneCount} of {checklist.length} steps done. Families can book you once your profile is complete and verified.
            </Text>
            <ProgressBar progress={doneCount / checklist.length} style={styles.progress} />
            <Button mode="contained" onPress={() => router.push(ROUTES[firstMissing.key])} style={{ alignSelf: 'flex-start' }}>
              Continue: {firstMissing.label}
            </Button>
          </View>
        )}

        <Section title="About" onEdit={() => editStep('/caregiver-setup')}>
          <Text variant="bodyLarge">{p.about || 'Tell families about yourself.'}</Text>
          <Text variant="bodyMedium" style={styles.muted}>Speaks {p.languages.join(', ') || '—'}</Text>
        </Section>

        <Section title="Experience & certificates" onEdit={() => editStep('/caregiver-setup/cv')}>
          <View style={styles.chips}>
            {p.specialties.map((sp) => (
              <Chip key={sp} compact style={{ backgroundColor: '#C5F1F4' }}>{sp}</Chip>
            ))}
          </View>
          <Line label="CV" value={p.cvUploaded ? 'Uploaded' : 'Missing'} ok={p.cvUploaded} />
          {p.certificates.map((c) => (
            <Line key={c.name} label={c.name} value={c.uploaded ? 'Uploaded' : 'Missing'} ok={c.uploaded} />
          ))}
        </Section>

        <Section title="Services & prices" onEdit={() => editStep('/caregiver-setup/prices')}>
          {prices.length === 0 && <Text variant="bodyMedium" style={styles.muted}>No prices yet.</Text>}
          {prices.map((x) => (
            <Line key={x.key} label={x.label} value={formatEuro(toAmount(x.amount))} />
          ))}
        </Section>

        <Section title="Add-ons" onEdit={() => editStep('/caregiver-setup/add-ons')}>
          <Text variant="bodyMedium" style={styles.muted}>{addOnsSummary(p)}</Text>
        </Section>

        <Section title="Verification" onEdit={() => editStep('/caregiver-setup/verification')}>
          <Line label="ID check" value={statusLabel(p.idCheck)} ok={p.idCheck === 'verified'} />
          <Line label="Police conduct certificate" value={statusLabel(p.conductCertificate)} ok={p.conductCertificate === 'verified'} />
          <Line label="Payouts (Stripe)" value={statusLabel(p.payouts)} ok={p.payouts === 'verified'} />
        </Section>

        <Section title="Availability" onEdit={() => router.push('/availability')}>
          <Text variant="bodyMedium" style={styles.muted}>Your weekly hours and time off.</Text>
        </Section>

        <Button mode="outlined" icon="shield-account-outline" onPress={() => router.push('/privacy')} style={{ marginTop: 8 }}>
          Privacy & data
        </Button>
        {/* the guards in _layout go back to Welcome */}
        <Button icon="logout" textColor="#BA1A1A" onPress={signOut}>
          Sign out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const statusLabel = (s: string) => (s === 'verified' ? 'Verified' : s === 'pending' ? 'In review' : 'To do');

function Line({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <View>
      <View style={styles.line}>
        <Text variant="bodyLarge" style={{ flex: 1 }}>{label}</Text>
        {ok !== undefined && (
          <MaterialCommunityIcons name={ok ? 'check-circle' : 'alert-circle-outline'} size={18} color={ok ? '#1D706D' : '#8C6D00'} />
        )}
        <Text variant="titleSmall" style={ok === false ? styles.muted : undefined}>{value}</Text>
      </View>
      <Divider />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  muted: { color: '#5C5646' },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, paddingTop: 8 },
  headerText: { flex: 1, gap: 4, paddingTop: 4 }, // name lines up with the top of the photo
  verified: { alignSelf: 'flex-start', backgroundColor: '#C5F1F4' },
  pending: { alignSelf: 'flex-start', backgroundColor: '#FFDF93' },
  visibility: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12 },
  visible: { backgroundColor: '#C5F1F4' },
  hidden: { backgroundColor: '#F5EEDE' },
  setupCard: { gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#FFF1C9' },
  progress: { height: 6, borderRadius: 3, backgroundColor: '#F5EEDE' },
  section: { gap: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: -4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
});
