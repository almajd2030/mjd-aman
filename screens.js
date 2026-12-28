/* ===== مجد أمان — screens: home, result, report ===== */
(function () {
  const U = window.KCUI, C = U.C;
  const { icon, esc, arNum, toast } = U;
  const S = (window.Screens = window.Screens || {});
  const mount = (window.Screens.mount = window.Screens.mount || {});

  const targetById = (id) => C.targets.find((t) => t.id === id) || C.targets[0];
  const scamById = (id) => C.scams.find((t) => t.id === id) || { label: "بلاغ", icon: "i-flag" };

  function topbar() {
    return `<div class="topbar">
      <div class="brand">
        <div class="mark"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 12 15v16c0 12 8.5 22 20 27 11.5-5 20-15 20-27V15L32 6Z" fill="#140a03"/><path d="M23 32.5 29.5 39 42 26" fill="none" stroke="#ffb98c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div><div class="brand-name">${esc(C.appName)}</div><div class="brand-sub">${esc(C.tagline)}</div></div>
      </div>
      <button class="icon-btn" data-go="receipt" title="فحص إيصال">${icon("i-image")}</button>
      <button class="icon-btn" data-go="my" title="بلاغاتي">${icon("i-list")}</button>
    </div>`;
  }

  function tabbar(active) {
    const items = [
      { id: "home", label: "الرئيسية", icon: "i-home" },
      { id: "tips", label: "افحص قبل", icon: "i-book" },
      { id: "receipt", label: "إيصال", icon: "i-image" },
      { id: "my", label: "بلاغاتي", icon: "i-list" },
      { id: "about", label: "عن التطبيق", icon: "i-info" }
    ];
    return `<div class="tabbar"><div class="tabbar-in">${items.map((i) => `<a class="tab ${active === i.id ? "on" : ""}" href="#/${i.id}">${icon(i.icon)}<span>${i.label}</span></a>`).join("")}</div></div>`;
  }

  function riskBadge(r) {
    if (r.on_hold) return `<span class="badge hold">${icon("i-clock")} تحت المراجعة</span>`;
    if (!r.enough) return `<span class="badge none">${icon("i-check")} مفيش بلاغات كافية</span>`;
    if (r.risk === "high") return `<span class="badge high">${icon("i-warn")} خطر عالي</span>`;
    return `<span class="badge med">${icon("i-warn")} تحذير</span>`;
  }

  /* ---------------- HOME ---------------- */
  S.home = function () {
    const st = U.state;
    const kinds = C.targets.map((t) => `<button class="chip ${st.kind === t.id ? "on" : ""}" data-kind="${t.id}">${icon(t.icon)}${t.label}</button>`).join("");
    return `
    ${topbar()}
    <section class="hero">
      <span class="hero-badge">${icon("i-shield")} بلاغات من مستخدمين — مش إدانة</span>
      <h1 class="h1">قبل ما تحوّل فلوس…<br>افحص اللي هتحوّل له</h1>
      <p class="p">اكتب رقم موبايل، محفظة كاش، عنوان إنستاباي، IBAN أو لينك — وشوف لو ناس بلّغت عنه.</p>

      <div class="searchcard">
        <div class="inputwrap">
          ${icon("i-search")}
          <textarea id="q" rows="1" placeholder="اكتب الرقم… أو الصق الرسالة كلها">${esc(st.query || "")}</textarea>
        </div>
        <div class="kindhint" id="kindhint">${st.kind ? icon(targetById(st.kind).icon) + " النوع: " + targetById(st.kind).label : "النوع بيتحدد لوحده — تقدر تغيّره"}</div>
        <div class="sp12"></div>
        <div class="chips" id="kinds">${kinds}</div>
        <div class="sp12"></div>
        <button class="btn primary" id="goCheck">${icon("i-search")} افحص</button>
        <div id="found"></div>
      </div>

      <div class="row" style="gap:10px;margin-top:14px">
        <a class="btn danger" href="#/emergency" style="flex:1;min-height:52px">${icon("i-warn")} اتنصب عليّ</a>
        <a class="btn" href="#/top" style="flex:1;min-height:52px">${icon("i-list")} الأكتر بلاغًا</a>
      </div>

      <div class="quick">
        <div class="qcard"><div class="ico">${icon("i-eye")}</div><b>بلاغات بس</b><span>عدد وأنواع — مفيش أسماء</span></div>
        <div class="qcard"><div class="ico">${icon("i-shield")}</div><b>٣ بلاغات</b><span>أقل من كده مفيش نتيجة</span></div>
        <div class="qcard"><div class="ico">${icon("i-clock")}</div><b>٥ ثواني</b><span>وتبلّغ عن أي هدف</span></div>
      </div>

      <div class="section-t"><h2>افحص قبل ما تحوّل</h2><a href="#/tips">كل النصايح</a></div>
      ${C.tips.slice(0, 3).map((t, i) => `<div class="tipmini"><div class="n">${arNum(i + 1)}</div><div><b>${esc(t.t)}</b><p>${esc(t.d)}</p></div></div>`).join("")}

      <div class="section-t"><h2>أنواع النصب في مصر</h2><a href="#/scams">كل الأنواع</a></div>
      <div class="chips">${window.KCDATA.scamTypes.map((x) => `<a class="chip" href="#/scam?id=${x.id}">${icon(x.icon)}${esc(x.label)}</a>`).join("")}</div>

      <div class="section-t"><h2>آخر البلاغات</h2><a href="#/top">الأكتر بلاغًا</a></div>
      <div id="recentBox"></div>

      <div class="section-t"><h2>عندك إيصال تحويل؟</h2></div>
      <div class="card" style="display:flex;gap:14px;align-items:center" data-go="receipt">
        <div class="ico" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(255,106,31,.12);color:var(--brand2);flex:0 0 auto">${icon("i-image")}</div>
        <div class="grow"><b style="font-size:15px">افحص الإيصال قبل ما تصدّقه</b><p class="small" style="margin:2px 0 0">نطلعلك علامات التلاعب في صورة الإيصال.</p></div>
        ${icon("i-back", "i")}
      </div>
    </section>
    ${tabbar("home")}`;
  };

  mount.home = function () {
    const q = U.$("#q");
    const found = U.$("#found");
    const hint = U.$("#kindhint");
    if (!q) return;

    const refresh = () => {
      U.state.query = q.value;
      q.style.height = "auto";
      q.style.height = Math.min(180, q.scrollHeight) + "px";
      const v = q.value.trim();
      const auto = U.detectKind(v);
      if (auto && !U.state.kind) U.state.kind = auto;
      if (auto && U.state.kindLocked !== true) U.state.kind = auto;
      const t = targetById(U.state.kind || "phone");
      hint.innerHTML = U.state.kind ? icon(t.icon) + " النوع: " + t.label : "النوع بيتحدد لوحده — تقدر تغيّره";
      U.$$("#kinds .chip").forEach((c) => c.classList.toggle("on", c.dataset.kind === U.state.kind));

      const cands = v.length > 18 ? U.extract(v) : [];
      if (cands.length > 1 || (cands.length === 1 && U.norm(cands[0].kind, cands[0].value) !== U.norm(U.state.kind || "phone", v))) {
        found.innerHTML = `<div class="found"><div class="found-t">لقينا في الكلام ده ${arNum(cands.length)} حاجة تتحاك — دوس على اللي عايز تفحصه:</div>
          <div class="found-list">${cands.map((c, i) => `<button class="found-item" data-cand="${i}">${icon(targetById(c.kind).icon)}${esc(c.value)}<small>${esc(targetById(c.kind).label)}</small></button>`).join("")}</div></div>`;
        U.$$("#found [data-cand]").forEach((b) => (b.onclick = () => {
          const c = cands[+b.dataset.cand];
          U.state.kind = c.kind; U.state.kindLocked = true; q.value = c.value;
          found.innerHTML = ""; refresh();
          doCheck();
        }));
      } else found.innerHTML = "";
    };

    q.oninput = refresh;
    q.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doCheck(); } };
    U.$$("#kinds .chip").forEach((c) => (c.onclick = () => {
      U.state.kind = c.dataset.kind; U.state.kindLocked = true; refresh();
    }));
    U.$("#goCheck").onclick = doCheck;
    refresh();
    if (window.KCW) {
      const rb = U.$("#recentBox");
      if (rb) window.KCW.renderRecent(rb);
      window.KCW.refreshWatch().then((n) => { if (n > 0) toast("فيه بلاغات جديدة على أهداف بتراقبها", "ok"); });
    }

    async function doCheck() {
      const v = q.value.trim();
      if (!v) { toast("اكتب الرقم أو اللينك الأول"); q.focus(); return; }
      const kind = U.state.kind || U.detectKind(v);
      if (!kind) { toast("اختار نوع الهدف من الشريط"); return; }
      U.state.kind = kind;
      const btn = U.$("#goCheck");
      btn.disabled = true; btn.innerHTML = `<span class="spinner" style="width:20px;height:20px;border-width:2px"></span> بيفحص…`;
      try {
        const r = await U.api.rpc("kc_check", { p_kind: kind, p_target: v });
        if (!r || r.ok === false) {
          toast(r && r.code === "too_short" ? "الرقم أو اللينك قصير أوي" : "مش قادر أفحص ده");
          return;
        }
        U.state.result = r;
        U.go("result");
      } catch (e) {
        toast("مشكلة في الاتصال — جرّب تاني");
      } finally {
        btn.disabled = false; btn.innerHTML = icon("i-search") + " افحص";
      }
    }
  };

  /* ---------------- RESULT ---------------- */
  S.result = function () {
    const r = U.state.result;
    if (!r) return `<div class="empty">${icon("i-info")}<div>مفيش نتيجة — ابدأ بفحص جديد</div><div class="sp16"></div><a class="btn primary" href="#/home" style="max-width:240px;margin:0 auto">افحص حاجة</a></div>`;
    const t = targetById(r.kind);
    const types = (r.types || []).map((x) => {
      const sc = scamById(x.type);
      const pct = Math.max(6, Math.round((x.count / Math.max(1, r.count)) * 100));
      return `<div class="typerow">
        <div class="ic">${icon(sc.icon)}</div>
        <div class="grow"><div class="between"><span class="nm">${esc(sc.label)}</span><span class="cnt">${arNum(x.count)} بلاغ</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div></div>
      </div>`;
    }).join("");

    return `
    <a class="back" href="#/home">${icon("i-back")} رجوع للفحص</a>
    <div class="card">
      <div class="res-head">
        <div class="res-kind">${icon(t.icon)} ${esc(t.label)}</div>
        <div class="res-target">${esc(r.display)}</div>
        ${riskBadge(r)}
      </div>
      ${r.on_hold ? `<div class="disclaimer" style="margin-top:16px">الحساب ده تحت مراجعة بسبب اعتراض من صاحبه. البلاغات متوقفة لحد ما فريقنا يراجع الاعتراض.</div>` : ""}
      ${r.enough ? `
        <div class="countbox">
          <div class="num">${arNum(r.count)}</div>
          <div class="lbl">بلاغ من مستخدمين مختلفين</div>
        </div>
        <div class="typebar">${types}</div>
        <div class="dates">
          <div class="datecell"><b>${esc(U.fmtDate(r.first))}</b><span>أول بلاغ</span></div>
          <div class="datecell"><b>${esc(U.fmtDate(r.last))}</b><span>آخر بلاغ</span></div>
        </div>
        <div class="disclaimer">${icon("i-info")} الرقم ده عدد بلاغات من مستخدمين، مش حكم ولا إدانة. إحنا بنعرض النتيجة بعد ${arNum(C.publishThreshold)} بلاغات على الأقل، و${arNum(C.highThreshold)} بلاغات أو أكتر معناها خطر عالي.</div>
      ` : r.on_hold ? "" : `
        <div class="notenough" style="margin-top:16px">
          <div class="big">مفيش بلاغات كافية على ${esc(t.label)} ده</div>
          <p class="p" style="margin-top:8px">إحنا بنعرض النتيجة بعد ${arNum(C.publishThreshold)} بلاغات على الأقل. ممكن يكون فيه بلاغات لسه تحت المراجعة، أو محدش بلّغ لسه.</p>
        </div>`}
    </div>

    <div class="actions">
      <button class="btn primary" data-report="1">${icon("i-flag")} بلّغ عن الهدف ده</button>
      <button class="btn ghost" data-go="official">${icon("i-out")} بلّغ رسمي (108 / البنك المركزي / EG-CERT)</button>
      <button class="btn ghost" data-share="1">${icon("i-out")} شارك التحذير على واتساب</button>
      <button class="btn ghost" data-watch="1">${icon("i-eye")} راقب الهدف ده</button>
      ${r.enough ? `<button class="btn ghost" data-object="1">${icon("i-info")} اعتراض على البلاغات</button>` : ""}
    </div>
    ${tabbar("home")}`;
  };

  mount.result = function () {
    const r = U.state.result;
    const b = U.$("[data-report]");
    if (b) b.onclick = () => { U.state.report = { kind: r.kind, target: r.display, details: "", file: null }; U.go("report"); };
    const o = U.$("[data-object]");
    if (o) o.onclick = () => U.go("object");
    const sh = U.$("[data-share]");
    if (sh) sh.onclick = () => window.KCW.shareResult(r);
    const wb = U.$("[data-watch]");
    if (wb) wb.onclick = () => {
      const ok = window.KCW.watch.add({ norm: U.norm(r.kind, r.display), kind: r.kind, target: r.display, count: r.count || 0 });
      toast(ok ? "الهدف بقى في المراقبة" : "الهدف موجود في المراقبة بالفعل", ok ? "ok" : "");
    };
  };

  /* ---------------- REPORT ---------------- */
  S.report = function () {
    const rp = U.state.report || {};
    const t = targetById(rp.kind);
    return `
    <a class="back" href="#/result">${icon("i-back")} رجوع</a>
    <div class="card">
      <div class="res-head">
        <div class="res-kind">${icon(t.icon)} ${esc(t.label)}</div>
        <div class="res-target">${esc(rp.target || "")}</div>
      </div>
      <p class="p" style="text-align:center;margin-top:10px">اختار نوع اللي حصل — البلاغ بيتبعت في ثانية.</p>
    </div>

    <div class="card">
      <div class="scamgrid" id="scamgrid">
        ${C.scams.map((s) => `<button class="scamcell" data-scam="${s.id}">${icon(s.icon)}<span>${esc(s.label)}</span></button>`).join("")}
      </div>
    </div>

    <div class="card">
      <div class="between" data-toggle-details style="cursor:pointer">
        <b style="font-size:14.5px">تفاصيل إضافية (اختياري)</b>
        ${icon("i-back")}
      </div>
      <div id="details" style="display:none;margin-top:12px">
        <textarea class="ta" id="rDetails" maxlength="200" placeholder="اكتب في سطرين إيه اللي حصل…">${esc(rp.details || "")}</textarea>
        <div class="counter"><span id="dc">0</span>/200</div>
        <div class="sp8"></div>
        <label class="filepick" id="filepick">${icon("i-image")} <span>ضيف صورة (اختياري)</span><input type="file" id="rFile" accept="image/*" hidden></label>
      </div>
    </div>

    <p class="small" style="text-align:center;margin-top:14px">البلاغ مجهول — مش بنعرض اسمك ولا رقمك. وكل بلاغ بيتوقف لحد ما فريقنا يراجعه.</p>
    ${tabbar("home")}`;
  };

  mount.report = function () {
    const rp = U.state.report || (U.state.report = {});
    const dt = U.$("#details");
    U.$("[data-toggle-details]").onclick = () => { dt.style.display = dt.style.display === "none" ? "block" : "none"; };
    const ta = U.$("#rDetails"), dc = U.$("#dc");
    if (ta) {
      ta.oninput = () => { dc.textContent = ta.value.length; rp.details = ta.value; };
      dc.textContent = (ta.value || "").length;
    }
    const f = U.$("#rFile");
    if (f) f.onchange = () => {
      const file = f.files && f.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { toast("الصورة كبيرة — خليها أقل من ٢ ميجا"); f.value = ""; return; }
      rp.file = file;
      const lab = U.$("#filepick");
      lab.classList.add("has");
      lab.querySelector("span").textContent = "الصورة اتضافت: " + file.name.slice(0, 24);
    };

    U.$$("#scamgrid [data-scam]").forEach((b) => (b.onclick = () => submit(b.dataset.scam)));
  };

  async function submit(scamType) {
    const rp = U.state.report;
    const grid = U.$("#scamgrid");
    grid.style.opacity = ".5";
    U.$$("#scamgrid [data-scam]").forEach((b) => (b.disabled = true));
    try {
      let evidence = null;
      if (rp.file) {
        try { evidence = await U.api.upload("r/" + U.deviceId() + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + (rp.file.name.split(".").pop() || "jpg"), rp.file); }
        catch (e) { evidence = null; }
      }
      const res = await U.api.rpc("kc_submit", {
        p_kind: rp.kind, p_target: rp.target, p_device: U.deviceId(),
        p_type: scamType, p_details: rp.details || null, p_evidence: evidence
      });
      if (res && res.ok) {
        U.state.result = null;
        U.go("thanks");
      } else if (res && res.code === "duplicate") {
        toast("إنت بلّغت عن الهدف ده قبل كده", "err");
      } else if (res && res.code === "rate") {
        toast("بلاغات كتير في وقت قصير — جرّب بعد شوية", "err");
      } else {
        toast("مش قادر أسجل البلاغ — جرّب تاني", "err");
      }
    } catch (e) {
      toast("مشكلة في الاتصال — جرّب تاني", "err");
    } finally {
      grid.style.opacity = "1";
      U.$$("#scamgrid [data-scam]").forEach((b) => (b.disabled = false));
    }
  }

  /* ---------------- THANKS ---------------- */
  S.thanks = function () {
    return `
    <div class="card" style="text-align:center;margin-top:40px">
      <div style="width:76px;height:76px;border-radius:26px;display:grid;place-items:center;margin:6px auto 14px;background:rgba(40,199,111,.12);color:#7ee2a8">${icon("i-check")}</div>
      <div class="h2">وصل بلاغك</div>
      <p class="p">بلاغك دخل طابور المراجعة. لو اتأكد، هيظهر في النتيجة بعد ما يكمل ${arNum(C.publishThreshold)} بلاغات.</p>
      <div class="sp16"></div>
      <a class="btn" href="#/my">${icon("i-list")} شوف بلاغاتي</a>
      <div class="sp8"></div>
      <a class="btn primary" href="#/home">${icon("i-search")} افحص حاجة تانية</a>
    </div>
    ${tabbar("home")}`;
  };

  S.targets = { targetById, scamById, topbar, tabbar, riskBadge };
})();
