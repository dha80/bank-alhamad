import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme';

/** One-tap switch between light and dark; shows the icon of the mode it switches to. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  const label = resolved === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن';
  return (
    <button className={`icon-btn ${className}`} onClick={toggle} aria-label={label} title={label}>
      {resolved === 'dark' ? <Sun size={20} strokeWidth={1.7} /> : <Moon size={20} strokeWidth={1.7} />}
    </button>
  );
}
