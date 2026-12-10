import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store-context';

/** In RTL "back" points right and "forward" points left. */
export const BackIcon = ChevronRight;
export const ForwardIcon = ChevronLeft;

export function BackHeader({ title, to, right }: { title: string; to?: string; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <header className="back-header">
      <button className="icon-btn back-header__back" aria-label="رجوع" onClick={() => (to ? nav(to) : nav(-1))}>
        <BackIcon size={22} />
      </button>
      <h1>{title}</h1>
      <div className="back-header__right">{right}</div>
    </header>
  );
}

export function StepHeader({ step, total = 5 }: { step: number; total?: number }) {
  const nav = useNavigate();
  return (
    <div className="step-header">
      <div className="step-header__bar">
        <span style={{ width: `${(step / total) * 100}%` }} />
      </div>
      <div className="step-header__row">
        {step > 1 ? (
          <button className="icon-btn icon-btn--sm" aria-label="رجوع" onClick={() => nav(-1)}>
            <BackIcon size={18} />
          </button>
        ) : (
          <span />
        )}
        <span className="step-header__label">
          الخطوة {step} من {total}
        </span>
        <span />
      </div>
    </div>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="chips" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          className={`chip ${value === o.value ? 'chip--active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          className={value === o.value ? 'is-active' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>{title}</h2>
          <button className="icon-btn icon-btn--sm" aria-label="إغلاق" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, error, children }: { label?: string; error?: string; children: ReactNode }) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`}>
      {label && <span className="field__label">{label}</span>}
      {children}
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}

export function Toast() {
  const { toast } = useStore();
  return (
    <div className={`toast ${toast ? 'toast--show' : ''}`} role="status" aria-live="polite">
      {toast}
    </div>
  );
}

export function Legal() {
  return (
    <p className="legal">
      بالمتابعة، أنت تؤكد أنك قرأت ووافقت على <Link to="/legal/terms">شروط الخدمة</Link> و
      <Link to="/legal/privacy">سياسة الخصوصية</Link> المنشورة على موقعنا.
    </p>
  );
}
