import { ArrowLeftRight, Bell, ChartColumn, CreditCard, House, LogOut, MessageCircleQuestion, Settings, User } from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useStore } from '../store-context';
import { Logo } from './Logo';
import { QUICK_ACTIONS, QuickActionSheet, type QuickAction } from './QuickActions';
import { ThemeToggle } from './ThemeToggle';

const NAV = [
  { to: '/home', label: 'الرئيسية', Icon: House },
  { to: '/cards', label: 'البطاقات', Icon: CreditCard },
  { to: '/analytics', label: 'التحليلات', Icon: ChartColumn },
  { to: '/activity', label: 'المعاملات', Icon: ArrowLeftRight },
  { to: '/notifications', label: 'الإشعارات', Icon: Bell },
];

const ACCOUNT = [
  { to: '/profile', label: 'الملف الشخصي', Icon: User },
  { to: '/settings', label: 'الإعدادات', Icon: Settings },
  { to: '/help', label: 'مركز المساعدة', Icon: MessageCircleQuestion },
];

/**
 * Layout for signed-in pages. On desktop (≥ 960px) it shows a sidebar with navigation
 * and quick actions; on phones the sidebar is hidden and each screen shows the bottom nav.
 */
export function AppShell() {
  const { state, signOut } = useStore();
  const nav = useNavigate();
  const [action, setAction] = useState<QuickAction | null>(null);
  const unread = state.notifications.filter((n) => n.unread).length;

  const link = ({ to, label, Icon }: (typeof NAV)[number]) => (
    <NavLink key={to} to={to} className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}>
      <Icon size={20} strokeWidth={1.7} />
      <span>{label}</span>
      {to === '/notifications' && unread > 0 && <span className="sidebar__count">{unread}</span>}
    </NavLink>
  );

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="القائمة الجانبية">
        <div className="sidebar__brand">
          <Logo size={30} />
          <span>بنك الحمد</span>
          <ThemeToggle className="icon-btn--sm sidebar__theme" />
        </div>

        <nav className="sidebar__group">{NAV.map(link)}</nav>

        <div className="sidebar__group">
          <span className="sidebar__heading">إجراءات سريعة</span>
          {QUICK_ACTIONS.map(({ id, label, Icon }) => (
            <button key={id} className="sidebar__link" onClick={() => setAction(id)}>
              <span className="sidebar__qa"><Icon size={14} /></span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        <nav className="sidebar__group">
          <span className="sidebar__heading">الحساب</span>
          {ACCOUNT.map(link)}
        </nav>

        <div className="sidebar__user">
          <img src="./assets/avatar.png" alt="" className="avatar" />
          <span className="sidebar__user-text">
            <strong>{state.user?.fullName}</strong>
            <small>{state.user?.email}</small>
          </span>
          <button
            className="icon-btn icon-btn--sm"
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            onClick={() => {
              signOut();
              nav('/welcome', { replace: true });
            }}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <div className="shell__main">
        <Outlet />
      </div>
      {action && <QuickActionSheet action={action} onClose={() => setAction(null)} />}
    </div>
  );
}
