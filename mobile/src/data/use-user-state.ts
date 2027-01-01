import { useCallback, useState, type SetStateAction } from 'react';

// useState that belongs to one user: when `owner` (the uid) changes, the value starts again from init(),
// so the data of one account never shows up for the next one.
// Updates made for a previous owner (e.g. a setTimeout after sign out) are ignored.
export function useUserState<T>(owner: string | null, init: () => T) {
  const [state, setState] = useState(() => ({ owner, value: init() }));

  let current = state;
  if (state.owner !== owner) {
    //"adjusting state when a prop changes": React re-renders right away with the new value
    current = { owner, value: init() };
    setState(current);
  }

  const setValue = useCallback(
    (update: SetStateAction<T>) =>
      setState((prev) => {
        if (prev.owner !== owner) return prev;
        const value = typeof update === 'function' ? (update as (p: T) => T)(prev.value) : update;
        return { owner: prev.owner, value };
      }),
    [owner],
  );

  return [current.value, setValue] as const;
}
