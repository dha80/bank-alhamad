import { Copy, Lock, Pencil, RefreshCw, Upload, Wallet } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BankCardView } from '../components/BankCardView';
import { BottomNav } from '../components/BottomNav';
import { TxRow } from '../components/TxRow';
import { Field, ForwardIcon, Segmented, Sheet } from '../components/ui';
import { groupCardNumber, money } from '../format';
import { cardTitle } from '../data';
import { useStore } from '../store-context';
import type { BankCard } from '../types';

type Panel = 'details' | 'limit' | 'replace' | null;

/** In RTL, scrollLeft runs from 0 to negative values; normalise to a page index. */
const pageOf = (el: HTMLElement) => Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
const isRtl = (el: HTMLElement) => getComputedStyle(el).direction === 'rtl';

export function Cards() {
  const { state, updateCard, notify, showToast } = useStore();
  const [params, setParams] = useSearchParams();
  const initial = Math.max(0, state.cards.findIndex((c) => c.id === params.get('card')));
  const [index, setIndex] = useState(initial);
  const [tab, setTab] = useState<'details' | 'activity'>('details');
  const [panel, setPanel] = useState<Panel>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const card = state.cards[index];

  const onScroll = () => {
    const s = scroller.current;
    if (!s) return;
    const i = pageOf(s);
    if (i !== index && state.cards[i]) {
      setIndex(i);
      setParams({ card: state.cards[i].id }, { replace: true });
    }
  };

  const goTo = (i: number) => {
    const s = scroller.current;
    if (!s) return;
    s.scrollTo({ left: (isRtl(s) ? -1 : 1) * i * s.clientWidth, behavior: 'smooth' });
  };

  if (!card) return null;
  const txs = state.transactions.filter((t) => t.cardId === card.id).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="screen screen--app">
      <h1 className="page-title">بطاقاتي</h1>

      <div className="cards-layout">
        <div className="cards-layout__visual">
          <div className="card-pager" ref={scroller} onScroll={onScroll}>
            {state.cards.map((c) => (
              <div className="card-pager__page" key={c.id}>
                <BankCardView design={c.design} size="lg" locked={c.locked} />
              </div>
            ))}
          </div>
          <p className="center card-pager__label">{cardTitle(card)}</p>
          <div className="dots" role="tablist" aria-label="البطاقات">
            {state.cards.map((c, i) => (
              <button key={c.id} role="tab" aria-selected={i === index} aria-label={cardTitle(c)} className={i === index ? 'is-active' : ''} onClick={() => goTo(i)} />
            ))}
          </div>
        </div>

        <div className="cards-layout__panel">
          <Segmented
            options={[{ value: 'details', label: 'التفاصيل' }, { value: 'activity', label: 'النشاط' }] as const}
            value={tab}
            onChange={(v) => {
              setTab(v);
              if (v === 'details') setPanel('details');
            }}
          />

          {tab === 'details' ? (
            <ul className="settings-list">
              <li>
                <button
                  onClick={() => {
                    updateCard(card.id, { inWallet: !card.inWallet });
                    showToast(card.inWallet ? 'تمت الإزالة من Apple Pay' : 'تمت الإضافة إلى Apple Pay');
                  }}
                >
                  <Wallet size={20} strokeWidth={1.6} />
                  <span className="settings-list__main">{card.inWallet ? 'إزالة من Apple Pay' : 'إضافة إلى Apple Pay'}</span>
                  {card.inWallet && <span className="badge">مُضافة</span>}
                </button>
              </li>
              <li>
                <button onClick={() => setPanel('limit')}>
                  <Upload size={20} strokeWidth={1.6} />
                  <span className="settings-list__main">
                    تحديد حد الإنفاق
                    <small>{card.spendingLimit != null ? `${money(card.spendingLimit)} يومياً` : 'لأجهزة الصراف والمدفوعات'}</small>
                  </span>
                  <Pencil size={16} className="muted" />
                </button>
              </li>
              <li>
                <label className="settings-list__toggle">
                  <Lock size={20} strokeWidth={1.6} />
                  <span className="settings-list__main">قفل البطاقة مؤقتاً</span>
                  <input
                    type="checkbox"
                    className="switch"
                    checked={card.locked}
                    onChange={(e) => {
                      updateCard(card.id, { locked: e.target.checked });
                      showToast(e.target.checked ? `تم قفل ${cardTitle(card)}` : `تم فتح ${cardTitle(card)}`);
                    }}
                  />
                </label>
              </li>
              <li>
                <button onClick={() => setPanel('replace')}>
                  <RefreshCw size={20} strokeWidth={1.6} />
                  <span className="settings-list__main">استبدال البطاقة</span>
                  <ForwardIcon size={18} className="muted" />
                </button>
              </li>
            </ul>
          ) : (
            <ul className="tx-list">
              {txs.length ? txs.map((t) => <TxRow key={t.id} tx={t} />) : <p className="muted center">لا توجد معاملات على هذه البطاقة بعد.</p>}
            </ul>
          )}
        </div>
      </div>

      <BottomNav />

      {panel === 'details' && <CardDetailsSheet card={card} onClose={() => setPanel(null)} />}
      {panel === 'limit' && <LimitSheet card={card} onClose={() => setPanel(null)} />}
      {panel === 'replace' && (
        <Sheet title="استبدال البطاقة" onClose={() => setPanel(null)}>
          <p className="muted">
            سنقفل {cardTitle(card)} الحالية ونشحن بطاقة جديدة إلى {state.user?.address || 'عنوانك'}. سيتغير رقم البطاقة.
          </p>
          <button
            className="btn btn--primary"
            onClick={() => {
              updateCard(card.id, { locked: true });
              notify({ kind: 'card', group: 'cards', title: 'تم طلب بطاقة بديلة', body: `${cardTitle(card)} الجديدة في الطريق، وتم قفل البطاقة القديمة.` });
              showToast('تم طلب البطاقة البديلة');
              setPanel(null);
            }}
          >
            طلب بطاقة بديلة
          </button>
        </Sheet>
      )}
    </main>
  );
}

