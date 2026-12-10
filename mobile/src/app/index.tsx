import { Image, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

//a big clickable choice for the welcome screen
function Choice({ icon, iconBg, title, sub, onPress }: { icon: IconName; iconBg: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.choice}>
      <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
        <MaterialCommunityIcons name={icon} size={24} color="#1D1B16" />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleMedium">{title}</Text>
        <Text variant="bodyMedium" style={styles.muted}>{sub}</Text>
      </View>
      <MaterialCommunityIcons name="arrow-right" size={24} color="#1D1B16" />
    </Pressable>
  );
}

export default function Welcome() {
  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.hero}>
        <Image source={require('@/assets/images/careb-logo.png')} style={styles.logo} accessibilityLabel="CareB logo" />
        <Text variant="displaySmall" style={styles.brand}>CareB</Text>
        <Text variant="bodyLarge" style={{ color: '#00363A' }}>Trusted caregivers, close to home.</Text>
      </SafeAreaView>

      <View style={styles.content}>
        <Text variant="headlineSmall">How will you use CareB?</Text>

        <Choice
          icon="magnify"
          iconBg="#FFDF93"
          title="I'm looking for care"
          sub="For myself, or for my child as their guardian"
          onPress={() => router.push({ pathname: '/sign-up', params: { role: 'client' } })}
        />
        <Choice
          icon="heart"
          iconBg="#C5F1F4"
          title="I'm a caregiver"
          sub="Offer your services, set prices, get verified"
          onPress={() => router.push({ pathname: '/sign-up', params: { role: 'caregiver' } })}
        />
      </View>

      <SafeAreaView edges={['bottom']} style={styles.signInRow}>
        <Text variant="bodyMedium">Already have an account?</Text>
        <Button compact onPress={() => router.replace('/search')}>Sign in</Button>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FEF9ED' },
  hero: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 32,
    backgroundColor: '#C5F1F4',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  logo: { width: 150, height: 150, borderRadius: 32, marginTop: 24 },
  brand: { color: '#1E35B5', fontWeight: '700' },
  content: { flex: 1, padding: 24, gap: 16 },
  muted: { color: '#5C5646' },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D0C6B4',
    backgroundColor: '#FFFFFF',
  },
  iconCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  signInRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: 8 },
});