import { Bell, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BankCardView } from '../components/BankCardView';
import { BottomNav } from '../components/BottomNav';
import { QUICK_ACTIONS, QuickActionSheet, type QuickAction } from '../components/QuickActions';
import { SideMenu } from '../components/SideMenu';
import { ThemeToggle } from '../components/ThemeToggle';
import { TxRow } from '../components/TxRow';
import { ForwardIcon } from '../components/ui';
import { firstName, greeting, maskedLast4, money, splitMoney } from '../format';
import { useStore } from '../store-context';

export function Home() {
  const { state, balance, toggleBalance } = useStore();
  const [menu, setMenu] = useState(false);
  const [action, setAction] = useState<QuickAction | null>(null);
  const [whole, cents] = splitMoney(balance);
  const unread = state.notifications.some((n) => n.unread);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));

  const monthAgo = Date.now() - 30 * 86_400_000;
  const month = state.transactions.filter((t) => new Date(t.date).getTime() >= monthAgo);
  const income = month.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = month.filter((t) => t.kind !== 'income').reduce((s, t) => s + t.amount, 0);

  return (
    <main className="screen screen--app">
      <header className="home-head">
        <button className="home-head__user" onClick={() => setMenu(true)} aria-label="فتح القائمة">
          <img src="./assets/avatar.png" alt="" className="avatar" />
          <span>
            {greeting()}، {firstName(state.user?.fullName)}
          </span>
        </button>
        <div className="home-head__actions">
          <ThemeToggle className="home-head__theme" />
          <Link to="/notifications" className="icon-btn bell" aria-label={`الإشعارات${unread ? ' (غير مقروءة)' : ''}`}>
            <Bell size={22} strokeWidth={1.6} />
            {unread && <span className="bell__dot" />}
          </Link>
        </div>
      </header>

      <div className="home-grid">
        <div className="home-col">
          <section className="balance">
            <div className="balance__label">
              إجمالي الرصيد
              <button className="icon-btn icon-btn--xs" onClick={toggleBalance} aria-label={state.balanceHidden ? 'إظهار الرصيد' : 'إخفاء الرصيد'}>
                {state.balanceHidden ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="balance__amount" aria-live="polite">
              {state.balanceHidden ? '••••••' : <>{whole}<span>{cents}</span></>}
            </p>
            <div className="balance__stats">
              <span>الدخل هذا الشهر <strong className="is-in">{money(income, '+')}</strong></span>
              <span>المصروفات <strong>{money(spent, '-')}</strong></span>
            </div>
          </section>

          <section className="panel">
            <Link to="/cards" className="panel__head">
              <span>بطاقاتي</span>
              <ForwardIcon size={18} />
            </Link>
            <div className="mini-cards">
              {state.cards.map((c) => (
                <Link to={`/cards?card=${c.id}`} key={c.id} className="mini-card">
                  <BankCardView design={c.design} size="xs" locked={c.locked} />
                  <strong>{c.label}</strong>
                  <span className="muted">{maskedLast4(c.number)}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="qa-tiles web-only" aria-label="إجراءات سريعة">
            {QUICK_ACTIONS.map(({ id, label, Icon }) => (
              <button key={id} className="qa-tile" onClick={() => setAction(id)}>
                <span className="qa-tile__icon"><Icon size={18} /></span>
                {label}
              </button>
            ))}
          </section>
        </div>

        <section className="section home-col panel panel--web">
          <div className="section__head">
            <h2>آخر العمليات</h2>
            <Link to="/activity" className="muted small">عرض الكل</Link>
          </div>
          <ul className="tx-list">
            {recent.slice(0, 6).map((t) => <TxRow key={t.id} tx={t} />)}
            {recent.slice(6, 10).map((t) => <TxRow key={t.id} tx={t} className="web-only" />)}
          </ul>
        </section>
      </div>

      <BottomNav />
      {menu && <SideMenu onClose={() => setMenu(false)} />}
      {action && <QuickActionSheet action={action} onClose={() => setAction(null)} />}
    </main>
  );
}
