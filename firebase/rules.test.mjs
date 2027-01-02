// Run with `npm test` (starts the Firestore emulator, needs Java 21+)
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';

let env;
const now = serverTimestamp;
const as = (uid, claims = {}) => env.authenticatedContext(uid, { email: `${uid}@test.com`, ...claims }).firestore();
const seed = (fn) => env.withSecurityRulesDisabled((ctx) => fn(ctx.firestore()));

const user = (uid, role) => ({ role, name: uid, email: `${uid}@test.com`, createdAt: now() });
const caregiver = (extra = {}) => ({
  name: 'maria', verificationStatus: 'pending', chargesEnabled: false, rating: 0, reviewCount: 0, cancellationCount: 0, ...extra,
});
const booking = (extra = {}) => ({
  clientId: 'anna', caregiverId: 'maria', clientName: 'anna', caregiverName: 'maria', forWho: 'me', service: 'One-time visit',
  date: '2027-01-10', time: '10:00', addOns: [], status: 'Waiting', createdAt: now(), amount: 2600, currency: 'eur',
  lateCancellationFee: 1000, freeCancellationHours: 24, ...extra,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-careapp',
    firestore: { rules: readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8') },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await seed(async (db) => {
    await setDoc(doc(db, 'users/anna'), user('anna', 'client'));
    await setDoc(doc(db, 'users/john'), user('john', 'client'));
    await setDoc(doc(db, 'users/maria'), user('maria', 'caregiver'));
    await setDoc(doc(db, 'caregivers/maria'), caregiver({
      verificationStatus: 'approved', chargesEnabled: true, lateCancellationFee: 1000, freeCancellationHours: 24,
    }));
  });
});

const signUp = (uid, role, profile = {}) => {
  const db = as(uid);
  const batch = writeBatch(db);
  batch.set(doc(db, `users/${uid}`), { ...user(uid, role), ...profile });
  if (role === 'caregiver') batch.set(doc(db, `caregivers/${uid}`), caregiver({ name: uid }));
  return batch.commit();
};

test('sign up: client and caregiver', async () => {
  await assertSucceeds(signUp('newclient', 'client'));
  await assertSucceeds(signUp('newcaregiver', 'caregiver'));
});

test('sign up: no admin role, no stripe fields, no other email', async () => {
  await assertFails(signUp('x', 'admin'));
  await assertFails(signUp('x', 'client', { stripeCustomers: {} }));
  await assertFails(signUp('x', 'client', { email: 'other@test.com' }));
});

test('users: only the owner reads it, role and stripe fields are locked', async () => {
  await assertSucceeds(getDoc(doc(as('anna'), 'users/anna')));
  await assertFails(getDoc(doc(as('maria'), 'users/anna')));
  await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users/anna')));
  await assertSucceeds(updateDoc(doc(as('anna'), 'users/anna'), { area: 'Sliema', favorites: ['maria'] }));
  await assertFails(updateDoc(doc(as('anna'), 'users/anna'), { role: 'caregiver' }));
  await assertFails(updateDoc(doc(as('maria'), 'users/maria'), { stripeAccountId: 'acct_1' }));
});

test('caregivers: a client cannot create one, or start approved', async () => {
  await assertFails(setDoc(doc(as('anna'), 'caregivers/anna'), caregiver()));
  await seed((db) => setDoc(doc(db, 'users/eve'), user('eve', 'caregiver')));
  await assertFails(setDoc(doc(as('eve'), 'caregivers/eve'), caregiver({ verificationStatus: 'approved' })));
  await assertSucceeds(setDoc(doc(as('eve'), 'caregivers/eve'), caregiver()));
});

test('caregivers: clients only see approved profiles with payments enabled', async () => {
  await seed((db) => setDoc(doc(db, 'caregivers/eve'), caregiver({ verificationStatus: 'approved' })));
  const db = as('anna');
  await assertSucceeds(getDoc(doc(db, 'caregivers/maria')));
  await assertFails(getDoc(doc(db, 'caregivers/eve')));
  await assertFails(getDocs(collection(db, 'caregivers')));
  await assertSucceeds(getDocs(query(collection(db, 'caregivers'),
    where('verificationStatus', '==', 'approved'), where('chargesEnabled', '==', true))));
});

test('caregivers: owner edits the profile, only an admin verifies', async () => {
  const own = doc(as('maria'), 'caregivers/maria');
  await assertSucceeds(updateDoc(own, { about: 'Hi', lateCancellationFee: 500 }));
  await assertFails(updateDoc(own, { lateCancellationFee: 5.5 }));
  await assertFails(updateDoc(own, { rating: 5 }));
  await assertFails(updateDoc(own, { chargesEnabled: false }));
  await assertFails(updateDoc(own, { verificationStatus: 'rejected' }));
  await assertSucceeds(updateDoc(doc(as('boss', { admin: true }), 'caregivers/maria'), { verificationStatus: 'rejected' }));
});

test('certificates: private, only an admin approves', async () => {
  const path = 'users/maria/certificates/c1';
  const cert = { title: 'First Aid', fileUrl: 'x', status: 'in_review', uploadedAt: now() };
  await assertFails(setDoc(doc(as('maria'), path), { ...cert, status: 'approved' }));
  await assertSucceeds(setDoc(doc(as('maria'), path), cert));
  await assertFails(getDoc(doc(as('anna'), path)));
  await assertFails(updateDoc(doc(as('maria'), path), { status: 'approved' }));
  await assertSucceeds(updateDoc(doc(as('boss', { admin: true }), path), { status: 'approved', reviewedAt: now() }));
});

