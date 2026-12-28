/* ===== مجد أمان — admin ===== */
(function () {
  const U = window.KCUI, C = U.C;
  const { icon, esc, arNum, toast } = U;
  const S = window.Screens, mount = S.mount, T = S.targets;
  const targetById = T.targetById, scamById = T.scamById;

  const isLogged = () => !!U.session();

  S.admin = function () {
    if (!isLogged()) {
      return `${T.topbar()}
      <a class="back" href="#/home">${icon("i-back")} رجوع</a>
      <div class="card admincard">
        <div class="h2">${icon("i-lock")} دخول الإدارة</div>
        <p class="p">للحساب الإداري بس.</p>
        <div class="sp16"></div>
        <b style="font-size:14px">الإيميل</b>
        <div class="sp8"></div>
        <input id="aEmail" class="ta" style="min-height:52px" style="direction:ltr" placeholder="name@example.com" />
        <div class="sp12"></div>
        <b style="font-size:14px">كلمة السر</b>
        <div class="sp8"></div>
        <input id="aPass" type="password" class="ta" style="min-height:52px" placeholder="••••••••" />
        <div class="sp16"></div>
        <button class="btn primary" id="aLogin">${icon("i-lock")} دخول</button>
        <p class="small" style="text-align:center;margin-top:10px">لو مش متأكد من كلمة السر، راجع صاحب التطبيق.</p>
      </div>`;
    }
    const tab = U.state.adminTab || "pending";
    const tabs = [
      { id: "pending", label: "قيد المراجعة" },
      { id: "published", label: "منشور" },
      { id: "rejected", label: "مرفوض" },
      { id: "objections", label: "اعتراضات" }
    ];
    return `${T.topbar()}
    <div class="between">
      <div class="h1" style="font-size:22px;margin:0">لوحة الإدارة</div>
      <button class="btn sm ghost" id="aLogout">${icon("i-out")} خروج</button>
    </div>
    <div class="sp12"></div>
    <div id="aStats" class="quick" style="grid-template-columns:repeat(4,1fr)"></div>
    <div class="sp12"></div>
    <div class="chips">${tabs.map((t) => `<button class="chip ${tab === t.id ? "on" : ""}" data-atab="${t.id}">${esc(t.label)}</button>`).join("")}</div>
    <div class="sp12"></div>
    <div id="aList"><div class="loading"><div class="spinner"></div></div></div>`;
  };

  mount.admin = function () {
    if (!isLogged()) {
      const b = U.$("#aLogin");
      if (!b) return;
      b.onclick = async () => {
        const email = U.$("#aEmail").value.trim(), pass = U.$("#aPass").value;
        if (!email || !pass) { toast("اكتب الإيميل وكلمة السر"); return; }
        b.disabled = true; b.innerHTML = `<span class="spinner" style="width:20px;height:20px;border-width:2px"></span> بيدخل…`;
        try {
          const s = await U.api.signIn(email, pass);
          U.saveSession(s);
          const ok = await U.api.arpc("kc_is_admin", {});
          if (!ok) { U.clearSession(); toast("الحساب ده مش أدمن", "err"); return; }
          toast("أهلاً بيك", "ok");
          U.render();
        } catch (e) {
          toast(e.message || "بيانات الدخول غلط", "err");
        } finally { b.disabled = false; b.innerHTML = icon("i-lock") + " دخول"; }
      };
      return;
    }

    U.$("#aLogout").onclick = () => { U.clearSession(); U.render(); };
    U.$$("[data-atab]").forEach((c) => (c.onclick = () => { U.state.adminTab = c.dataset.atab; U.render(); }));
    loadStats();
    loadList(U.state.adminTab || "pending");
  };

  async function loadStats() {
    const box = U.$("#aStats");
    if (!box) return;
    try {
      const s = await U.api.arpc("kc_admin_stats", {});
      const cells = [
        { n: s.pending, l: "مراجعة" },
        { n: s.published, l: "منشور" },
        { n: s.rejected, l: "مرفوض" },
        { n: s.objections_open, l: "اعتراض" }
      ];
      box.innerHTML = cells.map((c) => `<div class="qcard"><b style="font-size:20px">${arNum(c.n)}</b><span>${c.l}</span></div>`).join("");
    } catch (e) { box.innerHTML = ""; }
  }

  async function loadList(tab) {
    const box = U.$("#aList");
    if (!box) return;
    try {
      if (tab === "objections") {
        const list = await U.api.arpc("kc_admin_objections", {});
        if (!list || !list.length) { box.innerHTML = emptyBox("مفيش اعتراضات"); return; }
        box.innerHTML = list.map((o) => `<div class="item">
          <div class="between"><b style="direction:ltr">${esc(o.target_text)}</b><span class="pill ${o.status === "open" ? "pending" : o.status === "accepted" ? "rejected" : "published"}">${o.status === "open" ? "مفتوح" : o.status === "accepted" ? "مقبول" : "مرفوض"}</span></div>
          <p class="small" style="margin:6px 0">${esc(o.reason)}</p>
          ${o.contact ? `<div class="small">تواصل: <span style="direction:ltr">${esc(o.contact)}</span></div>` : ""}
          <div class="row" style="margin-top:10px;gap:8px">
            <button class="btn sm" data-obj="${o.id}" data-st="accepted">اقبل الاعتراض</button>
            <button class="btn sm ghost" data-obj="${o.id}" data-st="refused">ارفض</button>
          </div>
        </div>`).join("");
        U.$$("[data-obj]", box).forEach((b) => (b.onclick = async () => {
          b.disabled = true;
          try { await U.api.arpc("kc_admin_objection_set", { p_id: b.dataset.obj, p_status: b.dataset.st }); toast("تم", "ok"); loadList("objections"); loadStats(); }
          catch (e) { toast("فشل", "err"); b.disabled = false; }
        }));
        return;
      }

      const list = await U.api.arpc("kc_admin_queue", { p_status: tab });
      if (!list || !list.length) { box.innerHTML = emptyBox("مفيش بلاغات في القسم ده"); return; }
      box.innerHTML = list.map((r) => {
        const sc = scamById(r.scam_type), t = targetById(r.kind);
        return `<div class="item">
          <div class="between">
            <div class="row">${icon(t.icon)}<b style="direction:ltr">${esc(r.display)}</b></div>
            <span class="pill ${r.status === "published" ? "published" : r.status === "rejected" ? "rejected" : "pending"}">${r.status === "published" ? "منشور" : r.status === "rejected" ? "مرفوض" : "مراجعة"}</span>
          </div>
          <div class="row" style="margin-top:8px;color:var(--muted);font-size:13px">${icon(sc.icon)} ${esc(sc.label)} <span style="opacity:.4">•</span> ${esc(U.fmtDate(r.created_at))} <span style="opacity:.4">•</span> منشور على الهدف: ${arNum(r.published_count)}/${arNum(r.total_count)}</div>
          ${r.details ? `<p class="small" style="margin:8px 0 0;background:#0c1116;padding:10px;border-radius:10px">${esc(r.details)}</p>` : ""}
          ${r.evidence_path ? `<img class="evidence" data-ev="${esc(r.evidence_path)}" alt="مرفق البلاغ" />` : ""}
          ${r.hold ? `<div class="disclaimer" style="margin-top:8px">${icon("i-clock")} الهدف ده موقوف بسبب اعتراض.</div>` : ""}
          <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
            ${r.status !== "published" ? `<button class="btn sm" data-set="${r.id}" data-st="published">موافقة ونشر</button>` : ""}
            ${r.status !== "rejected" ? `<button class="btn sm ghost" data-set="${r.id}" data-st="rejected">رفض</button>` : ""}
            <button class="btn sm ghost" data-del="${r.id}" style="color:#ff8b84">حذف</button>
            <button class="btn sm ghost" data-hold="${esc(r.norm)}" data-on="${r.hold ? "0" : "1"}">${r.hold ? "شيل الإيقاف" : "إيقاف الهدف"}</button>
          </div>
        </div>`;
      }).join("");

      U.$$("[data-set]", box).forEach((b) => (b.onclick = async () => {
        b.disabled = true;
        try { await U.api.arpc("kc_admin_set", { p_id: b.dataset.set, p_status: b.dataset.st }); toast("تم", "ok"); loadList(tab); loadStats(); }
        catch (e) { toast("فشل", "err"); b.disabled = false; }
      }));
      U.$$("[data-del]", box).forEach((b) => (b.onclick = async () => {
        b.disabled = true;
        try { await U.api.arpc("kc_admin_delete", { p_id: b.dataset.del }); toast("اتحذف", "ok"); loadList(tab); loadStats(); }
        catch (e) { toast("فشل", "err"); b.disabled = false; }
      }));
      U.$$("[data-hold]", box).forEach((b) => (b.onclick = async () => {
        b.disabled = true;
        try { await U.api.arpc("kc_admin_hold", { p_norm: b.dataset.hold, p_hold: b.dataset.on === "1" }); toast("تم", "ok"); loadList(tab); }
        catch (e) { toast("فشل", "err"); b.disabled = false; }
      }));
      U.$$("[data-ev]", box).forEach(async (img) => {
        const s = U.session();
        const url = await U.api.signedUrl(img.dataset.ev, s && s.access_token);
        if (url) img.src = url; else img.remove();
      });
    } catch (e) {
      box.innerHTML = emptyBox("مش قادر أجيب البيانات");
    }
  }

  function emptyBox(msg) {
    return `<div class="empty">${icon("i-list")}<div>${esc(msg)}</div></div>`;
  }
})();
