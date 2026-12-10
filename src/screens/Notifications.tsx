import { ArrowDownLeft, ArrowUpRight, CreditCard, Settings, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BackHeader, Chips } from '../components/ui';
import { groupDay, timeOfDay } from '../format';
import { useStore } from '../store-context';
import type { NotificationGroup, NotificationKind } from '../types';

type Filter = 'all' | NotificationGroup;
const FILTERS = [
  { value: 'all', label: 'الكل' },
  { value: 'transactions', label: 'المعاملات' },
  { value: 'cards', label: 'البطاقات' },
  { value: 'security', label: 'الأمان' },
] as const;

const ICONS: Record<NotificationKind, { Icon: typeof Settings; cls: string }> = {
  in: { Icon: ArrowDownLeft, cls: 'n-icon--in' },
  out: { Icon: ArrowUpRight, cls: '' },
  settings: { Icon: Settings, cls: 'n-icon--settings' },
  card: { Icon: CreditCard, cls: 'n-icon--card' },
  security: { Icon: ShieldCheck, cls: 'n-icon--settings' },
};

export function Notifications() {
  const { state, markRead, markAllRead } = useStore();
  const [filter, setFilter] = useState<Filter>('all');

  const groups = useMemo(() => {
    const out = new Map<string, typeof state.notifications>();
    [...state.notifications]
      .filter((n) => filter === 'all' || n.group === filter)
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((n) => {
        const k = groupDay(n.date);
        out.set(k, [...(out.get(k) ?? []), n]);
      });
    return [...out.entries()];
  }, [state.notifications, filter]);

  const hasUnread = state.notifications.some((n) => n.unread);

  return (
    <main className="screen screen--app">
      <BackHeader
        title="الإشعارات"
        to="/home"
        right={hasUnread && <button className="link small" onClick={markAllRead}>تعليم الكل كمقروء</button>}
      />
      <Chips label="تصفية الإشعارات" options={FILTERS} value={filter} onChange={setFilter} />
      <div className="panel--web">
        {groups.length === 0 && <p className="muted center">لا توجد إشعارات جديدة.</p>}
        {groups.map(([day, items]) => (
          <section key={day} className="n-group">
            <h2>{day}</h2>
            <ul>
              {items.map((n) => {
                const { Icon, cls } = ICONS[n.kind];
                return (
                  <li key={n.id}>
                    <button className="n-item" onClick={() => markRead(n.id)}>
                      <span className={`n-icon ${cls}`}>
                        <Icon size={18} />
                      </span>
                      <span className="n-item__body">
                        <strong>{n.title}</strong>
                        <span>{n.body}</span>
                        <small>{timeOfDay(n.date)}</small>
                      </span>
                      {n.unread && <span className="n-item__dot" aria-label="غير مقروء" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
