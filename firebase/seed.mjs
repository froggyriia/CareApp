// Fills the LOCAL emulators with the mock caregivers of mobile/src/data/mock.ts,
// so the app can book them while it is pointed at the emulators (see README.md).
// It never touches the real project: it refuses to run without the emulator variables.
//
//   npm run emulators   (first terminal, keeps the emulators running)
//   npm run seed        (second terminal)
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

// same project id as mobile/src/firebaseConfig.ts, so the app and the seed use the same namespace
const PROJECT_ID = 'careb-a472b';
const PASSWORD = 'careb1234';

// Always talk to the local emulators, never to the real project (also when started without `firebase emulators:exec`).
process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';

// Same people as `caregivers` in mobile/src/data/mock.ts.
// verified: true -> approved and chargesEnabled, so clients can read and book them.
// verified: false -> still pending, like in the app; a booking attempt is refused.
const CAREGIVERS = [
  { id: 'mb', name: 'Maria Borg', specialty: 'Dementia support', verified: true },
  { id: 'ev', name: 'Elena Vella', specialty: 'Medication help', verified: true },
  { id: 'jc', name: 'James Camilleri', specialty: 'Physio assistance', verified: true },
  { id: 'sa', name: 'Sara Azzopardi', specialty: 'Night care', verified: false },
  { id: 'lg', name: 'Luca Grech', specialty: 'Autism support', verified: true },
  { id: 'nf', name: 'Nina Farrugia', specialty: 'Babysitting · Homework help', verified: false },
];

const app = initializeApp({ projectId: PROJECT_ID });
const auth = getAuth(app);
const db = getFirestore(app);

for (const c of CAREGIVERS) {
  const email = `${c.id}@careb.test`;
  try {
    await auth.createUser({ uid: c.id, email, password: PASSWORD, displayName: c.name });
  } catch (err) {
    // already seeded: keep the account and update the documents below
    if (err?.code !== 'auth/uid-already-exists' && err?.code !== 'auth/email-already-exists') throw err;
  }

  // the app reads the role and name from users/{uid} (see mobile/src/data/auth-context.tsx)
  await db.doc(`users/${c.id}`).set(
    { role: 'caregiver', name: c.name, email, createdAt: Timestamp.now() },
    { merge: true },
  );

  // public profile: what the rules read when a client books
  await db.doc(`caregivers/${c.id}`).set(
    {
      name: c.name,
      careType: 'Elderly care',
      area: 'Sliema',
      specializations: [c.specialty],
      verificationStatus: c.verified ? 'approved' : 'pending',
      chargesEnabled: c.verified,
      rating: 0,
      reviewCount: 0,
      cancellationCount: 0,
      freeCancellationHours: 24,
      lateCancellationFee: 0,
    },
    { merge: true },
  );
  console.log(`${c.verified ? 'bookable ' : 'not yet  '} ${email}  (uid ${c.id})  ${c.name}`);
}

console.log(`\nSeeded ${CAREGIVERS.length} caregivers. Password for all of them: ${PASSWORD}`);
console.log('Sign up as a client in the app, then sign in as one of these caregivers to answer the request.');
process.exit(0);
