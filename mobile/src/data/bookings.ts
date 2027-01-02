import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
  type WithFieldValue,
} from 'firebase/firestore';
import { db } from '@/firebaseConfig';
import type { Account } from '@/data/auth-context';
import type { BookingDoc, CaregiverDoc, ReviewDoc, Role } from '@/data/schema';

// Firestore side of the bookings. Screens use the Booking type from here (via bookings-context),
// the documents are BookingDoc in schema.ts. Security rules: firebase/firestore.rules

export type BookingStatus = 'Waiting' | 'Confirmed' | 'Declined' | 'Cancelled' | 'Expired';

//statuses that still take a slot in the calendars
export const isActive = (b: { status: BookingStatus }) => b.status === 'Waiting' || b.status === 'Confirmed';

export const STATUS_COLORS: Record<BookingStatus, string> = {
  Waiting: '#FFDF93',
  Confirmed: '#C5F1F4',
  Declined: '#FFDAD6',
  Cancelled: '#E8E1D4',
  Expired: '#E8E1D4',
};

// What the screens work with (prices in euros, times ready to show)
export type Booking = {
  id: string;
  clientId: string;
  caregiverId: string;
  clientName: string;
  caregiverName: string;
  service: string;
  date: string;         //full local date 'YYYY-MM-DD' (see data/dates.ts)
  time: string;
  forWho: string;
  childFirstName?: string;
  careNeeds?: string[];
  total: number;        //euros (the document keeps integer cents in `amount`)
  status: BookingStatus;
  createdAt: number;    //time of the request for the 24h delay (ms)
  addOns?: string[];
  checkedIn?: string;   //'HH:mm' from checkedInAt
  checkedOut?: string;  //'HH:mm' from checkedOutAt
  rating?: number;      //stars from reviews/{id}, loaded separately
};

export type NewBooking = {
  caregiverId: string;
  service: string;
  date: string;
  time: string;
  forWho: string;
  total: number; //euros
  addOns: string[];
  childFirstName?: string;
  careNeeds?: string[];
};

export type ReviewInput = { stars: number; tags: string[]; text: string };

// 'HH:mm' in local time, same format the screens already use
const hhmm = (t?: Timestamp) => (t ? t.toDate().toTimeString().slice(0, 5) : undefined);

function toBooking(id: string, d: BookingDoc): Booking {
  return {
    id,
    clientId: d.clientId,
    caregiverId: d.caregiverId,
    clientName: d.clientName,
    caregiverName: d.caregiverName,
    service: d.service,
    date: d.date,
    time: d.time,
    forWho: d.forWho,
    childFirstName: d.childFirstName,
    careNeeds: d.careNeeds,
    total: d.amount / 100,
    status: d.status,
    //a local write still waiting for the server has no createdAt yet
    createdAt: d.createdAt ? d.createdAt.toMillis() : Date.now(),
    addOns: d.addOns,
    checkedIn: hhmm(d.checkedInAt),
    checkedOut: hhmm(d.checkedOutAt),
  };
}

// The rules let a user list only the bookings where they are one of the two sides,
// so each account runs one query on its own field. No orderBy: the screens sort themselves,
// which also avoids a composite index.
export function subscribeToBookings(
  uid: string,
  role: Role,
  onChange: (bookings: Booking[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const field = role === 'client' ? 'clientId' : 'caregiverId';
  return onSnapshot(
    query(collection(db, 'bookings'), where(field, '==', uid)),
    (snapshot) => onChange(snapshot.docs.map((d) => toBooking(d.id, d.data() as BookingDoc))),
    onError,
  );
}

// stars by booking id, for the client's own visits
export function subscribeToReviews(
  clientId: string,
  onChange: (ratings: Record<string, number>) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    query(collection(db, 'reviews'), where('clientId', '==', clientId)),
    (snapshot) => {
      const ratings: Record<string, number> = {};
      snapshot.docs.forEach((d) => {
        const r = d.data() as ReviewDoc;
        ratings[r.bookingId] = r.stars;
      });
      onChange(ratings);
    },
    onError,
  );
}

// Creates a Waiting request. The rules need the caregiver's name and fees copied from their
// public profile, and only accept it if that profile is approved and can take payments.
export async function createBooking(account: Account, b: NewBooking): Promise<string> {
  let caregiver: CaregiverDoc;
  try {
    const snapshot = await getDoc(doc(db, 'caregivers', b.caregiverId));
    if (!snapshot.exists()) throw new Error('missing');
    caregiver = snapshot.data() as CaregiverDoc;
  } catch {
    //the rules refuse to read a profile that isn't approved with payments enabled
    throw new Error("This caregiver can't take bookings yet.");
  }

  const ref = doc(collection(db, 'bookings'));
  const data: WithFieldValue<BookingDoc> = {
    clientId: account.uid,
    caregiverId: b.caregiverId,
    clientName: account.name,
    caregiverName: caregiver.name,
    ...(b.childFirstName ? { childFirstName: b.childFirstName } : {}),
    ...(b.careNeeds && b.careNeeds.length > 0 ? { careNeeds: b.careNeeds } : {}),
    forWho: b.forWho,
    service: b.service,
    date: b.date,
    time: b.time,
    addOns: b.addOns,
    status: 'Waiting',
    createdAt: serverTimestamp(),
    amount: Math.round(b.total * 100),
    currency: 'eur',
    lateCancellationFee: caregiver.lateCancellationFee ?? 0,
    freeCancellationHours: caregiver.freeCancellationHours ?? 0,
  };
  await setDoc(ref, data);
  return ref.id;
}

// caregiver answers an unanswered request
export async function answerBooking(id: string, status: 'Confirmed' | 'Declined') {
  await updateDoc(doc(db, 'bookings', id), { status });
}

// client cancels a request that is still Waiting (confirmed visits go through the server)
export async function cancelRequest(id: string) {
  await updateDoc(doc(db, 'bookings', id), { status: 'Cancelled', cancelledBy: 'client', cancelledAt: serverTimestamp() });
}

export async function recordCheckIn(id: string) {
  await updateDoc(doc(db, 'bookings', id), { checkedInAt: serverTimestamp() });
}

export async function recordCheckOut(id: string) {
  await updateDoc(doc(db, 'bookings', id), { checkedOutAt: serverTimestamp() });
}

// one review per booking, only after the visit is checked out
export async function submitReview(booking: Booking, review: ReviewInput) {
  const stars = Math.min(5, Math.max(1, Math.round(review.stars)));
  const text = review.text.trim();
  const data: WithFieldValue<ReviewDoc> = {
    bookingId: booking.id,
    clientId: booking.clientId,
    caregiverId: booking.caregiverId,
    stars: stars as ReviewDoc['stars'],
    tags: review.tags,
    ...(text ? { text } : {}),
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'reviews', booking.id), data);
}
