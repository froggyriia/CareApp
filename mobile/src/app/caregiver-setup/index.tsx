import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Avatar, Button, Chip, HelperText, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { SetupStep, setupStyles as s } from '@/components/setup-step';
import { initialsOf, updateSetup, useCaregiverSetup } from '@/data/caregiver-setup';
import { LANGUAGE_OPTIONS, type CareType } from '@/data/mock';

const ABOUT_MIN = 50;

// Step 1 : Profile (photo, name, type of care, area, languages, about)
export default function SetupProfile() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  //the name starts from the signed-in account (see resetCaregiverSetup in auth-context)
  const setup = useCaregiverSetup();

  const [name, setName] = useState(setup.name);
  const [careType, setCareType] = useState<CareType>(setup.careType);
  const [area, setArea] = useState(setup.area);
  const [phone, setPhone] = useState(setup.phone);
  const [languages, setLanguages] = useState<string[]>(setup.languages);
  const [about, setAbout] = useState(setup.about);

  const toggleLanguage = (lang: string) =>
    setLanguages((list) => (list.includes(lang) ? list.filter((l) => l !== lang) : [...list, lang]));

  const aboutLong = about.trim().length >= ABOUT_MIN;
  const canContinue = name.trim() !== '' && area.trim() !== '' && languages.length > 0 && aboutLong;

  const next = () => {
    // a new type of care means other specialties, so reset them
    const specialties = careType === setup.careType ? setup.specialties : [];
    updateSetup({ name: name.trim(), careType, area: area.trim(), phone: phone.trim(), languages, about: about.trim(), specialties });
    // TODO Firebase: save step 1
    if (edit) router.back();
    else router.push('/caregiver-setup/cv');
  };

  return (
    <SetupStep
      step={1}
      title="Your profile"
      subtitle="This is what families see first when they search."
      editing={!!edit}
      nextDisabled={!canContinue}
      onNext={next}>
      <View style={[s.row, { marginBottom: 4 }]}>
        <Avatar.Text label={initialsOf(name)} size={72} style={{ backgroundColor: '#FDDF91' }} color="#1D1B16" />
        <View style={{ flex: 1, gap: 4 }}>
          {/* TODO : open the image picker (expo-image-picker) and upload to Firebase Storage */}
          <Button mode="outlined" icon="camera-outline" onPress={() => {}} style={{ alignSelf: 'flex-start' }}>
            Add a photo
          </Button>
          <Text variant="bodySmall" style={s.muted}>A clear photo of your face builds trust.</Text>
        </View>
      </View>

      <TextInput mode="outlined" label="Full name" value={name} onChangeText={setName} autoComplete="name" />

      <Text variant="titleMedium" style={s.section}>Type of care</Text>
      <SegmentedButtons
        value={careType}
        onValueChange={(v) => setCareType(v as CareType)}
        buttons={[
          { value: 'Elderly care', label: 'Elderly care', icon: 'account-heart-outline' },
          { value: 'Child care', label: 'Child care', icon: 'baby-face-outline' },
        ]}
      />

      <TextInput mode="outlined" label="Area (town)" value={area} onChangeText={setArea} placeholder="e.g. Sliema" />
      <TextInput
        mode="outlined"
        label="Phone (optional)"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <HelperText type="info" style={{ marginTop: -8 }}>Only shown to clients after they book.</HelperText>

      <Text variant="titleMedium">Languages</Text>
      <View style={s.chips}>
        {LANGUAGE_OPTIONS.map((lang) => {
          const on = languages.includes(lang);
          return (
            <Chip key={lang} selected={on} showSelectedCheck={false} style={on ? s.chipOn : s.chipOff} onPress={() => toggleLanguage(lang)}>
              {lang}
            </Chip>
          );
        })}
      </View>

      <Text variant="titleMedium" style={s.section}>About you</Text>
      <TextInput
        mode="outlined"
        label="About"
        value={about}
        onChangeText={setAbout}
        multiline
        numberOfLines={5}
        maxLength={500}
        placeholder="Your experience, how you work, what you enjoy about caring…"
        style={{ minHeight: 120 }}
      />
      <HelperText type={about !== '' && !aboutLong ? 'error' : 'info'}>
        At least {ABOUT_MIN} characters · {about.trim().length}/500
      </HelperText>
    </SetupStep>
  );
}
