import { createContext, useContext, type ReactNode } from 'react';
import { useAuth } from '@/data/auth-context';
import { useUserState } from '@/data/use-user-state';

export type Child = { firstName: string; birthDate: string; needs: string[] };
export type Who = 'me' | 'child' | 'both';

type Family = { who: Who; children: Child[]; area: string };
type FamilyContextValue = Family & {
  saveFamily: (f: Family) => void;
  parentName: string; //name of the signed-in account (users/{uid}.name)
};

const FamilyContext = createContext<FamilyContextValue | null>(null);

//default family : useful for the demo, can be changed in the "Who needs care?" screen
//TODO Firebase: load and save users/{uid}.who / children / area
const initialFamily: Family = {
  who: 'both',
  children: [{ firstName: 'Leo', birthDate: '', needs: ['Autism support'] }],
  area: 'Sliema',
};

export function FamilyProvider({ children }: { children: ReactNode }) {
  const { account, lastAccount } = useAuth();
  //starts again for every account
  const [family, setFamily] = useUserState<Family>(account?.uid ?? null, () => initialFamily);
  const parentName = (account ?? lastAccount)?.name ?? '';
  return (
    <FamilyContext.Provider value={{ ...family, saveFamily: setFamily, parentName }}>
      {children}
    </FamilyContext.Provider>
  );
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error('useFamily must be used inside FamilyProvider');
  return ctx;
}
