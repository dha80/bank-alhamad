import { ArrowUpRight, CheckCircle2, ReceiptText, ScanLine } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { money } from '../format';
import { useStore } from '../store-context';
import { Field, Sheet } from './ui';

export type QuickAction = 'send' | 'bills' | 'scan';

export const QUICK_ACTIONS: { id: QuickAction; label: string; Icon: typeof ScanLine }[] = [
  { id: 'bills', label: 'دفع الفواتير', Icon: ReceiptText },
  { id: 'scan', label: 'امسح وادفع', Icon: ScanLine },
  { id: 'send', label: 'إرسال أموال', Icon: ArrowUpRight },
];

const BILLERS = [
  { id: 'electricity', label: 'الكهرباء' },
  { id: 'water', label: 'المياه' },
  { id: 'internet', label: 'الإنترنت' },
  { id: 'mobile', label: 'الجوال' },
] as const;

const MERCHANT = 'مقهى بلو بوتل';

function useCardChoice() {
  const { state } = useStore();
  const usable = state.cards.filter((c) => !c.locked);
  const [cardId, setCardId] = useState(usable[0]?.id ?? '');
  const select = (
    <Field label="الدفع بواسطة">
      <select className="input" value={cardId} onChange={(e) => setCardId(e.target.value)}>
        {usable.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label} — {c.number.slice(-4)}
          </option>
        ))}
      </select>
    </Field>
  );
  return { cardId, select, noCards: usable.length === 0 };
}

function parseAmount(raw: string) {
  const n = Number(raw.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

function amountError(n: number, balance: number, limit: number | null | undefined) {
  if (!n || n <= 0) return 'أدخل مبلغاً أكبر من صفر';
  if (n > balance) return 'المبلغ أكبر من رصيدك المتاح';
  if (limit != null && n > limit) return `المبلغ يتجاوز الحد اليومي لهذه البطاقة (${money(limit)})`;
  return '';
}

export function QuickActionSheet({ action, onClose }: { action: QuickAction; onClose: () => void }) {
  const { balance, state, addTransaction, showToast } = useStore();
  const { cardId, select, noCards } = useCardChoice();
  const card = state.cards.find((c) => c.id === cardId);

  const [name, setName] = useState('');
  const [biller, setBiller] = useState<(typeof BILLERS)[number]>(BILLERS[0]);
  const [raw, setRaw] = useState(action === 'scan' ? '4.50' : '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scanned, setScanned] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const amount = parseAmount(raw);
    const next: Record<string, string> = {};
    if (action === 'send' && name.trim().length < 2) next.name = 'أدخل اسم المستلم';
    const aErr = amountError(amount, balance, card?.spendingLimit);
    if (aErr) next.amount = aErr;
    setErrors(next);
    if (Object.keys(next).length) return;

    if (action === 'send') {
      addTransaction(
        { title: `تحويل إلى ${name.trim()}`, category: 'Transfer', kind: 'transfer', amount, cardId },
        { kind: 'out', group: 'transactions', title: 'تم إرسال الأموال', body: `أرسلت ${money(amount)} إلى ${name.trim()}.` },
      );
      showToast(`تم إرسال ${money(amount)} إلى ${name.trim()}`);
    } else if (action === 'bills') {
      addTransaction(
        { title: `فاتورة ${biller.label}`, category: 'Bills', kind: 'expense', amount, cardId },
        { kind: 'out', group: 'transactions', title: 'تم دفع الفاتورة', body: `تم دفع فاتورة ${biller.label} بقيمة ${money(amount)}.` },
      );
      showToast(`تم دفع فاتورة ${biller.label}`);
    } else {
      addTransaction(
        { title: MERCHANT, category: 'Food', kind: 'expense', amount, cardId },
        { kind: 'out', group: 'transactions', title: 'تمت عملية شراء', body: `${MERCHANT}، دفعت ${money(amount)} عبر امسح وادفع.` },
      );
      showToast(`تم دفع ${money(amount)}`);
    }
    onClose();
  };

  const title = QUICK_ACTIONS.find((a) => a.id === action)!.label;

  if (noCards) {
    return (
      <Sheet title={title} onClose={onClose}>
        <p className="muted">جميع بطاقاتك مقفلة. افتح قفل إحدى البطاقات من صفحة بطاقاتي لإتمام الدفع.</p>
        <button className="btn btn--primary" onClick={onClose}>حسناً</button>
      </Sheet>
    );
  }

  if (action === 'scan' && !scanned) {
    return (
      <Sheet title={title} onClose={onClose}>
        <button className="scanner" onClick={() => setScanned(true)} aria-label="محاكاة مسح رمز QR">
          <ScanLine size={56} />
          <span>اضغط لمسح رمز QR الخاص بالتاجر</span>
        </button>
      </Sheet>
    );
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        {action === 'scan' && (
          <div className="scan-result">
            <CheckCircle2 size={20} /> {MERCHANT}
          </div>
        )}
        {action === 'send' && (
          <Field label="المستلم" error={errors.name}>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم الكامل" autoFocus />
          </Field>
        )}
        {action === 'bills' && (
          <div className="biller-grid">
            {BILLERS.map((b) => (
              <button type="button" key={b.id} className={`chip ${biller.id === b.id ? 'chip--active' : ''}`} onClick={() => setBiller(b)}>
                {b.label}
              </button>
            ))}
          </div>
        )}
        <Field label="المبلغ (دولار)" error={errors.amount}>
          <input
            className="input input--ltr"
            inputMode="decimal"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="0.00"
            readOnly={action === 'scan'}
          />
        </Field>
        {select}
        <p className="hint">الرصيد المتاح: {money(balance)}</p>
        <button className="btn btn--primary" type="submit">
          {action === 'send' ? 'إرسال' : 'ادفع'}
        </button>
      </form>
    </Sheet>
  );
}
