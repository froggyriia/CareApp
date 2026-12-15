import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Chip, Divider, HelperText, IconButton, Text, TextInput } from 'react-native-paper';
import { SetupStep, setupStyles as s } from '@/components/setup-step';
import { updateSetup, useCaregiverSetup } from '@/data/caregiver-setup';
import { SPECIALTY_OPTIONS, type SetupDoc } from '@/data/mock';

// Step 2 : Experience & CV (years, specialties, CV, certificates)
export default function SetupCv() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const setup = useCaregiverSetup();

  const [years, setYears] = useState(setup.years);
  const [specialties, setSpecialties] = useState<string[]>(setup.specialties);
  const [cvUploaded, setCvUploaded] = useState(setup.cvUploaded);
  const [certificates, setCertificates] = useState<SetupDoc[]>(setup.certificates);
  const [newCert, setNewCert] = useState('');

  const toggleSpecialty = (sp: string) =>
    setSpecialties((list) => (list.includes(sp) ? list.filter((x) => x !== sp) : [...list, sp]));

  const addCertificate = () => {
    const name = newCert.trim();
    if (!name || certificates.some((c) => c.name.toLowerCase() === name.toLowerCase())) return;
    setCertificates((list) => [...list, { name, uploaded: false }]);
    setNewCert('');
  };

  // TODO : open the document picker (expo-document-picker) and upload to Firebase Storage
  const uploadCertificate = (name: string) =>
    setCertificates((list) => list.map((c) => (c.name === name ? { ...c, uploaded: true } : c)));

  const removeCertificate = (name: string) => setCertificates((list) => list.filter((c) => c.name !== name));

  const yearsValid = /^\d{1,2}$/.test(years);
  const canContinue = yearsValid && specialties.length > 0 && cvUploaded;

  const next = () => {
    updateSetup({ years, specialties, cvUploaded, certificates });
    // TODO Firebase: save step 2
    if (edit) router.back();
    else router.push('/caregiver-setup/prices');
  };

  return (
    <SetupStep
      step={2}
      title="Experience & CV"
      subtitle="Certificates you upload are checked by CareB before they show on your profile."
      editing={!!edit}
      nextDisabled={!canContinue}
      onNext={next}>
      <TextInput
        mode="outlined"
        label="Years of experience"
        value={years}
        onChangeText={(t) => setYears(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={2}
      />

      <Text variant="titleMedium" style={s.section}>Specialties · {setup.careType}</Text>
      <View style={s.chips}>
        {SPECIALTY_OPTIONS[setup.careType].map((sp) => {
          const on = specialties.includes(sp);
          return (
            <Chip key={sp} selected={on} showSelectedCheck={false} style={on ? s.chipOn : s.chipOff} onPress={() => toggleSpecialty(sp)}>
              {sp}
            </Chip>
          );
        })}
      </View>
      <HelperText type="info">Pick at least one. The first one shows on your card in search.</HelperText>

      <Text variant="titleMedium">CV</Text>
      <View style={s.card}>
        <View style={s.row}>
          <MaterialCommunityIcons name={cvUploaded ? 'file-check-outline' : 'file-upload-outline'} size={28} color="#1D1B16" />
          <View style={{ flex: 1 }}>
            <Text variant="titleSmall">{cvUploaded ? 'CV uploaded' : 'Upload your CV'}</Text>
            <Text variant="bodySmall" style={s.muted}>PDF or photo, max 10 MB</Text>
          </View>
          {cvUploaded ? (
            <Button compact onPress={() => setCvUploaded(false)}>Remove</Button>
          ) : (
            // TODO : document picker + Firebase Storage
            <Button mode="contained-tonal" compact onPress={() => setCvUploaded(true)}>Upload</Button>
          )}
        </View>
      </View>

      <Text variant="titleMedium" style={s.section}>Certificates</Text>
      <View>
        {certificates.map((c) => (
          <View key={c.name}>
            <View style={[s.row, { paddingVertical: 8 }]}>
              <Text variant="bodyLarge" style={{ flex: 1 }}>{c.name}</Text>
              {c.uploaded ? (
                <Text variant="labelLarge" style={{ color: '#1D706D' }}>Uploaded</Text>
              ) : (
                <Button compact icon="upload" onPress={() => uploadCertificate(c.name)}>Upload</Button>
              )}
              <IconButton icon="close" size={18} onPress={() => removeCertificate(c.name)} accessibilityLabel={`Remove ${c.name}`} />
            </View>
            <Divider />
          </View>
        ))}
      </View>

      <View style={s.row}>
        <TextInput
          mode="outlined"
          dense
          label="Add a certificate"
          placeholder="e.g. Manual handling"
          value={newCert}
          onChangeText={setNewCert}
          onSubmitEditing={addCertificate}
          style={{ flex: 1 }}
        />
        <Button mode="outlined" icon="plus" onPress={addCertificate} disabled={newCert.trim() === ''}>Add</Button>
      </View>
    </SetupStep>
  );
}
