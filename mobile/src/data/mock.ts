export type CareType = 'Elderly care' | 'Child care';

export type Caregiver = {
  id: string;
  initials: string;
  name: string;
  careType: CareType;
  specialty: string;
  rating: number;
  reviews: number;
  distanceKm: number;
  priceFrom: string;
  avatarColor: string;
  verified: boolean;
};

//false data for testing purposes
export const caregivers: Caregiver[] = [
  { id: 'mb', initials: 'MB', name: 'Maria Borg', careType: 'Elderly care', specialty: 'Dementia support', rating: 4.9, reviews: 38, distanceKm: 1.2, priceFrom: 'from €18 / visit', avatarColor: '#FDDF91', verified: true },
  { id: 'ev', initials: 'EV', name: 'Elena Vella', careType: 'Elderly care', specialty: 'Medication help', rating: 4.8, reviews: 21, distanceKm: 2.5, priceFrom: 'from €320 / month', avatarColor: '#C5F1F4', verified: true },
  { id: 'jc', initials: 'JC', name: 'James Camilleri', careType: 'Elderly care', specialty: 'Physio assistance', rating: 4.7, reviews: 15, distanceKm: 3.1, priceFrom: 'from €22 / visit', avatarColor: '#E7DDF6', verified: true },
  { id: 'sa', initials: 'SA', name: 'Sara Azzopardi', careType: 'Elderly care', specialty: 'Night care', rating: 4.6, reviews: 9, distanceKm: 4.0, priceFrom: 'from €90 / week', avatarColor: '#FED9D3', verified: false },
  { id: 'lg', initials: 'LG', name: 'Luca Grech', careType: 'Child care', specialty: 'Autism support', rating: 4.9, reviews: 27, distanceKm: 1.8, priceFrom: 'from €20 / visit', avatarColor: '#C5F1F4', verified: true },
  { id: 'nf', initials: 'NF', name: 'Nina Farrugia', careType: 'Child care', specialty: 'Babysitting · Homework help', rating: 4.5, reviews: 12, distanceKm: 2.2, priceFrom: 'from €15 / visit', avatarColor: '#FDDF91', verified: false },
];

export type Profile = {
    years: number;
    about: string;
    certificates: string[];
      prices: { short: string; label: string; price: string; amount: number }[];
    add0ons: string;
};

//complete profile for maria, generic profile for the others (in waiting for firebase)
const profiles: Record<string, Profile> = {
  mb: {
    years: 8,
    about: 'Registered care assistant. I help older adults stay independent at home: daily routines, medication reminders and company.',
    certificates: ['Care Assistant Diploma (MQF 4)', 'First Aid & CPR'],
    //in maria's profile (mb)
        prices: [
      { short: 'Once', label: 'One-time visit (3 h)', price: '€18', amount: 18 },
      { short: 'Week', label: 'Per week', price: '€90', amount: 90 },
      { short: 'Month', label: 'Per month', price: '€320', amount: 320 },
      { short: 'Year', label: 'Per year', price: '€3,400', amount: 3400 },
    ],
    add0ons: 'Add-ons: medication reminders +€5, grocery run +€8',
  },
};

const defaultProfile: Profile = {
  years: 3,
  about: 'Caring and reliable caregiver, happy to help with daily routines and company.',
  certificates: ['First Aid & CPR'],
  //defaultProfile
    prices: [
    { short: 'Once', label: 'One-time visit (3 h)', price: '€20', amount: 20 },
    { short: 'Week', label: 'Per week', price: '€95', amount: 95 },
  ],
  add0ons: 'Add-ons: grocery run +€8',
};

export const getProfile = (id: string): Profile => profiles[id] ?? defaultProfile;


//requests received by the caregiver (in waiting for firebase)
export type CareRequest = {
  id: string;
  initials: string;
  clientName: string;
  forWho?: string;
  service: string;
  when: string;
  addOns: string;
  earnings: string;
  hoursLeft: number;
  avatarColor: string;
};

export const careRequests: CareRequest[] = [
  {id: 'r1', initials: 'JS', clientName: 'John Smith', forWho: 'Leo', service: 'One-time visit', when: 'Tuesday 8 december, 10:00 - 13:00', addOns: 'Medication reminders', earnings: '€18', hoursLeft: 21, avatarColor: '#FDDF91'},
  {id: 'r2', initials: 'AM', clientName: 'Anna Miller', service: 'Per week', when: 'From Monday 14 december, 09:00', addOns: 'Grocery run', earnings: '€90', hoursLeft: 5, avatarColor: '#E7DDF6'},
];

// caregiver's week (in waiting for firebase)
export type ScheduleDay = { day: number; weekday: string; label: string; off?: boolean};

export const scheduleDays: ScheduleDay[] = [
  { day: 7, weekday: 'Mon', label: 'Mon 7 December' },
  { day: 8, weekday: 'Tue', label: 'Tue 8 December' },
  { day: 9, weekday: 'Wed', label: 'Wed 9 December' },
  { day: 10, weekday: 'Thu', label: 'Thu 10 December' },
  { day: 11, weekday: 'Fri', label: 'Fri 11 December' },
  { day: 12, weekday: 'Sat', label: 'Sat 12 December', off: true },
  { day: 13, weekday: 'Sun', label: 'Sun 13 December', off: true },
];

export type ScheduleSlot = {
  id: string;
  day: number;
  start: string;
  end: string;
  kind: 'visit' | 'plan' | 'free';
  title: string;
  subtitle?: string;
}

export const scheduleSlots: ScheduleSlot[] = [
  { id: 's1', day: 8, start: '10:00', end: '13:00', kind: 'visit', title: 'Leo - One-time visit', subtitle: 'Guardian: Anna B. - Tower Rd, Sliema' },
  { id: 's2', day: 8, start: '14:00', end: '16:00', kind: 'plan', title: 'Paul G - weekly plan', subtitle: 'Visit 2 of 5 this week - Gżira' },
  { id: 's3', day: 8, start: '16:00', end: '18:00', kind: 'free', title: 'Free', subtitle: 'Open for requests' },
  { id: 's4', day: 7, start: '14:00', end: '16:00', kind: 'plan', title: 'Paul G. - weekly plan', subtitle: 'Visit 1 of 5 this week - Gżira'},
  { id: 's5', day: 9, start: '14:00', end: '16:00', kind: 'plan', title: 'Paul G. - weekly plan', subtitle: 'Visit 3 of 5 this week - Gżira' },
];