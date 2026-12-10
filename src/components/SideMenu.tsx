import { ArrowLeftRight, Bell, CreditCard, MessageCircleQuestion, Settings, User } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { firstName } from '../format';
import { useStore } from '../store-context';
import { ForwardIcon } from './ui';

export const MENU_ITEMS = [
  { to: '/profile', label: 'الملف الشخصي', Icon: User },
  { to: '/cards', label: 'تفاصيل البطاقة', Icon: CreditCard },
  { to: '/activity', label: 'المعاملات', Icon: ArrowLeftRight },
  { to: '/notifications', label: 'الإشعارات', Icon: Bell },
  { to: '/settings', label: 'إعدادات التطبيق', Icon: Settings },
  { to: '/help', label: 'مركز المساعدة', Icon: MessageCircleQuestion },
];

export function SideMenu({ onClose }: { onClose: () => void }) {
  const { state, signOut } = useStore();
  const nav = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer" aria-label="القائمة" onClick={(e) => e.stopPropagation()}>
        <h2 className="drawer__title">مرحباً {firstName(state.user?.fullName)}!</h2>
        <ul className="drawer__list">
          {MENU_ITEMS.map(({ to, label, Icon }) => (
            <li key={to}>
              <Link to={to} onClick={onClose}>
                <Icon size={22} strokeWidth={1.6} />
                <span>{label}</span>
                <ForwardIcon size={18} className="muted" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="drawer__foot">
          <Link to="/legal/privacy" onClick={onClose}>الأمان والخصوصية</Link>
          <Link to="/legal/terms" onClick={onClose}>الشروط والأحكام</Link>
          <button
            onClick={() => {
              signOut();
              nav('/welcome', { replace: true });
            }}
          >
            تسجيل الخروج
          </button>
        </div>
      </aside>
    </div>
  );
}
