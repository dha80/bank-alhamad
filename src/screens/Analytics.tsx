import { useMemo, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { Segmented } from '../components/ui';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../data';
import { money } from '../format';
import { useStore } from '../store-context';
import type { Category } from '../types';

type Period = 'week' | 'month' | 'year';
const DAYS: Record<Period, number> = { week: 7, month: 30, year: 365 };

export function Analytics() {
  const { state } = useStore();
  const [period, setPeriod] = useState<Period>('month');

  const { income, expenses, slices } = useMemo(() => {
    const since = Date.now() - DAYS[period] * 86_400_000;
    const inPeriod = state.transactions.filter((t) => new Date(t.date).getTime() >= since);
    const income = inPeriod.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
    const spend = inPeriod.filter((t) => t.kind !== 'income');
    const expenses = spend.reduce((s, t) => s + t.amount, 0);
    const byCat = new Map<Category, number>();
    spend.forEach((t) => byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount));
    const slices = [...byCat.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([cat, value]) => ({ name: CATEGORY_LABELS[cat], value, pct: expenses ? value / expenses : 0, color: CATEGORY_COLORS[cat] ?? '#94A3B8' }));
    return { income, expenses, slices };
  }, [state.transactions, period]);

  return (
    <main className="screen screen--app">
      <h1 className="page-title">التحليلات</h1>
      <Segmented
        options={[{ value: 'week', label: 'أسبوع' }, { value: 'month', label: 'شهر' }, { value: 'year', label: 'سنة' }] as const}
        value={period}
        onChange={setPeriod}
      />
      <div className="stat-row">
        <div className="stat">
          <span>الدخل</span>
          <strong>{money(income, '+', true)}</strong>
        </div>
        <div className="stat">
          <span>المصروفات</span>
          <strong>{money(expenses, '-', true)}</strong>
        </div>
      </div>

      <section className="analytics-body panel--web">
        <h2 className="section-title">الإنفاق</h2>
        {slices.length ? (
          <div className="analytics-chart">
            <Donut slices={slices} total={expenses} />
            <ul className="legend">
              {slices.map((s) => (
                <li key={s.name}>
                  <span className="legend__dot" style={{ background: s.color }} />
                  <span className="legend__name">{s.name}</span>
                  <span className="legend__val">
                    {money(s.value)} ({Math.round(s.pct * 100)}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="muted center">لا يوجد إنفاق في هذه الفترة.</p>
        )}
      </section>
      <BottomNav fab={false} />
    </main>
  );
}

function Donut({ slices, total }: { slices: { name: string; pct: number; color: string }[]; total: number }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const gap = slices.length > 1 ? 14 : 0; // px gap between segments (accounts for round caps)
  let offset = 0;
  return (
    <figure className="donut">
      <svg viewBox="0 0 200 200" role="img" aria-label="الإنفاق حسب الفئة">
        <g transform="rotate(-90 100 100)">
          {slices.map((s) => {
            const len = Math.max(0.5, s.pct * c - gap);
            const el = (
              <circle key={s.name} cx="100" cy="100" r={r} fill="none" stroke={s.color} strokeWidth="22" strokeLinecap="round" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset}>
                <title>{`${s.name}: ${Math.round(s.pct * 100)}%`}</title>
              </circle>
            );
            offset += s.pct * c;
            return el;
          })}
        </g>
      </svg>
      <figcaption>
        <span className="muted small">إجمالي الإنفاق</span>
        <strong>{money(total)}</strong>
      </figcaption>
    </figure>
  );
}
