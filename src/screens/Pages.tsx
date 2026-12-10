import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackHeader, Sheet } from '../components/ui';
import { DESIGNS } from '../data';
import { useStore } from '../store-context';
import { useTheme, type ThemeMode } from '../theme';

export function Profile() {
  const { state } = useStore();
  const u = state.user;
  const rows: [string, string][] = [
    ['الاسم الكامل', u?.fullName || '—'],
    ['البريد الإلكتروني', u?.email || '—'],
    ['تاريخ الميلاد', u?.dateOfBirth || '—'],
    ['الدولة/المنطقة', u?.country || '—'],
    ['العنوان', u?.address || '—'],
    ['تصميم البطاقة', u ? DESIGNS[u.cardDesign].name : '—'],
    ['الاهتمامات', u?.categories.join('، ') || '—'],
  ];
  return (
    <main className="screen screen--app">
      <BackHeader title="الملف الشخصي" to="/home" />
      <div className="narrow">
        <div className="profile-head">
          <img src="./assets/avatar.png" alt="" className="avatar avatar--lg" />
          <strong>{u?.fullName}</strong>
          <span className="muted small ltr">{u?.email}</span>
        </div>
        <dl className="kv">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  );
}

const THEME_OPTIONS: [ThemeMode, string][] = [
  ['light', 'فاتح'],
  ['dark', 'داكن'],
  ['system', 'تلقائي'],
];

export function Settings() {
  const { resetDemo, deleteAccount, signOut, showToast } = useStore();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const theme = useTheme();
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() =>
    JSON.parse(localStorage.getItem('riseo:prefs') ?? '{"push":true,"email":false,"biometric":true}'),
  );
  const toggle = (k: string) => {
    const next = { ...prefs, [k]: !prefs[k] };
    setPrefs(next);
    localStorage.setItem('riseo:prefs', JSON.stringify(next));
  };
  return (
    <main className="screen screen--app">
      <BackHeader title="إعدادات التطبيق" to="/home" />
      <div className="narrow stack">
        <section className="settings-theme">
          <h2 className="section-title">المظهر</h2>
          <div className="segmented" role="radiogroup" aria-label="المظهر">
            {THEME_OPTIONS.map(([m, label]) => (
              <button key={m} role="radio" aria-checked={theme.mode === m} className={theme.mode === m ? 'is-active' : ''} onClick={() => theme.setMode(m)}>
                {label}
              </button>
            ))}
          </div>
        </section>
        <ul className="settings-list">
          {[
            ['push', 'الإشعارات الفورية'],
            ['email', 'كشوف الحساب عبر البريد'],
            ['biometric', 'الدخول ببصمة الوجه أو الإصبع'],
          ].map(([k, label]) => (
            <li key={k}>
              <label className="settings-list__toggle">
                <span className="settings-list__main">{label}</span>
                <input type="checkbox" className="switch" checked={!!prefs[k]} onChange={() => toggle(k)} />
              </label>
            </li>
          ))}
        </ul>
        <ul className="settings-list">
          <li>
            <button onClick={() => { resetDemo(); showToast('تمت استعادة البيانات التجريبية'); }}>
              <span className="settings-list__main">إعادة تعيين البيانات التجريبية</span>
            </button>
          </li>
          <li>
            <button onClick={() => { signOut(); nav('/welcome', { replace: true }); }}>
              <span className="settings-list__main">تسجيل الخروج</span>
            </button>
          </li>
          <li>
            <button className="danger" onClick={() => setConfirm(true)}>
              <span className="settings-list__main">حذف الحساب</span>
            </button>
          </li>
        </ul>
      </div>
      {confirm && (
        <Sheet title="حذف الحساب؟" onClose={() => setConfirm(false)}>
          <p className="muted">سيتم حذف ملفك الشخصي وبطاقاتك وسجل عملياتك من هذا الجهاز. لا يمكن التراجع عن ذلك.</p>
          <button className="btn btn--danger" onClick={() => { deleteAccount(); nav('/welcome', { replace: true }); }}>
            حذف الحساب
          </button>
        </Sheet>
      )}
    </main>
  );
}

const FAQ: [string, string][] = [
  ['كيف أقفل بطاقتي؟', 'افتح صفحة بطاقاتي، اختر البطاقة وفعّل "قفل البطاقة مؤقتاً". سيتم رفض المدفوعات حتى تفتح القفل.'],
  ['كيف أغيّر حد الإنفاق؟', 'من بطاقاتي ← تحديد حد الإنفاق. الحد يومي ويمكن إلغاؤه في أي وقت.'],
  ['أين أجد رقم بطاقتي؟', 'افتح بطاقاتي واضغط على التفاصيل، ويمكنك نسخ الرقم من هناك.'],
  ['كيف أرسل أموالاً؟', 'اضغط زر + في الرئيسية أو البطاقات واختر إرسال أموال. على الكمبيوتر تجدها في القائمة الجانبية.'],
];

export function Help() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <main className="screen screen--app">
      <BackHeader title="مركز المساعدة" to="/home" />
      <div className="narrow stack">
        <ul className="faq">
          {FAQ.map(([q, a], i) => (
            <li key={q}>
              <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span>{q}</span>
                <ChevronDown size={18} className={open === i ? 'rot' : ''} />
              </button>
              {open === i && <p>{a}</p>}
            </li>
          ))}
        </ul>
        <p className="muted small center">ما زلت تحتاج مساعدة؟ راسلنا على <span className="ltr">support@alhamad.bank</span></p>
      </div>
    </main>
  );
}

const LEGAL: Record<string, { title: string; body: string[] }> = {
  terms: {
    title: 'الشروط والأحكام',
    body: [
      'تنظّم هذه الشروط استخدامك لتطبيق بنك الحمد والبطاقات الصادرة من خلاله.',
      'أنت مسؤول عن الحفاظ على سرية بيانات الدخول وتفاصيل بطاقتك.',
      'قد يقوم بنك الحمد بتحديث هذه الشروط، وسنبلغك داخل التطبيق قبل سريان أي تغيير.',
    ],
  },
  privacy: {
    title: 'الأمان والخصوصية',
    body: [
      'نجمع فقط المعلومات اللازمة لفتح حسابك وتشغيله.',
      'أرقام البطاقات والبيانات الشخصية مشفّرة أثناء النقل والتخزين.',
      'يمكنك طلب نسخة من بياناتك أو حذف حسابك في أي وقت من إعدادات التطبيق.',
    ],
  },
};

export function Legal() {
  const { doc = 'terms' } = useParams();
  const page = LEGAL[doc] ?? LEGAL.terms;
  return (
    <main className="screen screen--doc">
      <BackHeader title={page.title} />
      <div className="prose">
        {page.body.map((p) => <p key={p}>{p}</p>)}
      </div>
    </main>
  );
}
