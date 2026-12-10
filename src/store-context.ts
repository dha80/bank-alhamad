import { createContext, useContext } from 'react';
import type { AppNotification, AppState, BankCard, Transaction, UserProfile } from './types';

/**
 * The context + hook live in their own module (no components here) so that editing
 * store.tsx during development hot-reloads the Provider without creating a second,
 * different context object — which used to throw "useStore must be used inside <StoreProvider>".
 */

export type Draft = Partial<Omit<UserProfile, 'passwordHash'>> & { passwordHash?: string; otp?: string };

export interface Store {
  state: AppState;
  draft: Draft;
  balance: number;
  toast: string | null;
  showToast: (msg: string) => void;
  updateDraft: (patch: Draft) => void;
  startSignup: (email: string, password: string) => Promise<string>;
  completeOnboarding: () => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => void;
  toggleBalance: () => void;
  updateCard: (id: string, patch: Partial<BankCard>) => void;
  addTransaction: (t: Omit<Transaction, 'id' | 'date'>, note?: Omit<AppNotification, 'id' | 'date' | 'unread'>) => void;
  notify: (note: Omit<AppNotification, 'id' | 'date' | 'unread'>) => void;
  resetDemo: () => void;
  deleteAccount: () => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
}

export const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}
