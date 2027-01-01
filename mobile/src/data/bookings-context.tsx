import { createContext, useContext, type ReactNode } from 'react';
import { isoDaysFromToday } from '@/data/dates';
import { useAuth, type Account } from '@/data/auth-context';
import { useUserState } from '@/data/use-user-state';
import { demoClients } from '@/data/mock';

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

export type Booking = {
  id: string;
  clientId: string;     //uid of the client (or a demo id from mock.ts)
  caregiverId: string;  //uid of the caregiver, or the mock caregiver id ('mb', 'ev', ...)
  clientName: string;
  caregiverName: string;
  service: string;
  date: string;         //full local date 'YYYY-MM-DD' (see data/dates.ts)
  time: string;
  forWho: string;
  total: number;
  //Waiting: hold on the card, caregiver has to answer
  //Declined: caregiver said no, hold released
  //Cancelled: client cancelled
  //Expired: no answer within 24 h (to be set by the server with Firebase)
  status: BookingStatus;
  createdAt: number;    //time of the request for the 24h delay
  addOns?: string[];
  checkedIn?: string;
  checkedOut?: string;
  rating?: number;
};

type BookingsContextValue = {
  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'status' | 'clientId' | 'clientName' | 'createdAt'>) => string; //returns the new booking id
  confirmBooking: (id: string) => void;
  declineBooking: (id: string) => void; //caregiver side
  cancelBooking: (id: string) => void;  //client side
  rateBooking: (id: string, rating: number) => void;
  checkIn: (id: string) => void; //caregiver arrives
  checkOut: (id: string) => void;  // caregiver leaves
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

const HOUR = 60 * 60 * 1000;

//start data for the demo, made for the signed-in user:
//a client gets one confirmed visit, a caregiver gets one confirmed visit and two requests
//TODO Firebase: load bookings/{id} where clientId or caregiverId == uid
function demoBookings(me: Account | null): Booking[] {
  if (!me) return [];
  if (me.role === 'client') {
    return [
      { id: '1', clientId: me.uid, clientName: me.name, caregiverId: 'ev', caregiverName: 'Elena Vella', service: 'Weekly plan', date: isoDaysFromToday(2), time: '09:00', forWho: 'me', total: 90, status: 'Confirmed', createdAt: Date.now() - 48 * HOUR, checkedIn: '09:01' },
    ];
  }
  const caregiver = { caregiverId: me.uid, caregiverName: me.name };
  return [
    { id: '1', clientId: 'demo-anna', clientName: 'Anna B.', ...caregiver, service: 'Weekly plan', date: isoDaysFromToday(2), time: '09:00', forWho: 'me', total: 90, status: 'Confirmed', createdAt: Date.now() - 48 * HOUR, checkedIn: '09:01' },
    { id: 'r1', clientId: 'demo-john', clientName: 'John Smith', ...caregiver, service: 'One-time visit (3 h)', date: isoDaysFromToday(3), time: '10:00', forWho: 'Leo', total: 23, status: 'Waiting', createdAt: Date.now() - 3 * HOUR, addOns: ['Medication reminders'] },
    { id: 'r2', clientId: 'demo-paul', clientName: 'Paul G.', ...caregiver, service: 'Per week', date: isoDaysFromToday(9), time: '09:00', forWho: 'me', total: 98, status: 'Waiting', createdAt: Date.now() - 19 * HOUR, addOns: ['Grocery run'] },
  ];
}

export function BookingsProvider({ children }: { children: ReactNode }) {
  const { account } = useAuth();
  //starts again for every account, so nothing is shared between users
  const [bookings, setBookings] = useUserState<Booking[]>(account?.uid ?? null, () => demoBookings(account));

  const addBooking: BookingsContextValue['addBooking'] = (b) => {
    const id = String(Date.now());
    if (!account) return id;
    setBookings((prev) => [
      ...prev,
      { ...b, id, status: 'Waiting', clientId: account.uid, clientName: account.name, createdAt: Date.now() },
    ]);
    return id;
  };

  const setStatus = (id: string, status: BookingStatus) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));

  //bookings are never deleted: the status keeps the history for both sides
  const confirmBooking = (id: string) => setStatus(id, 'Confirmed');
  const declineBooking = (id: string) => setStatus(id, 'Declined');
  const cancelBooking = (id: string) => setStatus(id, 'Cancelled');

  const rateBooking = (id: string, rating: number) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));

  // current time as 'HH:mm'
  const now = () => new Date().toTimeString().slice(0, 5);

  const checkIn = (id: string) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, checkedIn: now() } : b)));

  const checkOut = (id: string) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, checkedOut: now() } : b)));
  return (
    <BookingsContext.Provider value={{ bookings, addBooking, confirmBooking, declineBooking, cancelBooking, rateBooking, checkIn, checkOut }}>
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