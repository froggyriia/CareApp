import { useSyncExternalStore } from 'react';

//caregivers the client saved with the heart (caregiver ids, e.g. 'mb').
//small shared store, no provider needed (same pattern as caregiver-setup.ts).
//TODO Firebase: save in users/{uid}.favorites
let favorites: string[] = [];
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function toggleFavorite(id: string) {
  favorites = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
  listeners.forEach((l) => l());
}

//called by the auth context when the user changes
export function resetFavorites() {
  favorites = [];
  listeners.forEach((l) => l());
}

export function useFavorites(): string[] {
  return useSyncExternalStore(subscribe, () => favorites, () => favorites);
}