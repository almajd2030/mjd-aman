/* ===== مجد أمان — صفحات النسخة التانية: أنواع النصب، الطوارئ، الأكتر بلاغًا، راقب رقم ===== */
(function () {
  const U = window.KCUI, C = U.C, D = window.KCDATA;
  const { icon, esc, arNum, toast } = U;
  const S = window.Screens, mount = S.mount, T = S.targets;
  const targetById = T.targetById, scamById = T.scamById;

  const param = (k) => {
    const q = (location.hash.split("?")[1] || "");
    const m = new RegExp(k + "=([^&]+)").exec(q);
    return m ? decodeURIComponent(m[1]) : null;
  };

  /* ---------- watch list ---------- */
  const WK = "kc_watch_v1";
  const watch = {
    all() { try { return JSON.parse(localStorage.getItem(WK) || "[]"); } catch (e) { return []; } },
    save(l) { localStorage.setItem(WK, JSON.stringify(l.slice(0, 30))); },
    has(norm) { return this.all().some((w) => w.norm === norm); },
    add(item) {
      const l = this.all();
      if (l.some((w) => w.norm === item.norm)) return false;
      l.unshift({ norm: item.norm, kind: item.kind, target: item.target, count: item.count || 0, since: Date.now(), seen: item.count || 0 });
      this.save(l);
      return true;
    },
    remove(norm) { this.save(this.all().filter((w) => w.norm !== norm)); },
    unseen() { return this.all().filter((w) => (w.count || 0) > (w.seen || 0)).length; }
  };

  async function refreshWatch() {
    const l = watch.all();
    if (!l.length) return 0;
    let changed = 0;
    for (const w of l) {
      try {
        const r = await U.api.rpc("kc_check", { p_kind: w.kind, p_target: w.target });
        const c = (r && r.count) || 0;
        if (c > (w.count || 0)) changed++;
        w.count = c;
      } catch (e) {}
    }
    watch.save(l);
    return changed;
  }

  /* ---------- share ---------- */
  function riskLabel(r) {
    if (r.risk === "high") return "خطر عالي";
    if (r.risk === "medium") return "تحذير";
    return "";
  }
  async function shareResult(r) {
    const link = location.origin + location.pathname;
    const txt = `${C.appName}: ${r.display} عليه ${r.count} بلاغ من مستخدمين (${riskLabel(r)}). افحص أي رقم أو حساب قبل ما تحوّل: ${link}`;
    try {
      if (navigator.share) { await navigator.share({ title: C.appName, text: txt }); return; }
    } catch (e) { return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  }

  /* ---------- scam types ---------- */
  S.scams = function () {
    return `${T.topbar()}
    <a class="back" href="#/home">${icon("i-back")} رجوع</a>
    <div class="h1" style="font-size:22px">أنواع النصب في مصر</div>
    <p class="p">${arNum(D.scamTypes.length)} أنواع شائعة — اعرف علاماتها قبل ما تقع فيها.</p>
    <div class="sp16"></div>
    ${D.scamTypes.map((s) => `<a class="item" href="#/scam?id=${s.id}" style="display:block">
      <div class="between"><div class="row">${icon(s.icon)}<b style="font-size:15px">${esc(s.label)}</b></div>${icon("i-back")}</div>
      <p class="small" style="margin:6px 0 0">${esc(s.short)}</p>
    </a>`).join("")}
    ${T.tabbar("tips")}`;
  };

  S.scam = function () {
    const id = param("id");
    const s = D.scamTypes.find((x) => x.id === id) || D.scamTypes[0];
    return `${T.topbar()}
    <a class="back" href="#/scams">${icon("i-back")} كل الأنواع</a>
    <div class="card">
      <div class="row" style="gap:12px">${icon(s.icon)}<div class="h2" style="margin:0">${esc(s.label)}</div></div>
      <p class="p" style="margin-top:10px">${esc(s.short)}</p>
    </div>
    <div class="card">
      <div class="h2">مثال واقعي</div>
      <p class="p">${esc(s.example)}</p>
    </div>
    <div class="card">
      <div class="h2">علامات تحذير</div>
      ${s.signs.map((x) => `<div class="row" style="gap:8px;margin-top:8px;align-items:flex-start">${icon("i-warn")}<span style="font-size:14px">${esc(x)}</span></div>`).join("")}
    </div>
    <div class="card">
      <div class="h2">تعمل إيه؟</div>
      <p class="p">${esc(s.todo)}</p>
    </div>
    <div class="sp12"></div>
    <a class="btn primary" href="#/home">${icon("i-search")} افحص رقم أو حساب</a>
    ${T.tabbar("tips")}`;
  };

  /* ---------- emergency ---------- */
  S.emergency = function () {
    return `${T.topbar()}
    <a class="back" href="#/home">${icon("i-back")} رجوع</a>
    <div class="card" style="background:linear-gradient(160deg,rgba(255,59,48,.14),rgba(255,59,48,0)),var(--card);border-color:rgba(255,59,48,.35)">
      <div class="h1" style="font-size:23px;margin:0">اتنصب عليّ — أعمل إيه دلوقتي؟</div>
      <p class="p" style="margin-top:8px">اتبع الخطوات بالترتيب. كل دقيقة بتفرق في فرصة استرجاع الفلوس.</p>
    </div>
    <div class="sp12"></div>
    <div class="card">
      <div class="steps">
        ${D.emergency.map((s, i) => `<div class="step"><div class="n">${arNum(i + 1)}</div><div><b>${esc(s.t)}</b><p class="small" style="margin:2px 0 0">${esc(s.d)}</p></div></div>`).join("")}
      </div>
    </div>
    <div class="sp12"></div>
    <a class="btn primary" href="tel:108">${icon("i-phone")} اتصل بمباحث الإنترنت 108</a>
    <div class="sp8"></div>
    <a class="btn ghost" href="#/official">${icon("i-out")} مسارات الإبلاغ الرسمية</a>
    <div class="sp8"></div>
    <a class="btn ghost" href="#/report">${icon("i-flag")} بلّغ عن اللي نصب</a>
    ${T.tabbar("home")}`;
  };

  /* ---------- top reported ---------- */
  S.top = function () {
    return `${T.topbar()}
    <a class="back" href="#/home">${icon("i-back")} رجوع</a>
    <div class="h1" style="font-size:22px">الأكتر بلاغًا</div>
    <p class="p">أهداف عليها ${arNum(C.publishThreshold)} بلاغات أو أكتر. من غير أسماء ولا تفاصيل.</p>
    <div class="sp16"></div>
    <div id="topList"><div class="loading"><div class="spinner"></div></div></div>
    ${T.tabbar("home")}`;
  };

  mount.top = async function () {
    const box = U.$("#topList");
    if (!box) return;
    try {
      const list = await U.api.rpc("kc_top_targets", { p_limit: 20 });
      if (!list || !list.length) {
        box.innerHTML = `<div class="empty">${icon("i-list")}<div>مفيش أهداف كفاية لسه</div><p class="small">الهدف بيظهر هنا بعد ${arNum(C.publishThreshold)} بلاغات.</p></div>`;
        return;
      }
      box.innerHTML = list.map((t, i) => {
        const tt = targetById(t.kind);
        const risk = t.count >= C.highThreshold ? "high" : "med";
        return `<div class="item">
          <div class="between">
            <div class="row"><span class="pill ${risk === "high" ? "rejected" : "pending"}">${arNum(i + 1)}</span>${icon(tt.icon)}<b style="direction:ltr">${esc(t.display)}</b></div>
            <span class="pill ${risk === "high" ? "rejected" : "pending"}">${arNum(t.count)} بلاغ</span>
          </div>
          <div class="row" style="margin-top:6px;gap:8px">
            <button class="btn sm ghost" data-check="${esc(t.display)}" data-kind="${t.kind}">افحص</button>
            <button class="btn sm ghost" data-watch="${esc(t.display)}" data-kind="${t.kind}" data-norm="${esc(t.norm)}" data-count="${t.count}">راقب</button>
          </div>
        </div>`;
      }).join("");
      U.$$("[data-check]", box).forEach((b) => (b.onclick = async () => {
        b.disabled = true;
        try {
          const r = await U.api.rpc("kc_check", { p_kind: b.dataset.kind, p_target: b.dataset.check });
          U.state.result = r; U.go("result");
        } catch (e) { toast("مشكلة في الاتصال", "err"); b.disabled = false; }
      }));
      U.$$("[data-watch]", box).forEach((b) => (b.onclick = () => {
        const ok = watch.add({ norm: b.dataset.norm, kind: b.dataset.kind, target: b.dataset.check, count: +b.dataset.count });
        toast(ok ? "الهدف بقى في قائمة المراقبة" : "الهدف موجود في المراقبة بالفعل", ok ? "ok" : "");
      }));
    } catch (e) {
      box.innerHTML = `<div class="empty">${icon("i-warn")}<div>مش قادر أجيب القائمة</div></div>`;
    }
  };

  /* ---------- watch ---------- */
  S.watch = function () {
    const l = watch.all();
    return `${T.topbar()}
    <a class="back" href="#/home">${icon("i-back")} رجوع</a>
    <div class="h1" style="font-size:22px">راقب رقم</div>
    <p class="p">أي هدف تضيفه هنا، هنراجعه كل مرة تفتح التطبيق ونقولك لو البلاغات زادت.</p>
    <div class="sp16"></div>
    <div id="watchList">${l.length ? l.map((w) => {
      const t = targetById(w.kind);
      const up = (w.count || 0) > (w.seen || 0);
      return `<div class="item">
        <div class="between"><div class="row">${icon(t.icon)}<b style="direction:ltr">${esc(w.target)}</b></div>${up ? `<span class="pill pending">جديد</span>` : `<span class="pill published">ثابت</span>`}</div>
        <div class="small" style="margin-top:6px">عدد البلاغات: ${arNum(w.count || 0)} · ${esc(t.label)}</div>
        <div class="row" style="margin-top:10px;gap:8px">
          <button class="btn sm ghost" data-open="${esc(w.target)}" data-kind="${w.kind}">افحص</button>
          <button class="btn sm ghost" data-rm="${esc(w.norm)}" style="color:#ff8b84">شيل من المراقبة</button>
        </div>
      </div>`;
    }).join("") : `<div class="empty">${icon("i-eye")}<div>مفيش أهداف في المراقبة</div><p class="small">افحص أي رقم ودوس «راقب الهدف» من شاشة النتيجة.</p></div>`}</div>
    ${T.tabbar("home")}`;
  };

  mount.watch = function () {
    const box = U.$("#watchList");
    if (!box) return;
    U.$$("[data-rm]", box).forEach((b) => (b.onclick = () => { watch.remove(b.dataset.rm); U.render(); }));
    U.$$("[data-open]", box).forEach((b) => (b.onclick = async () => {
      b.disabled = true;
      try { U.state.result = await U.api.rpc("kc_check", { p_kind: b.dataset.kind, p_target: b.dataset.open }); U.go("result"); }
      catch (e) { toast("مشكلة في الاتصال", "err"); b.disabled = false; }
    }));
    // mark as seen after viewing
    const l = watch.all().map((w) => Object.assign(w, { seen: w.count || 0 }));
    watch.save(l);
  };

  /* ---------- recent (home widget) ---------- */
  async function renderRecent(box) {
    try {
      const list = await U.api.rpc("kc_recent", { p_limit: 5 });
      if (!list || !list.length) { box.innerHTML = ""; return; }
      box.innerHTML = list.map((r) => {
        const t = targetById(r.kind), sc = scamById(r.type);
        return `<div class="item" style="padding:11px">
          <div class="between"><div class="row">${icon(t.icon)}<b style="direction:ltr;font-size:14px">${esc(r.display)}</b></div><span class="small">${esc(U.fmtDate(r.created_at))}</span></div>
          <div class="small" style="margin-top:4px">${icon(sc.icon)} ${esc(sc.label)}</div>
        </div>`;
      }).join("");
    } catch (e) { box.innerHTML = ""; }
  }

  window.KCW = { watch, refreshWatch, shareResult, param, renderRecent };
})();