function CardDetailsSheet({ card, onClose }: { card: BankCard; onClose: () => void }) {
  const { showToast } = useStore();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(card.number);
      showToast('تم نسخ رقم البطاقة');
    } catch {
      showToast('تعذّر الوصول إلى الحافظة');
    }
  };
  return (
    <Sheet title="تفاصيل البطاقة" onClose={onClose}>
      <div className="detail-grid">
        <div className="detail detail--full">
          <span>الاسم</span>
          <strong>{card.holder}</strong>
        </div>
        <div className="detail detail--full">
          <span>رقم البطاقة</span>
          <strong className="ltr">{groupCardNumber(card.number)}</strong>
          <button className="icon-btn icon-btn--xs detail__action" onClick={copy} aria-label="نسخ رقم البطاقة">
            <Copy size={16} />
          </button>
        </div>
        <div className="detail">
          <span>تاريخ الانتهاء</span>
          <strong className="ltr">{card.expiry}</strong>
        </div>
        <div className="detail">
          <span>CVV</span>
          <strong className="ltr">{card.cvv}</strong>
        </div>
      </div>
      <button className="btn btn--primary" onClick={onClose}>إغلاق</button>
    </Sheet>
  );
}

function LimitSheet({ card, onClose }: { card: BankCard; onClose: () => void }) {
  const { updateCard, notify, showToast } = useStore();
  const [raw, setRaw] = useState(card.spendingLimit?.toString() ?? '');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (raw.trim() === '') {
      updateCard(card.id, { spendingLimit: null });
      showToast('تمت إزالة حد الإنفاق');
      return onClose();
    }
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 10 || n > 50000) return setError('أدخل حداً بين 10 و 50,000 دولار');
    const limit = Math.round(n);
    updateCard(card.id, { spendingLimit: limit });
    notify({ kind: 'settings', group: 'security', title: 'تم تحديث إعدادات البطاقة', body: `تم تغيير حد الإنفاق اليومي إلى ${money(limit)}.` });
    showToast(`تم تحديد الحد اليومي بـ ${money(limit)}`);
    onClose();
  };

  return (
    <Sheet title="حد الإنفاق اليومي" onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <Field label="الحد (دولار) — اتركه فارغاً لإلغاء الحد" error={error}>
          <input className="input input--ltr" inputMode="numeric" value={raw} onChange={(e) => setRaw(e.target.value.replace(/\D/g, ''))} placeholder="500" autoFocus />
        </Field>
        <button className="btn btn--primary">حفظ</button>
      </form>
    </Sheet>
  );
}
