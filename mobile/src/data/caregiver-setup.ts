import { useSyncExternalStore } from 'react';
import { initialCaregiverSetup, type CaregiverSetup } from '@/data/mock';

// Small shared store for the caregiver profile setup (steps 1 to 5) and the Profile tab.
// No provider needed, so nothing changes in the root _layout.
// TODO Firebase: load and save this from the caregiver's document

let state: CaregiverSetup = initialCaregiverSetup;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function updateSetup(patch: Partial<CaregiverSetup>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

// called by the auth context when another user signs in (or out), so nothing leaks between accounts.
// The demo fields stay, only the name comes from the account.
export function resetCaregiverSetup(name = '') {
  state = { ...initialCaregiverSetup, name };
  listeners.forEach((l) => l());
}

export function useCaregiverSetup(): CaregiverSetup {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export const PLATFORM_FEE = 0.1; // CareB keeps 10% of each payment

export const SETUP_STEPS = 6; // step 6 is the Availability screen

export const initialsOf = (name: string) =>
  name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';

export const toAmount = (value: string) => {
  const n = parseFloat(value.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export const formatEuro = (n: number) =>
  `€${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

// same text format as in getProfile() : "Add-ons: medication reminders +€5, grocery run +€8"
export const addOnsSummary = (s: CaregiverSetup) => {
  const on = s.addOns.filter((a) => a.enabled && toAmount(a.amount) > 0);
  if (on.length === 0) return 'No add-ons';
  return 'Add-ons: ' + on.map((a) => `${a.name.toLowerCase()} +${formatEuro(toAmount(a.amount))}`).join(', ');
};

// Only a CareB admin can set the checks to 'verified' (the caregiver can only send them for review).
// TODO Firebase: admin custom claim + security rules, so this can't be faked from the app
export const isVerified = (s: CaregiverSetup) =>
  s.idCheck === 'verified' && s.conductCertificate === 'verified' && s.payouts === 'verified';

// Use this in the Requests screen to lock the Accept button:
// const setup = useCaregiverSetup(); <Button disabled={!canAcceptRequests(setup)} …>
export const canAcceptRequests = (s: CaregiverSetup) => isVerified(s);

// which setup steps are done, used for the progress card in the Profile tab
export function setupChecklist(s: CaregiverSetup) {
  return [
    { key: 'profile', label: 'Profile', done: s.name.trim() !== '' && s.area.trim() !== '' && s.about.trim().length >= 50 },
    { key: 'cv', label: 'Experience & CV', done: s.years !== '' && s.specialties.length > 0 && s.cvUploaded },
    { key: 'prices', label: 'Prices', done: s.prices.some((p) => p.enabled && toAmount(p.amount) > 0) },
    { key: 'add-ons', label: 'Add-ons', done: true }, // optional step
    { key: 'verification', label: 'Verification', done: s.idCheck !== 'todo' && s.conductCertificate !== 'todo' && s.payouts !== 'todo' },
  ];
}
