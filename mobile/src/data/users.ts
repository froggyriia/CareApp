import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, writeBatch, type WithFieldValue } from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import type { CaregiverDoc, Role, UserDoc } from '@/data/schema';

// Creates users/{uid}, and the public caregivers/{uid} for a caregiver.
// A batch, so we never get one document without the other.
export async function createUserProfile(user: User, role: Role, name: string) {
  const batch = writeBatch(db);

  const profile: WithFieldValue<UserDoc> = { role, name, email: user.email ?? '', createdAt: serverTimestamp() };
  batch.set(doc(db, 'users', user.uid), profile);

  if (role === 'caregiver') {
    //the rules only accept these start values, then the server / an admin changes them
    const caregiver: CaregiverDoc = {
      name,
      verificationStatus: 'pending',
      chargesEnabled: false,
      rating: 0,
      reviewCount: 0,
      cancellationCount: 0,
    };
    batch.set(doc(db, 'caregivers', user.uid), caregiver);
  }

  await batch.commit();
}

export async function getUserProfile(uid: string): Promise<UserDoc | null> {
  const snapshot = await getDoc(doc(db, 'users', uid));
  return snapshot.exists() ? (snapshot.data() as UserDoc) : null;
}
