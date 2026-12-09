import { createContext, useContext, useState, type ReactNode } from 'react';

export type Booking = {
  id: string;
  caregiverName: string;
  service: string;     // ex : "One-time visit (3 h)"
  weekday: string;     // ex : "Thu"
  day: number;         // ex : 10
  time: string;        // ex : "08:00"
  forWho: string;      // "me" ou "Leo"
  total: number;
  status: 'Waiting' | 'Confirmed';
};

type BookingsContextValue = {
  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'status'>) => void;
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

// Quelques réservations de départ, comme dans le wireframe
const initialBookings: Booking[] = [
  { id: '1', caregiverName: 'Elena Vella', service: 'Weekly plan', weekday: 'Mon', day: 14, time: '09:00', forWho: 'me', total: 90, status: 'Confirmed' },
];

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const addBooking: BookingsContextValue['addBooking'] = (b) =>
    setBookings((prev) => [...prev, { ...b, id: String(Date.now()), status: 'Waiting' }]);

  return <BookingsContext.Provider value={{ bookings, addBooking }}>{children}</BookingsContext.Provider>;
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider');
  return ctx;
}