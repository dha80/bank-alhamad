import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TxRow } from '../components/TxRow';
import { BackHeader, Chips } from '../components/ui';
import { CATEGORY_LABELS } from '../data';
import { useStore } from '../store-context';
import type { TxKind } from '../types';

type Filter = 'all' | TxKind;
const FILTERS = [
  { value: 'all', label: 'الكل' },
  { value: 'income', label: 'الدخل' },
  { value: 'expense', label: 'المصروفات' },
  { value: 'transfer', label: 'التحويلات' },
] as const;

export function Activity() {
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return [...state.transactions]
      .filter((t) => filter === 'all' || t.kind === filter)
      .filter((t) => !needle || t.title.toLowerCase().includes(needle) || (CATEGORY_LABELS[t.category] ?? '').includes(needle))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, filter, q]);

  return (
    <main className="screen screen--app">
      <BackHeader title="آخر العمليات" to="/home" />
      <div className="toolbar">
        <Chips label="تصفية المعاملات" options={FILTERS} value={filter} onChange={setFilter} />
        <div className="search">
          <Search size={16} />
          <input placeholder="ابحث في المعاملات" value={q} onChange={(e) => setQ(e.target.value)} aria-label="ابحث في المعاملات" />
        </div>
      </div>
      <ul className="tx-list panel--web">
        {list.length ? list.map((t) => <TxRow key={t.id} tx={t} />) : <p className="muted center">لا توجد معاملات.</p>}
      </ul>
    </main>
  );
}
