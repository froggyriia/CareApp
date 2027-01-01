import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth } from '@/firebaseConfig';
import { createUserProfile, getUserProfile } from '@/data/users';
import { resetCaregiverSetup } from '@/data/caregiver-setup';
import { resetFavorites } from '@/data/favorites';
import type { Role } from '@/data/schema';
import { mapFirebaseError } from '@/hooks/use-firebase-error-handler';

// The one source of truth for "who is signed in".
// Firebase keeps the session in AsyncStorage (firebaseConfig.ts), this context reads it back on start,
// loads users/{uid} for the role and name, and the root _layout protects the routes with it.

export type Account = { uid: string; role: Role; name: string; email: string };

export type AuthState =
  | { status: 'loading' } //app start, the splash screen stays up
  | { status: 'signedOut' }
  | { status: 'needsRole'; user: User } //Firebase account without users/{uid} (created before the profiles existed)
  | { status: 'signedIn'; user: User; account: Account }
  | { status: 'error'; user: User; message: string }; //profile could not be loaded and nothing in the cache

type SignUpInput = { name: string; email: string; password: string; role: Role };

type AuthContextValue = {
  state: AuthState;
  account: Account | null; //shortcut, only set when signed in
  lastAccount: Account | null;
  //true right after sign up / role choice: the tabs layout then opens the onboarding once
  pendingOnboarding: boolean;
  finishOnboarding: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  chooseRole: (role: Role, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// the role and name are cached per uid, so a restart without network still opens the right tabs
const cacheKey = (uid: string) => `careb:account:${uid}`;

async function readCachedAccount(uid: string): Promise<Account | null> {
  try {
    const raw = await ReactNativeAsyncStorage.getItem(cacheKey(uid));
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

const writeCachedAccount = (account: Account) =>
  ReactNativeAsyncStorage.setItem(cacheKey(account.uid), JSON.stringify(account)).catch(() => {});

const clearCachedAccount = (uid: string) => ReactNativeAsyncStorage.removeItem(cacheKey(uid)).catch(() => {});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const [pendingOnboarding, setPendingOnboarding] = useState(false);
  //kept after sign out, so the screens that are being removed by the guards can still render once
  const [lastAccount, setLastAccount] = useState<Account | null>(null);

  //uid whose data is currently in the in-memory stores
  const storesOwner = useRef<string | null>(null);
  //set while signUp() runs, so the listener doesn't see the new user before users/{uid} exists
  const signingUp = useRef(false);
  //only the latest profile load may change the state
  const loadId = useRef(0);

  // module stores (no provider) are reset here. The context providers reset themselves with the uid.
  const resetStoresFor = useCallback((account: Account | null) => {
    const owner = account?.uid ?? null;
    if (storesOwner.current === owner) return;
    storesOwner.current = owner;
    resetFavorites();
    resetCaregiverSetup(account?.role === 'caregiver' ? account.name : '');
  }, []);

  const applySignedIn = useCallback(
    (user: User, account: Account) => {
      resetStoresFor(account);
      setLastAccount(account);
      setState({ status: 'signedIn', user, account });
    },
    [resetStoresFor],
  );

  const loadAccount = useCallback(
    async (user: User) => {
      const id = ++loadId.current;
      const isLatest = () => id === loadId.current && auth.currentUser?.uid === user.uid;

      //a cached account opens the app right away, the fresh copy below replaces it
      const cached = await readCachedAccount(user.uid);
      if (!isLatest()) return;
      if (cached) applySignedIn(user, cached);

      try {
        const profile = await getUserProfile(user.uid);
        if (!isLatest()) return;
        if (!profile) {
          resetStoresFor(null);
          setState({ status: 'needsRole', user });
          return;
        }
        const account: Account = { uid: user.uid, role: profile.role, name: profile.name, email: profile.email };
        writeCachedAccount(account);
        applySignedIn(user, account);
      } catch (err) {
        if (!isLatest() || cached) return; //offline with a cache: stay signed in
        setState({ status: 'error', user, message: mapFirebaseError(err) });
      }
    },
    [applySignedIn, resetStoresFor],
  );

  //sign in and the auth listener both ask for the same user: share one load
  const inflight = useRef<{ uid: string; promise: Promise<void> } | null>(null);
  const resolveUser = useCallback(
    (user: User) => {
      if (inflight.current?.uid === user.uid) return inflight.current.promise;
      const promise = loadAccount(user).finally(() => {
        if (inflight.current?.promise === promise) inflight.current = null;
      });
      inflight.current = { uid: user.uid, promise };
      return promise;
    },
    [loadAccount],
  );

  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        if (signingUp.current) return; //signUp() finishes the job itself
        if (!user) {
          loadId.current++;
          resetStoresFor(null);
          setPendingOnboarding(false);
          setState({ status: 'signedOut' });
          return;
        }
        resolveUser(user);
      }),
    [resolveUser, resetStoresFor],
  );

  //resolves once the role is known, then the guards in _layout switch to the right tabs
  const signIn = useCallback(
    async (email: string, password: string) => {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
      await resolveUser(user);
    },
    [resolveUser],
  );

  const signUp = useCallback(
    async ({ name, email, password, role }: SignUpInput) => {
      signingUp.current = true;
      try {
        const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
        try {
          await createUserProfile(user, role, name.trim());
          //only a nice-to-have, users/{uid}.name is the name the app uses
          await updateProfile(user, { displayName: name.trim() }).catch(() => {});
        } catch (err) {
          //the account exists but the profile doesn't: resolveUser sends the user to the role choice
          signingUp.current = false;
          await resolveUser(user);
          throw err;
        }
        const account: Account = { uid: user.uid, role, name: name.trim(), email: user.email ?? email.trim() };
        writeCachedAccount(account);
        setPendingOnboarding(true);
        applySignedIn(user, account);
      } finally {
        signingUp.current = false;
      }
    },
    [applySignedIn, resolveUser],
  );

  const chooseRole = useCallback(
    async (role: Role, name: string) => {
      if (state.status !== 'needsRole') return;
      const { user } = state;
      await createUserProfile(user, role, name.trim());
      if (name.trim() !== user.displayName) await updateProfile(user, { displayName: name.trim() }).catch(() => {});
      const account: Account = { uid: user.uid, role, name: name.trim(), email: user.email ?? '' };
      writeCachedAccount(account);
      setPendingOnboarding(true);
      applySignedIn(user, account);
    },
    [state, applySignedIn],
  );

  const signOut = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    await firebaseSignOut(auth); //the listener resets the state and the guards go back to Welcome
    if (uid) await clearCachedAccount(uid);
  }, []);

  const retry = useCallback(() => {
    if (auth.currentUser) resolveUser(auth.currentUser);
  }, [resolveUser]);

  const finishOnboarding = useCallback(() => setPendingOnboarding(false), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      account: state.status === 'signedIn' ? state.account : null,
      lastAccount,
      pendingOnboarding,
      finishOnboarding,
      signIn,
      signUp,
      chooseRole,
      signOut,
      retry,
    }),
    [state, lastAccount, pendingOnboarding, finishOnboarding, signIn, signUp, chooseRole, signOut, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

const NO_ACCOUNT: Account = { uid: '', role: 'client', name: '', email: '' };

// for screens that are only reachable when signed in (the route guards make sure of it).
// Right after sign out these screens can render one last time before they are removed,
// so this falls back to the last account instead of throwing.
export function useAccount(): Account {
  const { account, lastAccount } = useAuth();
  return account ?? lastAccount ?? NO_ACCOUNT;
}
