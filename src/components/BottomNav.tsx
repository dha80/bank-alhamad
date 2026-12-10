import { ChartColumn, CreditCard, House, Plus } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { QUICK_ACTIONS, QuickActionSheet, type QuickAction } from './QuickActions';

const tabs = [
  { to: '/home', label: 'الرئيسية', Icon: House },
  { to: '/cards', label: 'البطاقات', Icon: CreditCard },
  { to: '/analytics', label: 'التحليلات', Icon: ChartColumn },
];

/** Mobile-only navigation (hidden on desktop, where the sidebar takes over). */
export function BottomNav({ fab = true }: { fab?: boolean }) {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<QuickAction | null>(null);

  return (
    <>
      {open && <div className="dim" onClick={() => setOpen(false)} />}
      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        <div className="bottom-nav__pill">
          {tabs.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `bottom-nav__tab ${isActive ? 'is-active' : ''}`} aria-label={label}>
              <Icon size={20} strokeWidth={1.8} />
            </NavLink>
          ))}
        </div>

        {fab && (
          <div className="fab-wrap">
            {open && (
              <ul className="fab-menu">
                {QUICK_ACTIONS.map(({ id, label, Icon }, i) => (
                  <li key={id} style={{ animationDelay: `${(QUICK_ACTIONS.length - i) * 30}ms` }}>
                    <button
                      onClick={() => {
                        setOpen(false);
                        setAction(id);
                      }}
                    >
                      <span className="fab-menu__label">{label}</span>
                      <span className="fab-menu__icon">
                        <Icon size={16} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button
              className={`fab ${open ? 'fab--open' : ''}`}
              aria-label={open ? 'إغلاق الإجراءات السريعة' : 'إجراءات سريعة'}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <Plus size={24} />
            </button>
          </div>
        )}
      </nav>
      {action && <QuickActionSheet action={action} onClose={() => setAction(null)} />}
    </>
  );
}
