export type CardDesign = 'black' | 'lite' | 'gold';

export interface BankCard {
  id: string;
  label: string; // Primary / Business / Travel
  design: CardDesign;
  number: string; // 16 digits, no spaces
  expiry: string; // MM/YY
  cvv: string;
  holder: string;
  locked: boolean;
  spendingLimit: number | null; // daily limit in USD
  inWallet: boolean;
}

export type TxKind = 'income' | 'expense' | 'transfer';

export type Category =
  | 'Food'
  | 'Income'
  | 'Entertainment'
  | 'Shopping'
  | 'Electronics'
  | 'Transport'
  | 'Bills'
  | 'Transfer';

export interface Transaction {
  id: string;
  title: string;
  category: Category;
  kind: TxKind;
  amount: number; // always positive; sign derived from kind
  date: string; // ISO
  cardId?: string;
}

export type NotificationKind = 'in' | 'out' | 'settings' | 'card' | 'security';
export type NotificationGroup = 'transactions' | 'cards' | 'security';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  group: NotificationGroup;
  title: string;
  body: string;
  date: string; // ISO
  unread: boolean;
}

export interface UserProfile {
  email: string;
  passwordHash: string;
  fullName: string;
  dateOfBirth: string;
  country: string;
  address: string;
  categories: string[];
  cardDesign: CardDesign;
}

export interface AppState {
  dataVersion?: number;
  user: UserProfile | null;
  signedIn: boolean;
  balanceHidden: boolean;
  openingBalance: number;
  cards: BankCard[];
  transactions: Transaction[];
  notifications: AppNotification[];
}
