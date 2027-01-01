import type { Timestamp } from 'firebase/firestore';
import type { BookingStatus } from '@/data/bookings-context';
import type { Who } from '@/data/family-context';
import type { CareType, PriceKey } from '@/data/mock';

// Shape of the Firestore documents (issues #12 and #13).
// Money is always integer cents. Security rules: firebase/firestore.rules
// "server" = written only by the server (Admin SDK), read-only for the app.

export type Role = 'client' | 'caregiver';

export type ChildDoc = { id: string; firstName: string; birthDate: string; needs: string[] };
export type EmergencyContact = { name: string; relation: string; phone: string };

// users/{uid} : private, only the owner (and admins) can read it
export type UserDoc = {
  role: Role; //chosen at sign up, can't be changed
  name: string;
  email: string;
  createdAt: Timestamp;
  phone?: string;
  area?: string;
  pushTokens?: string[];
  notificationsEnabled?: boolean;
  //client only
  who?: Who;
  children?: ChildDoc[];
  emergencyContact?: EmergencyContact;
  favorites?: string[]; //caregiver uids
  stripeCustomers?: Record<string, string>; //server, { [stripeAccountId]: 'cus_…' }
  //caregiver only
  stripeAccountId?: string; //server, 'acct_…'
};

export type PriceDoc = { type: PriceKey; amount: number; enabled: boolean };
export type AddOnDoc = { id: string; label: string; amount: number };

export type WeekDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type AvailabilityDoc = {
  weeksAhead: 2 | 4 | 8;
  weeklyHours: Record<WeekDay, string[]>; //e.g. ['08-13', '13-18'], [] = unavailable
  timeOff: { from: string; to: string }[]; //'YYYY-MM-DD'
};

// caregivers/{uid} : public profile. Clients can read it only once it is
// approved and chargesEnabled, so search has to filter on both fields.
// The optional fields are filled in by the profile setup.
export type CaregiverDoc = {
  name: string;
  careType?: CareType;
  area?: string;
  photoUrl?: string;
  about?: string;
  yearsExperience?: number;
  specializations?: string[];
  languages?: string[];
  prices?: PriceDoc[];
  addOns?: AddOnDoc[];
  freeCancellationHours?: number;
  lateCancellationFee?: number;
  availability?: AvailabilityDoc;
  verificationStatus: 'pending' | 'approved' | 'rejected'; //admin
  chargesEnabled: boolean; //server, from the account.updated webhook
  rating: number; //server
  reviewCount: number; //server
  cancellationCount: number; //server
};

// users/{uid}/certificates/{id} : private, only the caregiver and admins
export type CertificateDoc = {
  title: string;
  fileUrl: string;
  status: 'in_review' | 'approved' | 'rejected'; //admin
  rejectionReason?: string; //admin
  uploadedAt: Timestamp;
  reviewedAt?: Timestamp; //admin
};

export type PaymentStatus = 'held' | 'captured' | 'released' | 'refunded' | 'partially_refunded' | 'failed';

// bookings/{id} : never deleted, the status keeps the history
export type BookingDoc = {
  clientId: string;
  caregiverId: string;
  //copies made at request time: each side can't read the other's private data
  clientName: string;
  caregiverName: string;
  childFirstName?: string;
  careNeeds?: string[];
  emergencyContact?: EmergencyContact;

  forWho: string; //'me' or a child id
  service: string;
  date: string; //'YYYY-MM-DD', Malta time
  time: string; //'HH:mm'
  addOns: string[];
  notes?: string;
  status: BookingStatus;
  createdAt: Timestamp; //24 h expiry
  checkedInAt?: Timestamp;
  checkedOutAt?: Timestamp;

  //sent by the app, the server must recompute it from the caregiver's prices before charging
  amount: number;
  currency: 'eur';
  //copied from the caregiver, later changes don't affect this booking
  lateCancellationFee: number;
  freeCancellationHours: number;
  cancelledBy?: Role;
  cancelledAt?: Timestamp;

  //server
  applicationFee?: number;
  caregiverStripeAccountId?: string;
  paymentStatus?: PaymentStatus;
  paymentIntentId?: string;
  subscriptionId?: string; //plans only
  refundId?: string;
  cancellationFeeCharged?: number;
};

// reviews/{bookingId} : the booking id is the document id, so one review per booking
export type ReviewDoc = {
  bookingId: string;
  clientId: string;
  caregiverId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  text?: string;
  createdAt: Timestamp;
};

// chats/{clientId_caregiverId}
export type ChatDoc = { participants: [clientId: string, caregiverId: string]; lastMessageAt: Timestamp };
export const chatIdOf = (clientId: string, caregiverId: string) => `${clientId}_${caregiverId}`;

// chats/{chatId}/messages/{id}
export type MessageDoc = { senderId: string; text: string; createdAt: Timestamp };
