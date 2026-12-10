<div dir="rtl">

# بنك الحمد — تطبيق مصرفي رقمي 🏦

تطبيق ويب مصرفي متكامل باللغة العربية (من اليمين لليسار)، مبني بـ **React + TypeScript** انطلاقاً من تصميم Figma.
يعمل كتطبيق جوال وكموقع ويب في الوقت نفسه، ويدعم الوضعين الفاتح والداكن.

> ⚠️ هذا مشروع تجريبي (Demo) للعرض فقط. لا يتصل بأي بنك حقيقي، وكل البيانات محفوظة محلياً في المتصفح.

### 🔗 [جرّب التطبيق مباشرة — Live Demo](https://dha80.github.io/bank-alhamad/)

</div>

| | | |
|:-:|:-:|:-:|
| ![الشاشة الرئيسية](docs/screenshots/mobile-home.png) | ![تصميم البطاقة](docs/screenshots/mobile-card-design.png) | ![البطاقات - داكن](docs/screenshots/mobile-cards-dark.png) |

![لوحة التحكم على الكمبيوتر](docs/screenshots/desktop-home.png)

![التحليلات - الوضع الداكن](docs/screenshots/desktop-analytics-dark.png)

<div dir="rtl">

## ✨ المميزات

- **تسجيل حساب من 5 خطوات:** بريد وكلمة مرور، رمز تحقق من 5 أرقام، بيانات شخصية (مع التحقق من عمر 18+)، اختيار تصميم البطاقة، واختيار فئات الإنفاق.
- **تسجيل الدخول والخروج:** كلمات المرور مشفّرة بـ SHA-256، وحماية للصفحات الخاصة.
- **الرئيسية:** الرصيد الإجمالي (مع إمكانية إخفائه)، الدخل والمصروفات، البطاقات، وآخر العمليات.
- **إجراءات سريعة:** إرسال أموال، دفع الفواتير، امسح وادفع. كل عملية تتحقق من الرصيد وقفل البطاقة والحد اليومي، وتُنشئ معاملة وإشعاراً.
- **البطاقات:** تنقّل بين البطاقات بالسحب، عرض التفاصيل ونسخ الرقم، إضافة إلى Apple Pay، تحديد حد الإنفاق، قفل مؤقت، واستبدال البطاقة.
- **المعاملات:** تصفية (الكل / دخل / مصروفات / تحويلات) وبحث.
- **التحليلات:** أسبوع / شهر / سنة مع رسم دائري لفئات الإنفاق.
- **الإشعارات:** مجمّعة حسب اليوم، مع حالة "غير مقروء" وتعليم الكل كمقروء.
- **صفحات إضافية:** الملف الشخصي، الإعدادات، مركز المساعدة، الشروط والخصوصية.
- **تصميم متجاوب:** شريط تنقل سفلي وزر عائم على الجوال، وشريط جانبي وتخطيط بعمودين على الشاشات الكبيرة (960px فأكثر).
- **الوضع الفاتح والداكن:** يتبع إعداد الجهاز أو يمكن اختياره يدوياً.
- **حفظ تلقائي:** كل البيانات تبقى بعد تحديث الصفحة (localStorage).

## 🛠️ التقنيات

| | |
|---|---|
| الواجهة | React 19 + TypeScript |
| البناء | Vite |
| التنقل | React Router (HashRouter) |
| الأيقونات | lucide-react |
| الخطوط | IBM Plex Sans Arabic |

## 🚀 التشغيل

</div>

```bash
git clone <رابط-المستودع>
cd bank-alhamad
npm install
npm run dev        # http://localhost:5174
```

<div dir="rtl">

أوامر أخرى:

</div>

```bash
npm run build      # فحص الأنواع + بناء نسخة الإنتاج في dist/
npm run preview    # تشغيل نسخة الإنتاج
node scripts/export-screens.mjs   # تصدير صور كل الشاشات (يتطلب تشغيل dev أولاً + متصفح Edge أو Chrome)
```

<div dir="rtl">

> 💡 **للتجربة:** أنشئ حساباً بأي بريد. رمز التحقق يظهر في إشعار أسفل الشاشة لأنه وضع تجريبي.

## 📁 هيكل المشروع

</div>

```
src/
  App.tsx            المسارات وحماية الصفحات
  store.tsx          حالة التطبيق والعمليات والحفظ
  store-context.ts   السياق والـ hook useStore
  data.ts            البيانات الأولية وتصاميم البطاقات وألوان الفئات
  format.ts          تنسيق المبالغ والتواريخ وتشفير كلمة المرور
  theme.ts           الوضع الفاتح/الداكن
  components/        البطاقة، شريط التنقل، الإجراءات السريعة، القائمة الجانبية...
  screens/           التسجيل، الرئيسية، البطاقات، المعاملات، التحليلات، الإشعارات، الصفحات
scripts/
  export-screens.mjs تصدير لقطات الشاشات (جوال + كمبيوتر، فاتح + داكن)
```

<div dir="rtl">

## 🔌 الربط مع خادم حقيقي

كل البيانات تمر عبر `src/store.tsx`. لتحويله لتطبيق حقيقي استبدل العمليات (`startSignup`، `signIn`، `addTransaction`، `updateCard`...) باستدعاءات API، وانقل إنشاء رمز التحقق إلى الخادم مع حذف الإشعار الذي يعرضه.

</div>

---

## English

**Bank Alhamad** is a fully working Arabic (RTL) mobile-banking web app built with React 19, TypeScript and Vite from a Figma design. It covers 5-step onboarding with email verification, a dashboard with balance and recent activity, card management (limits, lock, replace, Apple Pay toggle), send money / pay bills, activity filters and search, spending analytics, and notifications. It is responsive (phone layout plus a desktop sidebar layout) and supports light and dark themes. Everything is a client-side demo persisted in `localStorage`; no real bank is involved.

## 👤 Author

**Dhafer Ahmed Alhamad**, Web Developer & UI/UX Designer

[![GitHub](https://img.shields.io/badge/GitHub-dha80-181717?style=flat-square&logo=github)](https://github.com/dha80)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Dhafer_Alhamad-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/%D8%B8%D8%A7%D9%81%D8%B1-%D8%A3%D8%AD%D9%85%D8%AF-%D8%A7%D9%84%D8%AD%D9%85%D8%AF-5b80382a6/)
