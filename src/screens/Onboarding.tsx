import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BankCardView } from '../components/BankCardView';
import { Logo } from '../components/Logo';
import { Field, Legal, StepHeader } from '../components/ui';
import { COUNTRIES, DESIGNS, SPENDING_CATEGORIES } from '../data';
import { useStore } from '../store-context';
import type { CardDesign } from '../types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- Splash ---------- */
export function Splash() {
  const nav = useNavigate();
  const { state } = useStore();
  useEffect(() => {
    const t = setTimeout(() => nav(state.signedIn ? '/home' : '/welcome', { replace: true }), 1200);
    return () => clearTimeout(t);
  }, [nav, state.signedIn]);
  return (
    <main className="splash">
      <Logo size={64} className="splash__logo" />
    </main>
  );
}

/* ---------- Welcome ---------- */
export function Welcome() {
  const nav = useNavigate();
  return (
    <main className="screen welcome">
      <Logo size={32} />
      <h1 className="display">
        أموالك
        <br />
        تعمل لصالحك
      </h1>
      <p className="lead">بنك الحمد يجمع بطاقاتك ومصاريفك وأموالك في لوحة تحكم واحدة.</p>
      <div className="welcome__card">
        <BankCardView design="black" size="lg" tilt />
        <div className="welcome__shadow" />
      </div>
      <div className="screen__footer">
        <Legal />
        <button className="btn btn--primary" onClick={() => nav('/signup')}>ابدأ الآن</button>
        <button className="btn btn--secondary" onClick={() => nav('/signin')}>تسجيل الدخول</button>
      </div>
    </main>
  );
}

/* ---------- Password input ---------- */
function PasswordInput(props: { value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-wrap">
      <input
        className="input"
        type={show ? 'text' : 'password'}
        placeholder="كلمة المرور"
        value={props.value}
        autoComplete={props.autoComplete}
        onChange={(e) => props.onChange(e.target.value)}
      />
      <button type="button" className="input-wrap__btn" aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} onClick={() => setShow((s) => !s)}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

function SocialButtons() {
  const { showToast } = useStore();
  const msg = 'الدخول عبر Google/Apple يحتاج ربط OAuth — استخدم البريد حالياً';
  return (
    <>
      <div className="divider-or"><span>أو</span></div>
      <button type="button" className="btn btn--secondary" onClick={() => showToast(msg)}>
        <img src="https://www.gstatic.com/images/branding/product/1x/googleg_48dp.png" width={18} height={18} alt="" /> المتابعة عبر Google
      </button>
      <button type="button" className="btn btn--secondary" onClick={() => showToast(msg)}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.3-.88-2.32-3.5zM14.2 6.13c.6-.74 1.01-1.75.9-2.77-.87.04-1.93.58-2.55 1.31-.56.65-1.05 1.69-.92 2.69.97.08 1.96-.49 2.57-1.23z"/></svg>
        المتابعة عبر Apple
      </button>
    </>
  );
}

/* ---------- Step 1: Create account ---------- */
export function SignUp() {
  const nav = useNavigate();
  const { startSignup, showToast, draft } = useStore();
  const [email, setEmail] = useState(draft.email ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'أدخل بريداً إلكترونياً صحيحاً';
    if (password.length < 8) next.password = 'استخدم 8 أحرف على الأقل';
    else if (!/\d/.test(password) || !/[a-zA-Z]/.test(password)) next.password = 'يجب أن تحتوي على أحرف وأرقام';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const otp = await startSignup(email, password);
    showToast(`وضع تجريبي — رمز التحقق: ${otp}`);
    nav('/verify');
  };

  return (
    <main className="screen">
      <StepHeader step={1} />
      <h1 className="title">إنشاء حساب</h1>
      <p className="subtitle">لنبدأ بإعداد حسابك</p>
      <form className="form" onSubmit={submit} noValidate>
        <Field error={errors.email}>
          <input className="input input--ltr" type="email" placeholder="البريد الإلكتروني" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field error={errors.password}>
          <PasswordInput value={password} onChange={setPassword} autoComplete="new-password" />
        </Field>
        <button className="btn btn--primary" disabled={busy}>إنشاء الحساب</button>
        <SocialButtons />
      </form>
      <div className="screen__footer">
        <p className="center muted small">
          لديك حساب بالفعل؟ <Link to="/signin">تسجيل الدخول</Link>
        </p>
        <Legal />
      </div>
    </main>
  );
}

/* ---------- Sign in ---------- */
export function SignIn() {
  const nav = useNavigate();
  const { signIn, state } = useStore();
  const [email, setEmail] = useState(state.user?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!state.user) return setError('لا يوجد حساب على هذا الجهاز بعد. أنشئ حساباً للبدء.');
    if (await signIn(email, password)) nav('/home', { replace: true });
    else setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
  };

  return (
    <main className="screen">
      <div className="step-header" />
      <h1 className="title">مرحباً بعودتك</h1>
      <p className="subtitle">سجّل الدخول إلى حسابك في بنك الحمد</p>
      <form className="form" onSubmit={submit} noValidate>
        <Field>
          <input className="input input--ltr" type="email" placeholder="البريد الإلكتروني" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field error={error}>
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" />
        </Field>
        <button className="btn btn--primary">تسجيل الدخول</button>
        <SocialButtons />
      </form>
      <div className="screen__footer">
        <p className="center muted small">
          جديد في بنك الحمد؟ <Link to="/signup">أنشئ حساباً</Link>
        </p>
      </div>
    </main>
  );
}

