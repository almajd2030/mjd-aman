/* ===== مجد أمان — config ===== */
/* كل اسم التطبيق من هنا بس */
window.KC = {
  appName: "مجد أمان",
  appNameEn: "MJD Aman",
  tagline: "افحص قبل ما تحوّل",
  supabaseUrl: "https://lqsfohecdodmfmahfbjj.supabase.co",
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxxc2ZvaGVjZG9kbWZtYWhmYmpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NTIwNjMsImV4cCI6MjExMzAyODA2M30.HNi14l6S4HVSqSxGytgv033rn1I0zklVvT4LG1pOkVU",
  bucket: "kc-evidence",

  /* عتبات النشر المعلنة */
  publishThreshold: 3,
  highThreshold: 5,

  /* أنواع الهدف */
  targets: [
    { id: "phone",    label: "رقم موبايل",   icon: "i-phone",    hint: "01xxxxxxxxx" },
    { id: "wallet",   label: "محفظة كاش",    icon: "i-wallet",   hint: "فودافون / إتصالات / أورنج / وي كاش" },
    { id: "instapay", label: "إنستاباي",     icon: "i-instapay", hint: "01xxxxxxxxx أو name@instapay" },
    { id: "iban",     label: "IBAN بنكي",    icon: "i-bank",     hint: "EG00 0000 0000 0000 0000 0000 000" },
    { id: "link",     label: "لينك",         icon: "i-link",     hint: "رابط موقع أو صفحة دفع" },
    { id: "social",   label: "صفحة سوشيال",  icon: "i-social",   hint: "فيسبوك / إنستجرام / تيك توك" }
  ],

  /* أنواع البلاغ */
  scams: [
    { id: "money",       label: "تحويل أموال",     icon: "i-cash" },
    { id: "prize",       label: "جوايز وهمية",     icon: "i-gift" },
    { id: "job",         label: "شغل وهمي",        icon: "i-briefcase" },
    { id: "sale",        label: "بيع سلعة",        icon: "i-box" },
    { id: "invest",      label: "استثمار",         icon: "i-chart" },
    { id: "impersonate", label: "انتحال شخصية",    icon: "i-mask" },
    { id: "other",       label: "تاني",            icon: "i-dots" }
  ],

  /* مسارات الإبلاغ الرسمية */
  official: [
    {
      name: "مباحث الإنترنت — الداخلية",
      desc: "للنصب الإلكتروني والابتزاز. اتصل من أي خط أرضي أو موبايل.",
      value: "108",
      href: "tel:108",
      action: "اتصل بـ 108"
    },
    {
      name: "البنك المركزي المصري — شكاوى",
      desc: "لو العملية على حساب بنكي أو محفظة مسجلة، قدّم شكوى رسمية.",
      href: "https://www.cbe.org.eg/ar/consumer-protection/submit-a-complaint",
      action: "قدّم شكوى"
    },
    {
      name: "EG-CERT — فريق الاستجابة للطوارئ",
      desc: "للإبلاغ عن لينك أو صفحة أو حساب بيسرق بيانات.",
      href: "https://egcert.eg/report-an-incident/",
      action: "بلّغ EG-CERT"
    }
  ],

  /* نصائح الصفحة الوقائية */
  tips: [
    { t: "مفيش تحويل على أرقام شخصية", d: "أي شركة أو جهة رسمية مبتطلبش تحويل فلوس على رقم موبايل شخصي أو محفظة." },
    { t: "اتأكد من اسم صاحب المحفظة", d: "قبل ما تبعت، شوف الاسم اللي بيظهرلك في المحفظة. لو مش مطابق للجهة اللي بتتعامل معاها، قف." },
    { t: "الجوايز مجتش من غير مشاركة", d: "لو كسبت جوايز وإنت مشتركتش في حاجة، يبقى مفيش جايزة. الطلب الوحيد اللي جاي هو فلوس منك." },
    { t: "الشغل الحقيقي مش بيطلب رسوم", d: "أي شغل بيطلب منك تدفع تأمين أو رسوم تدريب أو شنطة شغل قبل ما تبدأ = شغل وهمي." },
    { t: "متسيبش التطبيق البنكي", d: "محدش محتاج يبعتلك لينك تحديث للبنك، ولا يطلب منك رمز OTP. البنك مش بيطلب الأرقام دي." },
    { t: "خد سكرين شوت للعملية", d: "صوّر الإيصال ورقم العملية والاسم. دي اللي هتحتاجها في البلاغ الرسمي." },
    { t: "السرعة هي سلاحهم", d: "أي حد بيستعجلك ويقول «العرض بيخلص» عايزك تتحرك قبل ما تفكر. خد وقتك." },
    { t: "بلّغ مش بس عندنا", d: "بلّغ رسمي (108 / البنك المركزي / EG-CERT) وبلّغ هنا كمان — بلاغك بيحمي غيرك." }
  ]
};
