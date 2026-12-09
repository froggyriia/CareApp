import { createContext, useContext, useState, type ReactNode } from 'react';

export type Booking = {
  id: string;
  caregiverName: string;
  service: string;
  weekday: string;
  day: number;
  time: string;
  forWho: string;
  total: number;
  status: 'Waiting' | 'Confirmed';
  addOns?: string[];
  checkedIn?: string;   //arrival time of the caregiver
  checkedOut?: string;  //departure time of the caregiver
  rating?: number;      //grade given by the client after the service
};

type BookingsContextValue = {
  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'status'>) => void;
  cancelBooking: (id: string) => void;
  rateBooking: (id: string, rating: number) => void;
};

const BookingsContext = createContext<BookingsContextValue | null>(null);

// Some initial bookings, as in the wireframe
const initialBookings: Booking[] = [
  { id: '1', caregiverName: 'Elena Vella', service: 'Weekly plan', weekday: 'Mon', day: 14, time: '09:00', forWho: 'me', total: 90, status: 'Confirmed', checkedIn: '09:01' },
];

export function BookingsProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const addBooking: BookingsContextValue['addBooking'] = (b) =>
    setBookings((prev) => [...prev, { ...b, id: String(Date.now()), status: 'Waiting' }]);

  const cancelBooking = (id: string) => setBookings((prev) => prev.filter((b) => b.id !== id));

  const rateBooking = (id: string, rating: number) =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, rating } : b)));

  return (
    <BookingsContext.Provider value={{ bookings, addBooking, cancelBooking, rateBooking }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingsContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingsProvider');
  return ctx;
}