test('bookings: a valid request', async () => {
  await assertSucceeds(setDoc(doc(as('anna'), 'bookings/b1'), booking()));
});

test('bookings: invalid requests', async () => {
  const create = (extra, uid = 'anna') => setDoc(doc(as(uid), 'bookings/b1'), booking(extra));
  await assertFails(create({}, 'john')); //for someone else
  await assertFails(create({ status: 'Confirmed' }));
  await assertFails(create({ paymentStatus: 'captured' }));
  await assertFails(create({ amount: 26.5 }));
  await assertFails(create({ lateCancellationFee: 0 })); //not the caregiver's fee
  await assertFails(create({ clientId: 'maria' }, 'maria')); //caregivers don't book
  await seed((db) => updateDoc(doc(db, 'caregivers/maria'), { chargesEnabled: false }));
  await assertFails(create({}));
});

test('bookings: only the two sides read it', async () => {
  await seed((db) => setDoc(doc(db, 'bookings/b1'), booking()));
  await assertSucceeds(getDoc(doc(as('anna'), 'bookings/b1')));
  await assertSucceeds(getDocs(query(collection(as('maria'), 'bookings'), where('caregiverId', '==', 'maria'))));
  await assertSucceeds(getDocs(query(collection(as('anna'), 'bookings'), where('clientId', '==', 'anna'))));
  await assertFails(getDoc(doc(as('john'), 'bookings/b1')));
  await assertFails(getDocs(collection(as('anna'), 'bookings')));
});

test('bookings: the caregiver answers, checks in and out', async () => {
  await seed((db) => setDoc(doc(db, 'bookings/b1'), booking()));
  const ref = doc(as('maria'), 'bookings/b1');
  await assertFails(updateDoc(doc(as('anna'), 'bookings/b1'), { status: 'Confirmed' }));
  await assertFails(updateDoc(ref, { status: 'Confirmed', paymentStatus: 'captured' }));
  await assertFails(updateDoc(ref, { checkedInAt: now() })); //not confirmed yet
  await assertSucceeds(updateDoc(ref, { status: 'Confirmed' }));
  await assertFails(updateDoc(ref, { status: 'Declined' })); //already answered
  await assertFails(updateDoc(ref, { checkedOutAt: now() })); //not checked in yet
  await assertSucceeds(updateDoc(ref, { checkedInAt: now() }));
  await assertSucceeds(updateDoc(ref, { checkedOutAt: now() }));
  await assertFails(deleteDoc(ref));
});

test('bookings: no answer after 24 h', async () => {
  const old = Timestamp.fromMillis(Date.now() - 25 * 60 * 60 * 1000);
  await seed((db) => setDoc(doc(db, 'bookings/b1'), booking({ createdAt: old })));
  await assertFails(updateDoc(doc(as('maria'), 'bookings/b1'), { status: 'Confirmed' }));
});

test('bookings: the client cancels a request, but a confirmed one goes through the server', async () => {
  const cancel = { status: 'Cancelled', cancelledBy: 'client', cancelledAt: now() };
  await seed(async (db) => {
    await setDoc(doc(db, 'bookings/b1'), booking());
    await setDoc(doc(db, 'bookings/b2'), booking({ status: 'Confirmed' }));
  });
  await assertFails(updateDoc(doc(as('anna'), 'bookings/b1'), { ...cancel, cancelledBy: 'caregiver' }));
  await assertSucceeds(updateDoc(doc(as('anna'), 'bookings/b1'), cancel));
  await assertFails(updateDoc(doc(as('anna'), 'bookings/b2'), cancel));
});

test('reviews: once, by the client, after the visit', async () => {
  const review = { bookingId: 'b1', clientId: 'anna', caregiverId: 'maria', stars: 5, tags: ['Kind'], createdAt: now() };
  const ref = doc(as('anna'), 'reviews/b1');
  await seed((db) => setDoc(doc(db, 'bookings/b1'), booking({ status: 'Confirmed' })));
  await assertFails(setDoc(ref, review)); //visit not finished
  await seed((db) => updateDoc(doc(db, 'bookings/b1'), { checkedOutAt: now() }));
  await assertFails(setDoc(ref, { ...review, stars: 6 }));
  await assertFails(setDoc(doc(as('john'), 'reviews/b1'), { ...review, clientId: 'john' }));
  await assertSucceeds(setDoc(ref, review));
  await assertFails(setDoc(ref, { ...review, stars: 1 }));
});

test('chats: only the two participants', async () => {
  const db = as('anna');
  const message = (senderId) => ({ senderId, text: 'Hi', createdAt: now() });
  const batch = writeBatch(db);
  batch.set(doc(db, 'chats/anna_maria'), { participants: ['anna', 'maria'], lastMessageAt: now() });
  batch.set(doc(db, 'chats/anna_maria/messages/m1'), message('anna'));
  await assertSucceeds(batch.commit());

  await assertSucceeds(getDocs(query(collection(as('maria'), 'chats'), where('participants', 'array-contains', 'maria'))));
  await assertSucceeds(getDocs(collection(as('maria'), 'chats/anna_maria/messages')));
  await assertSucceeds(setDoc(doc(as('maria'), 'chats/anna_maria/messages/m2'), message('maria')));
  await assertFails(setDoc(doc(as('maria'), 'chats/anna_maria/messages/m3'), message('anna'))); //fake sender
  await assertFails(getDocs(collection(as('john'), 'chats/anna_maria/messages')));
  await assertFails(setDoc(doc(as('john'), 'chats/john_anna'), { participants: ['john', 'anna'], lastMessageAt: now() })); //two clients
});
