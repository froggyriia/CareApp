import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth, type Account } from '@/data/auth-context';
import { demoClients } from '@/data/mock';
import {
  answerBooking,
  cancelRequest,
  createBooking,
  recordCheckIn,
  recordCheckOut,
  subscribeToBookings,
  subscribeToReviews,
  submitReview,
  type Booking,
  type NewBooking,
  type ReviewInput,
} from '@/data/bookings';
import { mapFirebaseError } from '@/hooks/use-firebase-error-handler';

export { STATUS_COLORS, isActive, type Booking, type BookingStatus } from '@/data/bookings';

type BookingsContextValue = {
  bookings: Booking[];
  loading: boolean; //first answer for this account not in yet
  error: string | null;
  addBooking: (b: NewBooking) => Promise<string>; //returns the new booking id
  confirmBooking: (id: string) => Promise<void>;
  declineBooking: (id: string) => Promise<void>; //caregiver side
  cancelBooking: (id: string) => Promise<void>;  //client side, Waiting requests only
  rateBooking: (id: string, review: ReviewInput) => Promise<void>;
  checkIn: (id: string) => Promise<void>; //caregiver arrives
  checkOut: (id: string) => Promise<void>;  // caregiver leaves
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

type BookingsState = {
  account: Account | null;
  bookings: Booking[];
  ratings: Record<string, number>;
  loading: boolean;
  error: string | null;
};

const EMPTY: Omit<BookingsState, 'account'> = { bookings: [], ratings: {}, loading: false, error: null };

// Bookings of the signed-in user, live from Firestore (bookings/{id}, reviews/{bookingId}).
// TODO Firebase: the 24 h expiry and the payments are server jobs, not in the app yet
export function BookingsProvider({ children }: { children: ReactNode }) {
  const { account } = useAuth();
  const [state, setState] = useState<BookingsState>({ account: null, ...EMPTY });

  //starts again for every account: the state is only used when it belongs to the current one
  useEffect(() => {
    if (!account) return;
    const { uid, role } = account;
    let active = true;
    const ready = { bookings: false, reviews: role !== 'client' };
    const done = () => ready.bookings && ready.reviews;

    //a late snapshot of a previous account is dropped
    const patch = (changes: Partial<BookingsState>) => {
      if (!active) return;
      setState((prev) => {
        const base = prev.account === account ? prev : { account, ...EMPTY, loading: true };
        return { ...base, ...changes };
      });
    };

    const unsubBookings = subscribeToBookings(
      uid,
      role,
      (list) => {
        ready.bookings = true;
        patch({ bookings: list.map((b) => ({ ...b })), error: null, loading: !done() });
      },
      (err) => {
        ready.bookings = true;
        patch({ error: mapFirebaseError(err), loading: false });
      },
    );

    //ratings are a nice-to-have: if this query fails the bookings still show
    const unsubReviews =
      role === 'client'
        ? subscribeToReviews(
            uid,
            (r) => {
              ready.reviews = true;
              patch({ ratings: r, loading: !done() });
            },
            () => {
              ready.reviews = true;
              patch({ loading: !done() });
            },
          )
        : undefined;

    return () => {
      active = false;
      unsubBookings();
      unsubReviews?.();
    };
  }, [account]);

  //until the first answer of this account arrives, show it as empty and loading
  const current = account && state.account === account ? state : { ...EMPTY, loading: !!account };
  const { bookings, loading, error } = current;

  const withRatings = useMemo(
    () => bookings.map((b) => (current.ratings[b.id] ? { ...b, rating: current.ratings[b.id] } : b)),
    [bookings, current.ratings],
  );

  const addBooking = useCallback(
    async (b: NewBooking) => {
      if (!account) throw new Error('You need to be signed in to book.');
      return createBooking(account, b);
    },
    [account],
  );

  const confirmBooking = useCallback((id: string) => answerBooking(id, 'Confirmed'), []);
  const declineBooking = useCallback((id: string) => answerBooking(id, 'Declined'), []);
  const cancelBooking = useCallback((id: string) => cancelRequest(id), []);
  const checkIn = useCallback((id: string) => recordCheckIn(id), []);
  const checkOut = useCallback((id: string) => recordCheckOut(id), []);

  const rateBooking = useCallback(
    async (id: string, review: ReviewInput) => {
      const booking = bookings.find((b) => b.id === id);
      if (!booking) throw new Error('Booking not found.');
      await submitReview(booking, review);
    },
    [bookings],
  );

  return (
    <BookingsContext.Provider
      value={{
        bookings: withRatings,
        loading,
        error,
        addBooking,
        confirmBooking,
        declineBooking,
        cancelBooking,
        rateBooking,
        checkIn,
        checkOut,
      }}>
      {children}
    </BookingsContext.Provider>
  );
}

//name of a client for the caregiver side: the copy in their bookings, or the demo client
export const clientNameOf = (clientId: string, bookings: Booking[]) =>
  bookings.find((b) => b.clientId === clientId)?.clientName ?? demoClients.find((c) => c.id === clientId)?.name ?? 'Client';

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider');
  return ctx;
}
