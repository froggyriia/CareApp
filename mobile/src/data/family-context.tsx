import { createContext, useContext, useState, type ReactNode } from 'react';

export type Child = { firstName: string; birthDate: string; needs: string[] };
export type Who = 'me' | 'child' | 'both';

type Family = { who: Who; children: Child[]; area: string };
type FamilyContextValue = Family & { saveFamily: (f: Family) => void };

const FamilyContext = createContext<FamilyContextValue | null>(null);

//default family : useful for the demo, can be changed in the "Who needs care?" screen
const initialFamily: Family = {
  who: 'both',
  children: [{ firstName: 'Leo', birthDate: '', needs: ['Autism support'] }],
  area: 'Sliema',
};

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [family, setFamily] = useState<Family>(initialFamily);
  return <FamilyContext.Provider value={{ ...family, saveFamily: setFamily }}>{children}</FamilyContext.Provider>;
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error('useFamily must be used inside FamilyProvider');
  return ctx;
}