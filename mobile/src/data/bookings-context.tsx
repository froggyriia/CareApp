import { createContext, useContext, useState, type ReactNode } from 'react';

//connected patient in waiting for Firebase Auth
export const CURRENT_CLIENT = 'Anna B.';

export type Booking = {
  id: string;
  clientName: string;
  caregiverName: string;
  service: string;
  weekday: string;
  day: number;
  time: string;
  forWho: string;
  total: number;
  status: 'Waiting' | 'Confirmed';
  createdAt: number;    //time of the request for the 24h delay
  addOns?: string[];
  checkedIn?: string;
  checkedOut?: string;
  rating?: number;
};

type BookingsContextValue = {
  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'status' | 'clientName' | 'createdAt'>) => void;
  confirmBooking: (id: string) => void;
  cancelBooking: (id: string) => void;
  rateBooking: (id: string, rating: number) => void;
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

const HOUR = 60 * 60 * 1000;

//start data : request confirmed by Anna
//and two other requests recevied by the caregiver
const initialBookings: Booking[] = [
  { id: '1', clientName: CURRENT_CLIENT, caregiverName: 'Elena Vella', service: 'Weekly plan', weekday: 'Mon', day: 14, time: '09:00', forWho: 'me', total: 90, status: 'Confirmed', createdAt: Date.now() - 48 * HOUR, checkedIn: '09:01' },
  { id: 'r1', clientName: 'John Smith', caregiverName: 'Maria Borg', service: 'One-time visit (3 h)', weekday: 'Tue', day: 15, time: '10:00', forWho: 'Leo', total: 23, status: 'Waiting', createdAt: Date.now() - 3 * HOUR, addOns: ['Medication reminders'] },
  { id: 'r2', clientName: 'Paul G.', caregiverName: 'Maria Borg', service: 'Per week', weekday: 'Mon', day: 21, time: '09:00', forWho: 'me', total: 98, status: 'Waiting', createdAt: Date.now() - 19 * HOUR, addOns: ['Grocery run'] },
];

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const addBooking: BookingsContextValue['addBooking'] = (b) =>
    setBookings((prev) => [
      ...prev,
      { ...b, id: String(Date.now()), status: 'Waiting', clientName: CURRENT_CLIENT, createdAt: Date.now() },
    ]);

  const confirmBooking = (id: string) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'Confirmed' } : b)));

  const cancelBooking = (id: string) => setBookings((prev) => prev.filter((b) => b.id !== id));

  const rateBooking = (id: string, rating: number) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));

  return (
    <BookingsContext.Provider value={{ bookings, addBooking, confirmBooking, cancelBooking, rateBooking }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider');
  return ctx;
}