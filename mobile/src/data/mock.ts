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