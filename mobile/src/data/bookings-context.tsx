import { createContext, useContext, useState, type ReactNode } from 'react';
import { isoDaysFromToday } from '@/data/dates';

//connected patient in waiting for Firebase Auth
export const CURRENT_CLIENT = 'Anna B.';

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
  addBooking: (b: Omit<Booking, 'id' | 'status' | 'clientName' | 'createdAt'>) => string; //returns the new booking id
  confirmBooking: (id: string) => void;
  declineBooking: (id: string) => void; //caregiver side
  cancelBooking: (id: string) => void;  //client side
  rateBooking: (id: string, rating: number) => void;
  checkIn: (id: string) => void; //caregiver arrives
  checkOut: (id: string) => void;  // caregiver leaves
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

const HOUR = 60 * 60 * 1000;

//start data : request confirmed by Anna
//and two other requests recevied by the caregiver
const initialBookings: Booking[] = [
  { id: '1', clientName: CURRENT_CLIENT, caregiverName: 'Elena Vella', service: 'Weekly plan', date: isoDaysFromToday(2), time: '09:00', forWho: 'me', total: 90, status: 'Confirmed', createdAt: Date.now() - 48 * HOUR, checkedIn: '09:01' },
  { id: 'r1', clientName: 'John Smith', caregiverName: 'Maria Borg', service: 'One-time visit (3 h)', date: isoDaysFromToday(3), time: '10:00', forWho: 'Leo', total: 23, status: 'Waiting', createdAt: Date.now() - 3 * HOUR, addOns: ['Medication reminders'] },
  { id: 'r2', clientName: 'Paul G.', caregiverName: 'Maria Borg', service: 'Per week', date: isoDaysFromToday(9), time: '09:00', forWho: 'me', total: 98, status: 'Waiting', createdAt: Date.now() - 19 * HOUR, addOns: ['Grocery run'] },
];

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const addBooking: BookingsContextValue['addBooking'] = (b) => {
    const id = String(Date.now());
    setBookings((prev) => [
      ...prev,
      { ...b, id, status: 'Waiting', clientName: CURRENT_CLIENT, createdAt: Date.now() },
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

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider');
  return ctx;
}