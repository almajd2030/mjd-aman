/* ===== مجد أمان — pages: my, tips, about, object, official, receipt ===== */
(function () {
  const U = window.KCUI, C = U.C;
  const { icon, esc, arNum, toast } = U;
  const S = window.Screens, mount = S.mount, T = S.targets;
  const targetById = T.targetById, scamById = T.scamById;

  /* ---------------- MY REPORTS ---------------- */
  S.my = function () {
    return `${T.topbar()}
    <div class="h1" style="font-size:22px">بلاغاتي</div>
    <p class="p">كل بلاغ بعتّه من الجهاز ده وحالته.</p>
    <div class="sp16"></div>
    <div id="myList"><div class="loading"><div class="spinner"></div></div></div>
    ${T.tabbar("my")}`;
  };

  mount.my = async function () {
    const box = U.$("#myList");
    if (!box) return;
    try {
      const list = await U.api.rpc("kc_my_reports", { p_device: U.deviceId() });
      if (!list || !list.length) {
        box.innerHTML = `<div class="empty">${icon("i-flag")}<div>مفيش بلاغات لسه</div><p class="small">لو قابلت رقم أو حساب مش مضمون، ابلغ عنه وساعد غيرك.</p><div class="sp16"></div><a class="btn primary" href="#/home" style="max-width:220px;margin:0 auto">افحص وابلّغ</a></div>`;
        return;
      }
      box.innerHTML = list.map((r) => {
        const st = r.status === "published" ? "منشور" : r.status === "rejected" ? "مرفوض" : "قيد المراجعة";
        const t = targetById(r.kind), sc = scamById(r.type);
        return `<div class="item">
          <div class="between"><div class="row">${icon(t.icon)}<b style="direction:ltr">${esc(r.display)}</b></div><span class="pill ${r.status}">${st}</span></div>
          <div class="row" style="margin-top:8px;color:var(--muted);font-size:13px">${icon(sc.icon)} ${esc(sc.label)} <span style="opacity:.4">•</span> ${esc(U.fmtDate(r.created_at))}</div>
          ${r.status !== "published" ? `<div class="sp8"></div><button class="btn sm ghost" data-del="${r.id}" style="width:100%;color:#ff8b84">${icon("i-trash")} احذف البلاغ</button>` : ""}
        </div>`;
      }).join("");
      U.$$("[data-del]", box).forEach((b) => (b.onclick = async () => {
        b.disabled = true;
        try {
          const r = await U.api.rpc("kc_delete_report", { p_device: U.deviceId(), p_id: b.dataset.del });
          if (r && r.ok) { toast("اتحذف", "ok"); mount.my(); } else toast("مش قادر أحذفه", "err");
        } catch (e) { toast("مشكلة في الاتصال", "err"); b.disabled = false; }
      }));
    } catch (e) {
      box.innerHTML = `<div class="empty">${icon("i-warn")}<div>مش قادر أجيب البلاغات</div><p class="small">اتأكد من الإنترنت وجرّب تاني.</p></div>`;
    }
  };

  /* ---------------- TIPS ---------------- */
  S.tips = function () {
    return `${T.topbar()}
    <div class="h1" style="font-size:22px">افحص قبل ما تحوّل</div>
    <p class="p">${arNum(C.tips.length)} حاجات بسيطة بتوقف أغلب عمليات النصب.</p>
    <div class="sp16"></div>
    ${C.tips.map((t, i) => `<div class="tipmini"><div class="n">${arNum(i + 1)}</div><div><b>${esc(t.t)}</b><p>${esc(t.d)}</p></div></div>`).join("")}
    <div class="sp16"></div>
    <a class="btn ghost" href="#/official">${icon("i-out")} مسارات الإبلاغ الرسمية</a>
    ${T.tabbar("tips")}`;
  };

  /* ---------------- OFFICIAL ---------------- */
  S.official = function () {
    return `${T.topbar()}
    <a class="back" href="#/home">${icon("i-back")} رجوع</a>
    <div class="h1" style="font-size:22px">بلّغ رسمي</div>
    <p class="p">البلاغ هنا بيساعد غيرك، لكن البلاغ الرسمي هو اللي بيرجّع حقك.</p>
    <div class="sp16"></div>
    ${C.official.map((o) => `<div class="card">
      <div class="between"><b style="font-size:15.5px">${esc(o.name)}</b>${o.value ? `<span class="pill published" style="direction:ltr">${esc(o.value)}</span>` : ""}</div>
      <p class="small" style="margin:6px 0 12px">${esc(o.desc)}</p>
      <a class="btn sm" href="${esc(o.href)}" target="_blank" rel="noopener">${icon("i-out")} ${esc(o.action)}</a>
    </div>`).join("")}
    <div class="disclaimer">خد معاك: رقم العملية، التاريخ، المبلغ، الاسم اللي ظهرلك، وسكرين شوت لكل حاجة.</div>
    ${T.tabbar("tips")}`;
  };

  /* ---------------- OBJECTION ---------------- */
  S.object = function () {
    const r = U.state.result || {};
    const t = targetById(r.kind || "phone");
    return `${T.topbar()}
    <a class="back" href="#/result">${icon("i-back")} رجوع</a>
    <div class="card">
      <div class="h2">اعتراض على البلاغات</div>
      <p class="p">لو الهدف ده بتاعك أو البلاغات عنه غلط، ابعتلنا وهنوقف عرض البلاغات لحد ما نراجع.</p>
      <div class="sp12"></div>
      <div class="kv"><span>الهدف</span><b style="direction:ltr">${esc(r.display || "")}</b></div>
      <div class="kv"><span>النوع</span><b>${esc(t.label)}</b></div>
    </div>
    <div class="card">
      <b style="font-size:14.5px">ليه بتعترض؟</b>
      <div class="sp8"></div>
      <textarea class="ta" id="oReason" maxlength="500" placeholder="اكتب سبب الاعتراض… (١٠ حروف على الأقل)"></textarea>
      <div class="sp8"></div>
      <b style="font-size:14.5px">وسيلة تواصل (اختياري)</b>
      <div class="sp8"></div>
      <input id="oContact" class="ta" style="min-height:52px" placeholder="رقم أو إيميل" />
      <div class="sp16"></div>
      <button class="btn primary" id="oSend">${icon("i-shield")} ابعت الاعتراض</button>
      <p class="small" style="text-align:center;margin-top:10px">الاعتراض بيدخل طابور مراجعة الأدمن، ومش بيتمسح تلقائي.</p>
    </div>
    ${T.tabbar("home")}`;
  };

  mount.object = function () {
    const b = U.$("#oSend");
    if (!b) return;
    b.onclick = async () => {
      const r = U.state.result || {};
      const reason = U.$("#oReason").value.trim();
      const contact = U.$("#oContact").value.trim();
      if (reason.length < 5) { toast("اكتب سبب الاعتراض"); return; }
      b.disabled = true; b.innerHTML = `<span class="spinner" style="width:20px;height:20px;border-width:2px"></span> بيتبعت…`;
      try {
        const res = await U.api.rpc("kc_object", { p_kind: r.kind, p_target: r.display, p_device: U.deviceId(), p_reason: reason, p_contact: contact || null });
        if (res && res.ok) {
          toast("وصل اعتراضك — البلاغات اتوقفت لحد المراجعة", "ok");
          U.state.result = null;
          setTimeout(() => U.go("home"), 900);
        } else toast("مش قادر أبعت الاعتراض", "err");
      } catch (e) { toast("مشكلة في الاتصال", "err"); }
      finally { b.disabled = false; b.innerHTML = icon("i-shield") + " ابعت الاعتراض"; }
    };
  };

  /* ---------------- ABOUT ---------------- */
  S.about = function () {
    return `${T.topbar()}
    <div class="h1" style="font-size:22px">عن ${esc(C.appName)}</div>
    <p class="p">${esc(C.appName)} (${esc(C.appNameEn)}) بيساعدك تفحص رقم أو حساب قبل ما تحوّل فلوس، وتبلّغ عن اللي جرّب عليك.</p>
    <div class="sp16"></div>
    <div class="card">
      <div class="h2">إزاي بيشتغل؟</div>
      <div class="steps">
        <div class="step"><div class="n">${arNum(1)}</div><div><b>اكتب الهدف</b><p class="small">رقم، محفظة كاش، إنستاباي، IBAN أو لينك.</p></div></div>
        <div class="step"><div class="n">${arNum(2)}</div><div><b>شوف البلاغات</b><p class="small">عدد البلاغات وأنواعها بس — مفيش أسماء ولا تفاصيل.</p></div></div>
        <div class="step"><div class="n">${arNum(3)}</div><div><b>بلّغ في ٥ ثواني</b><p class="small">اختار نوع اللي حصل وخلاص.</p></div></div>
        <div class="step"><div class="n">${arNum(4)}</div><div><b>مراجعة قبل النشر</b><p class="small">كل بلاغ بيتراجع قبل ما يظهر، والهدف بيظهر بعد ${arNum(C.publishThreshold)} بلاغات.</p></div></div>
      </div>
    </div>
    <div class="card legal">
      <h3>الشروط</h3>
      <p>• البلاغ مش إدانة. ${esc(C.appName)} بيعرض عدد بلاغات من المستخدمين وأنواعها، ومش بيقول إن حد مذنب.</p>
      <p>• النتيجة متظهرش قبل <b>${arNum(C.publishThreshold)} بلاغات مختلفة</b> على نفس الهدف. من ${arNum(C.publishThreshold)} لـ ${arNum(C.highThreshold - 1)} = تحذير أصفر، ومن ${arNum(C.highThreshold)} = خطر أحمر.</p>
      <p>• كل بلاغ بيتبعت لطابور مراجعة قبل ما يظهر، ومفيش بلاغ بيظهر على طول.</p>
      <p>• بلاغ واحد لكل مستخدم لكل هدف. مفيش اسم مُبلّغ ولا رقمه بيظهر لأي حد.</p>
      <p>• <b>حق الاعتراض:</b> أي حد يقدر يعترض على بلاغات هدف. أول ما يوصل الاعتراض، عرض البلاغات على الهدف ده <b>بيتوقف</b> لحد ما الأدمن يراجعه.</p>
      <h3>الخصوصية</h3>
      <p>• البيانات اللي بتتجمع: الهدف (رقم/حساب/لينك)، نوع البلاغ، وصف اختياري، وصورة اختيارية. مفيش اسم ولا رقم للمُبلّغ.</p>
      <p>• بنحفظ معرّف عشوائي على جهازك بس، عشان نمنع تكرار البلاغات ونعرض لك «بلاغاتي». مش مربوط باسمك.</p>
      <p>• الأرقام والأهداف بتتجمع من المستخدمين. لو الهدف بتاعك وعايزه يتشال، استخدم الاعتراض.</p>
      <h3>تنبيه</h3>
      <p>${esc(C.appName)} مش جهة حكومية ومش بيقدّم استشارة قانونية. البلاغ الرسمي عند الشرطة أو البنك المركزي هو اللي بيرجّع الحق.</p>
    </div>
    <div class="sp16"></div>
    <a class="btn ghost" href="#/official">${icon("i-out")} مسارات الإبلاغ الرسمية</a>
    <div class="sp8"></div>
    <a class="btn ghost" href="#/admin">${icon("i-lock")} دخول الإدارة</a>
    <p class="small" style="text-align:center;margin-top:18px">${esc(C.appName)} — ${esc(C.appNameEn)} · نسخة ١.٠</p>
    ${T.tabbar("about")}`;
  };

  /* ---------------- RECEIPT CHECK ---------------- */
  S.receipt = function () {
    return `${T.topbar()}
    <a class="back" href="#/home">${icon("i-back")} رجوع</a>
    <div class="h1" style="font-size:22px">فحص إيصال التحويل</div>
    <p class="p">ارفع صورة الإيصال (فودافون كاش / إنستاباي / تحويل بنكي) ونطلعلك علامات التلاعب اللي في الصورة نفسها.</p>
    <div class="sp16"></div>
    <div class="card">
      <label class="filepick" id="rcPick">${icon("i-image")} <span>اختار صورة الإيصال من معرض الصور</span><input type="file" id="rcFile" accept="image/*" hidden></label>
      <div id="rcOut"></div>
    </div>
    <div class="card">
      <div class="h2">٥ حاجات اتأكد منهم بنفسك</div>
      <div class="steps">
        <div class="step"><div class="n">${arNum(1)}</div><div><b>الإشعار في تطبيقك</b><p class="small">التحويل الحقيقي لازم يبان في إشعار التطبيق أو رسالة البنك — مش صورة بس.</p></div></div>
        <div class="step"><div class="n">${arNum(2)}</div><div><b>رقم العملية</b><p class="small">كل عملية ليها رقم طويل. لو الرقم قصير أو مش موجود، ده علامة.</p></div></div>
        <div class="step"><div class="n">${arNum(3)}</div><div><b>الاسم والمبلغ</b><p class="small">اتأكد إن الاسم والمبلغ والتاريخ مطابقين للكلام اللي اتفقتم عليه.</p></div></div>
        <div class="step"><div class="n">${arNum(4)}</div><div><b>الخط والترتيب</b><p class="small">الخطوط اللي مش مظبوطة أو الأرقام المتراكبة علامة على تعديل.</p></div></div>
        <div class="step"><div class="n">${arNum(5)}</div><div><b>اتصل بنا مباشرة</b><p class="small">كلّم الرقم من مصدر تاني، مش من نفس المحادثة.</p></div></div>
      </div>
    </div>
    ${T.tabbar("receipt")}`;
  };

  mount.receipt = function () {
    const f = U.$("#rcFile"), out = U.$("#rcOut");
    if (!f) return;
    f.onchange = async () => {
      const file = f.files && f.files[0];
      if (!file) return;
      out.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
      try {
        const findings = await analyze(file);
        const bad = findings.filter((x) => x.level === "bad").length;
        const head = bad
          ? `<div class="notenough" style="background:rgba(255,59,48,.08);border-color:rgba(255,59,48,.3);margin-top:16px"><div class="big" style="color:#ff8b84">فيه ${arNum(bad)} علامة تستاهل تشك</div><p class="p" style="margin-top:6px">متكملش التحويل غير لما تتأكد من الإشعار الرسمي في تطبيقك.</p></div>`
          : `<div class="notenough" style="margin-top:16px"><div class="big">مفيش علامات واضحة في الصورة</div><p class="p" style="margin-top:6px">ده مش ضمان — الصور بتتعدل بسهولة. اتأكد من الإشعار الرسمي في تطبيقك.</p></div>`;
        out.innerHTML = head + `<div class="sp12"></div>` + findings.map((x) => {
          const cls = x.level === "bad" ? "pill rejected" : x.level === "ok" ? "pill published" : "pill pending";
          const lbl = x.level === "bad" ? "علامة" : x.level === "ok" ? "مطمن" : "معلومة";
          return `<div class="item"><div class="between"><b style="font-size:14px">${esc(x.title)}</b><span class="${cls}">${lbl}</span></div><p class="small" style="margin:6px 0 0">${esc(x.detail)}</p></div>`;
        }).join("");
      } catch (e) {
        out.innerHTML = `<div class="disclaimer" style="margin-top:14px">مش قادر أقرا الصورة دي — جرّب صورة تانية.</div>`;
      }
    };
  };

  async function analyze(file) {
    const buf = await file.arrayBuffer();
    const u8 = new Uint8Array(buf);
    const isJpeg = u8[0] === 0xFF && u8[1] === 0xD8;
    const isPng = u8[0] === 0x89 && u8[1] === 0x50;
    const out = [];
    const exif = isJpeg ? readExif(buf) : {};
    const software = (exif.Software || "").trim();

    out.push({ level: "info", title: "نوع الصورة", detail: isPng ? "الصورة PNG — غالبًا سكرين شوت من الشاشة. ده طبيعي، بس سهل جدًا يتعدل." : isJpeg ? "الصورة JPEG — صورة عادية." : "نوع الصورة غير معروف." });

    if (/photoshop|lightroom|snapseed|picsart|pixlr|canva|paint|gimp|affinity|editor|retouch/i.test(software)) {
      out.push({ level: "bad", title: "الصورة عدّت على برنامج تعديل", detail: "بيانات الصورة بتقول إنها اتفتحت في: " + software + ". إيصال التحويل الحقيقي مش بيعدي على برنامج تعديل صور." });
    } else if (software) {
      out.push({ level: "info", title: "برنامج مسجّل في بيانات الصورة", detail: "البرنامج: " + software + ". لو مش عارف البرنامج ده، اسأل اللي بعتلك الإيصال." });
    }

    if (exif.Make || exif.Model) {
      out.push({ level: "ok", title: "بيانات كاميرا موجودة", detail: "الصورة متصوّرة بكاميرا " + [exif.Make, exif.Model].filter(Boolean).join(" ") + ". ده مش دليل على صحة الإيصال، بس معناه إن الصورة مش مجرد سكرين شوت." });
    } else if (isJpeg) {
      out.push({ level: "info", title: "مفيش بيانات كاميرا", detail: "الصورة مقطوعة من الشاشة أو اتبعتت على واتساب (اللي بيمسح البيانات). ده طبيعي، بس معناه إن مفيش حاجة تأكد إنها متعدلتش." });
    }

    if (exif.DateTime) {
      const d = new Date(exif.DateTime.replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3"));
      if (!isNaN(d)) {
        const ageH = (Date.now() - d.getTime()) / 36e5;
        out.push({ level: "info", title: "تاريخ في بيانات الصورة", detail: "الصورة مسجّلة بتاريخ " + U.fmtDate(d) + (ageH < -2 ? " — تاريخ في المستقبل، ده مش طبيعي." : ageH > 24 * 30 ? " — قديمة، اتأكد إنها للإيصال المطلوب." : ".") });
        if (ageH < -2) out[out.length - 1].level = "bad";
      }
    }

    if (exif.Artist || exif.ImageDescription) {
      out.push({ level: "info", title: "نص مكتوب جوه بيانات الصورة", detail: "فيه بيانات إضافية في الصورة: " + [exif.Artist, exif.ImageDescription].filter(Boolean).join(" — ").slice(0, 80) });
    }

    const kb = Math.round(file.size / 1024);
    out.push({ level: "info", title: "حجم الصورة", detail: kb + " كيلوبايت. الصور اللي بتتصور بالكاميرا عادة أكبر من كده بكتير." });

    return out;
  }

  function readExif(buf) {
    try {
      const dv = new DataView(buf);
      let off = 2;
      while (off + 4 < dv.byteLength) {
        if (dv.getUint8(off) !== 0xFF) break;
        const marker = dv.getUint8(off + 1);
        const size = dv.getUint16(off + 2);
        if (marker === 0xE1) {
          const start = off + 4;
          const tag = String.fromCharCode(dv.getUint8(start), dv.getUint8(start + 1), dv.getUint8(start + 2), dv.getUint8(start + 3));
          if (tag === "Exif") return parseTiff(dv, start + 6);
        }
        off += 2 + size;
      }
    } catch (e) {}
    return {};
  }

  function parseTiff(dv, base) {
    const little = dv.getUint16(base) === 0x4949;
    const g16 = (o) => dv.getUint16(o, little), g32 = (o) => dv.getUint32(o, little);
    const names = { 0x010F: "Make", 0x0110: "Model", 0x0131: "Software", 0x0132: "DateTime", 0x013B: "Artist", 0x010E: "ImageDescription" };
    const res = {};
    const ifd0 = base + g32(base + 4);
    const n = g16(ifd0);
    for (let i = 0; i < n; i++) {
      const e = ifd0 + 2 + i * 12;
      const tag = g16(e), type = g16(e + 2), count = g32(e + 4);
      if (!names[tag]) continue;
      const valOff = count > 4 ? base + g32(e + 8) : e + 8;
      let s = "";
      for (let k = 0; k < count - 1 && valOff + k < dv.byteLength; k++) {
        const c = dv.getUint8(valOff + k);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      res[names[tag]] = s.trim();
    }
    return res;
  }
})();
