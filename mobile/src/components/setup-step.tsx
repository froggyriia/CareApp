import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, IconButton, ProgressBar, Text } from 'react-native-paper';
import { SETUP_STEPS } from '@/data/caregiver-setup';

type SetupStepProps = {
  step: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  nextLabel?: string;
  nextDisabled?: boolean;
  onNext: () => void;
  // opened from the Profile tab: the button saves and goes back instead of going to the next step
  editing?: boolean;
};

// common frame for the caregiver setup screens: back arrow, step counter, progress, bottom button
export function SetupStep({ step, title, subtitle, children, nextLabel = 'Next', nextDisabled, onNext, editing }: SetupStepProps) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <Text variant="titleLarge">{title}</Text>
          <Text variant="bodySmall" style={styles.muted}>
            {editing ? 'Edit profile' : `Profile setup · Step ${step} of ${SETUP_STEPS}`}
          </Text>
        </View>
        {/* leave the setup at any step; what was saved with Next is kept */}
        {!editing && (
          <IconButton icon="close" onPress={() => router.dismissTo('/caregiver-profile')} accessibilityLabel="Close setup" />
        )}
      </View>
      {!editing && <ProgressBar progress={step / SETUP_STEPS} style={styles.progress} />}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {subtitle && <Text variant="bodyMedium" style={styles.muted}>{subtitle}</Text>}
          {children}
        </ScrollView>

        <View style={styles.bottom}>
          <Button mode="contained" disabled={nextDisabled} onPress={onNext}>
            {editing ? 'Save' : nextLabel}
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export const setupStyles = StyleSheet.create({
  muted: { color: '#5C5646' },
  section: { marginTop: 8 },
  card: { gap: 8, padding: 16, borderRadius: 16, backgroundColor: '#F5EEDE' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipOn: { backgroundColor: '#C5F1F4' },
  chipOff: { backgroundColor: '#F5EEDE' },
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  muted: { color: '#5C5646' },
  topBar: { flexDirection: 'row', alignItems: 'center' },
  progress: { marginHorizontal: 16, height: 6, borderRadius: 3, backgroundColor: '#F5EEDE' },
  content: { padding: 16, gap: 12 },
  bottom: { padding: 16 },
});
