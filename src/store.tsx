import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { seedState, signed } from './data';
import { hashPassword, uid } from './format';
import { StoreContext, type Draft, type Store } from './store-context';
import type { AppState, BankCard, UserProfile } from './types';

const STORAGE_KEY = 'riseo:v1';
const DRAFT_KEY = 'riseo:draft';
/** Bump when seed data changes shape or language; old saved data is re-seeded (user kept). */
const DATA_VERSION = 2;

function loadState(): AppState {
  const s = load(localStorage, STORAGE_KEY, emptyState);
  if (s.user && s.dataVersion !== DATA_VERSION) {
    return { ...s, ...seedState(s.user.fullName || 'Alex Morgan', s.user.cardDesign), dataVersion: DATA_VERSION };
  }
  return s;
}

const emptyState: AppState = {
  user: null,
  signedIn: false,
  balanceHidden: false,
  openingBalance: 0,
  cards: [],
  transactions: [],
  notifications: [],
};

function load<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [draft, setDraft] = useState<Draft>(() => load(sessionStorage, DRAFT_KEY, {} as Draft));
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), [state]);
  useEffect(() => sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)), [draft]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const updateDraft = useCallback((patch: Draft) => setDraft((d) => ({ ...d, ...patch })), []);

  const startSignup = useCallback(async (email: string, password: string) => {
    // In production the OTP is generated server-side and emailed; here we simulate it.
    const otp = String(Math.floor(10000 + Math.random() * 90000));
    setDraft({ email: email.trim().toLowerCase(), passwordHash: await hashPassword(password), otp });
    return otp;
  }, []);

  const completeOnboarding = useCallback(() => {
    const user: UserProfile = {
      email: draft.email ?? '',
      passwordHash: draft.passwordHash ?? '',
      fullName: draft.fullName ?? '',
      dateOfBirth: draft.dateOfBirth ?? '',
      country: draft.country ?? '',
      address: draft.address ?? '',
      categories: draft.categories ?? [],
      cardDesign: draft.cardDesign ?? 'black',
    };
    setState({ ...seedState(user.fullName || 'Alex Morgan', user.cardDesign), user, signedIn: true, dataVersion: DATA_VERSION });
    setDraft({});
  }, [draft]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const u = state.user;
      if (!u) return false;
      const ok = u.email === email.trim().toLowerCase() && u.passwordHash === (await hashPassword(password));
      if (ok) setState((s) => ({ ...s, signedIn: true }));
      return ok;
    },
    [state.user],
  );

  const signOut = useCallback(() => setState((s) => ({ ...s, signedIn: false })), []);
  const toggleBalance = useCallback(() => setState((s) => ({ ...s, balanceHidden: !s.balanceHidden })), []);

  const updateCard = useCallback(
    (id: string, patch: Partial<BankCard>) =>
      setState((s) => ({ ...s, cards: s.cards.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
    [],
  );

  const addTransaction: Store['addTransaction'] = useCallback((t, note) => {
    const date = new Date().toISOString();
    setState((s) => ({
      ...s,
      transactions: [{ ...t, id: uid(), date }, ...s.transactions],
      notifications: note ? [{ ...note, id: uid(), date, unread: true }, ...s.notifications] : s.notifications,
    }));
  }, []);

  const notify: Store['notify'] = useCallback(
    (note) =>
      setState((s) => ({
        ...s,
        notifications: [{ ...note, id: uid(), date: new Date().toISOString(), unread: true }, ...s.notifications],
      })),
    [],
  );

  const resetDemo = useCallback(() => {
    setState((s) => (s.user ? { ...s, ...seedState(s.user.fullName || 'Alex Morgan', s.user.cardDesign) } : s));
  }, []);

  const deleteAccount = useCallback(() => {
    setState(emptyState);
    setDraft({});
  }, []);

  const markAllRead = useCallback(
    () => setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, unread: false })) })),
    [],
  );
  const markRead = useCallback(
    (id: string) =>
      setState((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)) })),
    [],
  );

  const balance = useMemo(
    () => Math.round((state.openingBalance + state.transactions.reduce((sum, t) => sum + signed(t), 0)) * 100) / 100,
    [state.openingBalance, state.transactions],
  );

  const value: Store = {
    state, draft, balance, toast, showToast, updateDraft, startSignup, completeOnboarding,
    signIn, signOut, toggleBalance, updateCard, addTransaction, notify, resetDemo, deleteAccount, markAllRead, markRead,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
