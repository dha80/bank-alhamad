import { Lock } from 'lucide-react';
import { DESIGNS } from '../data';
import type { CardDesign } from '../types';
import { Logo } from './Logo';

interface Props {
  design: CardDesign;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  locked?: boolean;
  tilt?: boolean;
  shine?: boolean;
  className?: string;
}

/** The Riseo payment card, drawn in CSS. The card face stays LTR like a real printed card. */
export function BankCardView({ design, size = 'md', locked, tilt, shine, className = '' }: Props) {
  return (
    <div
      className={`bank-card bank-card--${design} bank-card--${size} ${tilt ? 'bank-card--tilt' : ''} ${shine ? 'bank-card--shine' : ''} ${className}`}
      role="img"
      aria-label={`بطاقة ${DESIGNS[design].name}${locked ? ' (مقفلة)' : ''}`}
    >
      <Logo className="bank-card__logo" />
      <span className="bank-card__chip" />
      <span className="bank-card__name">{DESIGNS[design].printed}</span>
      <img className="bank-card__brand" src="./assets/mastercard.png" alt="" />
      {locked && (
        <span className="bank-card__locked">
          <Lock size={size === 'xs' ? 10 : 18} />
        </span>
      )}
    </div>
  );
}
