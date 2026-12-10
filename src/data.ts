import type { AppNotification, AppState, BankCard, CardDesign, Category, Transaction, TxKind } from './types';

export const DESIGNS: Record<CardDesign, { name: string; printed: string; blurb: string }> = {
  // Key stays 'black' so saved data keeps working; the design itself is now burgundy.
  black: { name: 'الحمد العنابي', printed: 'Alhamad Burgundy', blurb: 'تصميم عنابي أنيق وبسيط، مثالي لمصاريفك اليومية.' },
  // Key stays 'lite' so saved data keeps working; the design itself is now sand beige.
  lite: { name: 'الحمد الرملي', printed: 'Alhamad Sand', blurb: 'لون رملي دافئ وهادئ يناسب كل الأوقات.' },
  // Key stays 'gold' so saved data keeps working; the design itself is now navy.
  gold: { name: 'الحمد الكحلي', printed: 'Alhamad Navy', blurb: 'لون كحلي عميق مع مزايا حصرية للسفر والمطاعم.' },
};

export const SPENDING_CATEGORIES = [
  'البقالة',
  'المطاعم والمشروبات',
  'الفواتير والخدمات',
  'التسوق',
  'السفر',
  'الترفيه',
  'العمل الحر',
  'المواصلات',
  'الاشتراكات',
];

export const COUNTRIES = [
  'المملكة العربية السعودية',
  'الإمارات العربية المتحدة',
  'الكويت',
  'قطر',
  'البحرين',
  'عُمان',
  'الأردن',
  'مصر',
  'المملكة المتحدة',
  'الولايات المتحدة',
];

export const CATEGORY_LABELS: Record<Category, string> = {
  Food: 'طعام',
  Income: 'دخل',
  Entertainment: 'ترفيه',
  Shopping: 'تسوق',
  Electronics: 'إلكترونيات',
  Transport: 'مواصلات',
  Bills: 'فواتير',
  Transfer: 'تحويل',
};

/** Category colours used by the analytics donut + legend. */
export const CATEGORY_COLORS: Record<string, string> = {
  Shopping: '#4C8DF6',
  Food: '#9B6BF2',
  Transport: '#22B07D',
  Entertainment: '#F5A524',
  Electronics: '#EF5DA8',
  Bills: '#64748B',
  Transfer: '#0EA5E9',
};

const daysAgo = (d: number, h = 12, m = 0) => {
  const x = new Date();
  x.setDate(x.getDate() - d);
  x.setHours(h, m, 0, 0);
  return x.toISOString();
};

const tx = (
  id: string,
  title: string,
  category: Category,
  kind: TxKind,
  amount: number,
  ago: number,
  h = 12,
  cardId = 'c1',
): Transaction => ({ id, title, category, kind, amount, date: daysAgo(ago, h), cardId });

export function seedState(holder = 'Alex Morgan', design: BankCard['design'] = 'black'): Omit<AppState, 'user' | 'signedIn'> {
  // Primary card uses the design picked in onboarding; the others use the remaining two.
  const [second, third] = (['black', 'lite', 'gold'] as const).filter((d) => d !== design);
  const cards: BankCard[] = [
    { id: 'c1', label: 'الأساسية', design, number: '5100510051004582', expiry: '11/28', cvv: '123', holder, locked: false, spendingLimit: 500, inWallet: false },
    { id: 'c2', label: 'الأعمال', design: second, number: '5100720033413782', expiry: '04/29', cvv: '481', holder, locked: false, spendingLimit: null, inWallet: false },
    { id: 'c3', label: 'السفر', design: third, number: '5100918877025100', expiry: '08/27', cvv: '907', holder, locked: false, spendingLimit: null, inWallet: false },
  ];

  const transactions: Transaction[] = [
    tx('t1', 'ستاربكس', 'Food', 'expense', 5.75, 0, 9),
    tx('t2', 'إيداع الراتب', 'Income', 'income', 3500, 0, 10),
    tx('t3', 'اشتراك نتفليكس', 'Entertainment', 'expense', 15.99, 1, 19),
    tx('t4', 'بقالة الحي', 'Food', 'expense', 67.8, 2),
    tx('t5', 'مشتريات أمازون', 'Shopping', 'expense', 45.99, 3),
    tx('t6', 'متجر أبل', 'Shopping', 'expense', 99.99, 4, 15, 'c2'),
    tx('t7', 'رحلة أوبر', 'Transport', 'expense', 18.25, 4, 22),
    tx('t8', 'محطة وقود', 'Transport', 'expense', 32.95, 5, 8, 'c3'),
    tx('t9', 'مشتريات تارجت', 'Shopping', 'expense', 66.33, 6),
    tx('t10', 'رحلة كريم', 'Transport', 'expense', 12.5, 6, 23),
    tx('t11', 'دفعة عمل حر', 'Income', 'income', 850, 12),
    tx('t12', 'تحويل إلى سارة', 'Transfer', 'transfer', 200, 15),
    tx('t13', 'إكسترا', 'Electronics', 'expense', 299.99, 40, 14, 'c2'),
    tx('t14', 'اشتراك شاهد', 'Entertainment', 'expense', 25.99, 41),
    tx('t15', 'إيداع الراتب', 'Income', 'income', 3500, 31, 10),
    tx('t16', 'فاتورة الكهرباء', 'Bills', 'expense', 120.4, 70),
    tx('t17', 'إيداع الراتب', 'Income', 'income', 3500, 61, 10),
    tx('t18', 'ايكيا', 'Shopping', 'expense', 410.0, 120, 13, 'c2'),
  ];

  const notifications: AppNotification[] = [
    { id: 'n1', kind: 'in', group: 'transactions', title: 'تم استلام دفعة', body: 'استلمت مبلغ ⁦$3,500.00⁩ من استوديو منّا، وسيُضاف إلى حسابك قريباً.', date: daysAgo(0, 10, 21), unread: true },
    { id: 'n2', kind: 'out', group: 'transactions', title: 'تمت عملية شراء', body: 'ستاربكس، دفعت ⁦$5.75⁩ باستخدام بطاقة الحمد العنابي.', date: daysAgo(0, 9, 12), unread: true },
    { id: 'n3', kind: 'out', group: 'transactions', title: 'تم تجديد اشتراك', body: 'تم تجديد اشتراكك الشهري في نتفليكس بقيمة ⁦$15.99⁩.', date: daysAgo(1, 19, 40), unread: false },
    { id: 'n4', kind: 'settings', group: 'security', title: 'تم تحديث إعدادات البطاقة', body: 'تم تغيير حد الإنفاق اليومي إلى ⁦$500.00⁩.', date: daysAgo(1, 17, 10), unread: false },
    { id: 'n5', kind: 'card', group: 'cards', title: 'بطاقتك الجديدة جاهزة', body: 'تم شحن بطاقة الحمد الكحلية، وهي في طريقها إليك.', date: daysAgo(1, 14, 30), unread: false },
  ];

  // Opening balance is back-solved so the dashboard starts at $12,458.67.
  const net = transactions.reduce((s, t) => s + signed(t), 0);
  const openingBalance = Math.round((12458.67 - net) * 100) / 100;

  return { balanceHidden: false, openingBalance, cards, transactions, notifications };
}

export const signed = (t: Transaction) => (t.kind === 'income' ? t.amount : -t.amount);

/** Full Arabic card name for sentences/headings ("بطاقة الأعمال", not "البطاقة الأعمال"). */
export const cardTitle = (c: Pick<BankCard, 'label'>) => (c.label === 'الأساسية' ? 'البطاقة الأساسية' : `بطاقة ${c.label}`);