/* ---------- Step 2: Verify email ---------- */
export function Verify() {
  const nav = useNavigate();
  const { draft, updateDraft, showToast } = useStore();
  const [digits, setDigits] = useState(['', '', '', '', '']);
  const [error, setError] = useState('');
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!draft.email) nav('/signup', { replace: true });
    else refs.current[0]?.focus();
  }, [draft.email, nav]);

  const setAt = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '');
    if (clean.length > 1) {
      // pasted full code
      const arr = clean.slice(0, 5).split('');
      setDigits([0, 1, 2, 3, 4].map((k) => arr[k] ?? ''));
      refs.current[Math.min(arr.length, 4)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    setError('');
    if (clean && i < 4) refs.current[i + 1]?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 5) return setError('أدخل الأرقام الخمسة كاملة');
    if (code !== draft.otp) return setError('الرمز غير صحيح، حاول مرة أخرى.');
    nav('/about');
  };

  const resend = () => {
    const otp = String(Math.floor(10000 + Math.random() * 90000));
    updateDraft({ otp });
    setDigits(['', '', '', '', '']);
    refs.current[0]?.focus();
    showToast(`وضع تجريبي — الرمز الجديد: ${otp}`);
  };

  return (
    <main className="screen">
      <StepHeader step={2} />
      <h1 className="title">تأكيد البريد الإلكتروني</h1>
      <p className="subtitle">
        أرسلنا رمزاً من 5 أرقام إلى <span className="ltr">{draft.email ?? ''}</span>
      </p>
      <form id="otp" onSubmit={submit} className="form">
        <div className="otp">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              className={`otp__box ${d ? 'is-filled' : ''}`}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`الرقم ${i + 1}`}
              value={d}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !d && i > 0) refs.current[i - 1]?.focus();
              }}
            />
          ))}
        </div>
        {error && <p className="field__error">{error}</p>}
        <p className="muted small">
          لم يصلك الرمز؟{' '}
          <button type="button" className="link" onClick={resend}>إعادة الإرسال</button>
        </p>
      </form>
      <div className="screen__footer">
        <button className="btn btn--primary" form="otp">متابعة</button>
      </div>
    </main>
  );
}

