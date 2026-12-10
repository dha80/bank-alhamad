import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { CATEGORY_LABELS } from '../data';
import { money, shortDate } from '../format';
import type { Transaction } from '../types';

export function TxRow({ tx, className = '' }: { tx: Transaction; className?: string }) {
  const incoming = tx.kind === 'income';
  return (
    <li className={`tx-row ${className}`}>
      <span className="tx-row__icon">{incoming ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
      <span className="tx-row__main">
        <span className="tx-row__title">{tx.title}</span>
        <span className="tx-row__sub">{CATEGORY_LABELS[tx.category] ?? tx.category}</span>
      </span>
      <span className="tx-row__side">
        <span className={`tx-row__amount ${incoming ? 'is-in' : ''}`}>{money(tx.amount, incoming ? '+' : '')}</span>
        <span className="tx-row__sub">{shortDate(tx.date)}</span>
      </span>
    </li>
  );
}