/* ---------- Step 3: About you ---------- */
export function About() {
  const nav = useNavigate();
  const { draft, updateDraft } = useStore();
  const [form, setForm] = useState({
    fullName: draft.fullName ?? '',
    dateOfBirth: draft.dateOfBirth ?? '',
    country: draft.country ?? '',
    address: draft.address ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const maxDob = new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().slice(0, 10);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (form.fullName.trim().split(/\s+/).length < 2) next.fullName = 'أدخل اسمك الأول واسم العائلة';
    if (!form.dateOfBirth) next.dateOfBirth = 'اختر تاريخ ميلادك';
    else if (form.dateOfBirth > maxDob) next.dateOfBirth = 'يجب أن يكون عمرك 18 سنة على الأقل';
    if (!form.country) next.country = 'اختر دولتك';
    if (form.address.trim().length < 5) next.address = 'أدخل عنوانك';
    setErrors(next);
    if (Object.keys(next).length) return;
    updateDraft({ ...form, fullName: form.fullName.trim() });
    nav('/card-design');
  };

  return (
    <main className="screen">
      <StepHeader step={3} />
      <h1 className="title">أخبرنا عنك</h1>
      <p className="subtitle">نستخدم هذه المعلومات لإنشاء حسابك والحفاظ على أمانه.</p>
      <form id="about" className="form" onSubmit={submit} noValidate>
        <Field error={errors.fullName}>
          <input className="input" placeholder="الاسم الكامل" autoComplete="name" value={form.fullName} onChange={set('fullName')} />
        </Field>
        <Field label="تاريخ الميلاد" error={errors.dateOfBirth}>
          <input className={`input ${form.dateOfBirth ? '' : 'input--empty'}`} type="date" aria-label="تاريخ الميلاد" max={maxDob} value={form.dateOfBirth} onChange={set('dateOfBirth')} />
        </Field>
        <Field error={errors.country}>
          <select className={`input ${form.country ? '' : 'input--empty'}`} aria-label="الدولة/المنطقة" value={form.country} onChange={set('country')}>
            <option value="" disabled>الدولة/المنطقة</option>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field error={errors.address}>
          <input className="input" placeholder="العنوان" autoComplete="street-address" value={form.address} onChange={set('address')} />
        </Field>
      </form>
      <div className="screen__footer">
        <button className="btn btn--primary" form="about">متابعة</button>
      </div>
    </main>
  );
}

/* ---------- Step 4: Card design ---------- */
const ORDER: CardDesign[] = ['black', 'lite', 'gold'];

export function CardDesignStep() {
  const nav = useNavigate();
  const { draft, updateDraft } = useStore();
  const [design, setDesign] = useState<CardDesign>(draft.cardDesign ?? 'black');
  const scroller = useRef<HTMLDivElement>(null);

  const scrollTo = (d: CardDesign) => {
    setDesign(d);
    const el = scroller.current?.children[ORDER.indexOf(d)] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const onScroll = () => {
    const s = scroller.current;
    if (!s) return;
    // Math.abs: in RTL scrollLeft is 0 or negative.
    const i = Math.round(Math.abs(s.scrollLeft) / (s.scrollWidth / ORDER.length));
    if (ORDER[i] && ORDER[i] !== design) setDesign(ORDER[i]);
  };

  return (
    <main className="screen">
      <StepHeader step={4} />
      <h1 className="title">اختر تصميم بطاقتك</h1>
      <p className="subtitle">اختر الشكل الذي يناسب ذوقك، ويمكنك تغييره في أي وقت.</p>
      <div className="carousel" ref={scroller} onScroll={onScroll}>
        {ORDER.map((d) => (
          <button key={d} className="carousel__item" onClick={() => scrollTo(d)} aria-label={DESIGNS[d].name}>
            <BankCardView design={d} size="lg" />
          </button>
        ))}
      </div>
      <div className="center design-info">
        <strong>{DESIGNS[design].name}</strong>
        <p className="muted">{DESIGNS[design].blurb}</p>
      </div>
      <div className="swatches" role="radiogroup" aria-label="لون البطاقة">
        {ORDER.map((d) => (
          <button key={d} role="radio" aria-checked={design === d} aria-label={DESIGNS[d].name} className={`swatch swatch--${d} ${design === d ? 'is-active' : ''}`} onClick={() => scrollTo(d)} />
        ))}
      </div>
      <div className="screen__footer">
        <button
          className="btn btn--primary"
          onClick={() => {
            updateDraft({ cardDesign: design });
            nav('/categories');
          }}
        >
          متابعة
        </button>
      </div>
    </main>
  );
}

/* ---------- Step 5: Categories ---------- */
export function Categories() {
  const nav = useNavigate();
  const { draft, updateDraft } = useStore();
  const [selected, setSelected] = useState<string[]>(draft.categories ?? ['التسوق', 'الترفيه']);
  const toggle = (c: string) => setSelected((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  return (
    <main className="screen">
      <StepHeader step={5} />
      <h1 className="title">اختر فئات الإنفاق</h1>
      <p className="subtitle">سنخصص لك التحليلات حسب ما يهمك.</p>
      <div className="tag-cloud">
        {SPENDING_CATEGORIES.map((c) => (
          <button key={c} aria-pressed={selected.includes(c)} className={`chip ${selected.includes(c) ? 'chip--active' : ''}`} onClick={() => toggle(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="screen__footer">
        {selected.length === 0 && <p className="center muted small">اختر فئة واحدة على الأقل</p>}
        <button
          className="btn btn--primary"
          disabled={selected.length === 0}
          onClick={() => {
            updateDraft({ categories: selected });
            nav('/ready');
          }}
        >
          إنهاء الإعداد
        </button>
      </div>
    </main>
  );
}

/* ---------- Account ready ---------- */
export function Ready() {
  const nav = useNavigate();
  const { draft, completeOnboarding } = useStore();
  const design = draft.cardDesign ?? 'black';
  const done = useRef(false);

  useEffect(() => {
    if (!draft.email) {
      // Landed here without an in-progress signup (e.g. page refresh after finishing).
      if (!done.current) nav('/', { replace: true });
      return;
    }
    const t = setTimeout(() => {
      if (done.current) return;
      done.current = true;
      completeOnboarding();
      nav('/home', { replace: true });
    }, 2200);
    return () => clearTimeout(t);
  }, [draft.email, completeOnboarding, nav]);

  return (
    <main className="screen ready">
      <div className="ready__card">
        <BankCardView design={design} size="md" shine />
        <div className="welcome__shadow" />
      </div>
      <h1 className="title center">حسابك جاهز</h1>
      <p className="subtitle center">نجهّز كل شيء لك…</p>
    </main>
  );
}
