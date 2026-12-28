/* ===== مجد أمان — core: api, helpers, router ===== */
(function () {
  const C = window.KC;
  const LS_DEV = "kc_device_v1";
  const LS_ADM = "kc_admin_session_v1";

  /* ---------- tiny utils ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (name, cls) => `<svg class="i ${cls || ""}" aria-hidden="true"><use href="#${name}"></use></svg>`;
  const arNum = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

  function fmtDate(v) {
    if (!v) return "—";
    const d = new Date(v);
    if (isNaN(d)) return "—";
    const m = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    return `${arNum(d.getDate())} ${m[d.getMonth()]} ${arNum(d.getFullYear())}`;
  }

  let toastT = null;
  function toast(msg, kind) {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    t.className = "toast show" + (kind ? " " + kind : "");
    clearTimeout(toastT);
    toastT = setTimeout(() => { t.className = "toast" + (kind ? " " + kind : ""); }, 2600);
  }

  function deviceId() {
    let v = localStorage.getItem(LS_DEV);
    if (!v) {
      const a = new Uint8Array(12);
      (crypto.getRandomValues ? crypto : { getRandomValues: (x) => x.forEach((_, i) => (x[i] = Math.floor(Math.random() * 256))) }).getRandomValues(a);
      v = "d" + Array.from(a).map((b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(LS_DEV, v);
    }
    return v;
  }

  /* ---------- normalisation (mirrors kc_norm in the database) ---------- */
  function norm(kind, value) {
    let v = String(value || "").trim();
    if (kind === "phone" || kind === "wallet") {
      v = v.replace(/[^0-9+]/g, "");
      if (v.indexOf("+20") === 0) v = "0" + v.slice(3);
      if (v.indexOf("0020") === 0) v = "0" + v.slice(4);
      if (v.length === 12 && v.indexOf("20") === 0) v = "0" + v.slice(2);
    } else if (kind === "iban") {
      v = v.replace(/\s+/g, "").toUpperCase();
    } else if (kind === "instapay") {
      v = v.replace(/\s+/g, "").toLowerCase();
    } else {
      v = v.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/+$/, "");
    }
    return v;
  }

  function detectKind(raw) {
    const v = String(raw || "").trim();
    if (!v) return null;
    if (/^https?:\/\/|^www\.|\.(com|net|eg|io|me|link|shop|store|xyz|top|site|online|app)(\/|$)/i.test(v)) {
      if (/(facebook|fb\.com|instagram|tiktok|twitter|x\.com|snapchat|telegram|t\.me)/i.test(v)) return "social";
      return "link";
    }
    if (/@instapay/i.test(v)) return "instapay";
    if (/^EG\s?\d{2}[A-Z0-9\s]{20,}$/i.test(v.replace(/\s+/g, ""))) return "iban";
    if (/^(\+?20|0)?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, ""))) return "phone";
    if (/^\d{9,15}$/.test(v.replace(/[\s-]/g, ""))) return "wallet";
    if (/^[a-z0-9._-]+@[a-z0-9.-]+$/i.test(v)) return "instapay";
    return null;
  }

  function extract(text) {
    const out = [];
    const push = (kind, value) => {
      const n = norm(kind, value);
      if (!n || n.length < 4) return;
      if (out.some((o) => o.norm === n)) return;
      out.push({ kind, value: value.trim(), norm: n });
    };
    const t = String(text || "");
    (t.match(/(?:\+?20|0020)?0?1[0125][\s-]?\d{4}[\s-]?\d{4}/g) || []).forEach((m) => push("phone", m));
    (t.match(/\bEG\s?\d{2}[\sA-Z0-9]{20,30}/gi) || []).forEach((m) => push("iban", m));
    (t.match(/[a-z0-9._-]+@instapay/gi) || []).forEach((m) => push("instapay", m));
    (t.match(/https?:\/\/[^\s<>"'،]+/gi) || []).forEach((m) => {
      push(/(facebook|instagram|tiktok|t\.me|wa\.me)/i.test(m) ? "social" : "link", m);
    });
    (t.match(/\b(?:www\.)?[a-z0-9-]+\.(?:com|net|eg|io|me|link|shop|store|xyz|top|site|online|app)(?:\/[^\s<>"'،]*)?/gi) || []).forEach((m) => {
      if (!/^https?/i.test(m)) push(/(facebook|instagram|tiktok)/i.test(m) ? "social" : "link", m);
    });
    return out;
  }

  /* ---------- api ---------- */
  const api = {
    base: C.supabaseUrl.replace(/\/+$/, ""),
    anon: C.supabaseKey,

    headers(token, extra) {
      return Object.assign({ apikey: this.anon, Authorization: "Bearer " + (token || this.anon) }, extra || {});
    },

    async rpc(name, body, token) {
      const r = await fetch(`${this.base}/rest/v1/rpc/${name}`, {
        method: "POST",
        headers: this.headers(token, { "Content-Type": "application/json" }),
        body: JSON.stringify(body || {})
      });
      const txt = await r.text();
      let data = null;
      try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
      if (!r.ok) throw new Error((data && (data.message || data.hint || data.error)) || "خطأ في الاتصال");
      return data;
    },

    async upload(path, file) {
      const r = await fetch(`${this.base}/storage/v1/object/${C.bucket}/${path}`, {
        method: "POST",
        headers: this.headers(null, { "Content-Type": file.type || "image/jpeg", "x-upsert": "false" }),
        body: file
      });
      if (!r.ok) throw new Error("مش قادر أرفع الصورة");
      return path;
    },

    async signedUrl(path, token) {
      const r = await fetch(`${this.base}/storage/v1/object/sign/${C.bucket}/${path}`, {
        method: "POST",
        headers: this.headers(token, { "Content-Type": "application/json" }),
        body: JSON.stringify({ expiresIn: 3600 })
      });
      if (!r.ok) return null;
      const j = await r.json();
      return this.base + "/storage/v1" + (j.signedURL || j.signedUrl || "");
    },

    async signIn(email, password) {
      const r = await fetch(`${this.base}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: this.headers(null, { "Content-Type": "application/json" }),
        body: JSON.stringify({ email, password })
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error_description || j.msg || "بيانات الدخول غلط");
      return j;
    },

    async refresh(refresh_token) {
      const r = await fetch(`${this.base}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: this.headers(null, { "Content-Type": "application/json" }),
        body: JSON.stringify({ refresh_token })
      });
      if (!r.ok) return null;
      return r.json();
    },

    /* admin rpc with token refresh */
    async arpc(name, body) {
      let s = session();
      if (!s) throw new Error("لازم تسجل دخول");
      if (s.expires_at && Date.now() / 1000 > s.expires_at - 60) {
        const n = await this.refresh(s.refresh_token);
        if (!n) { clearSession(); throw new Error("انتهت الجلسة، سجّل دخول تاني"); }
        saveSession(n);
        s = session();
      }
      try {
        return await this.rpc(name, body, s.access_token);
      } catch (e) {
        if (/jwt|expired|not_admin|الجلسة/i.test(e.message || "")) {
          const n = await this.refresh(s.refresh_token);
          if (n) {
            saveSession(n);
            return this.rpc(name, body, n.access_token);
          }
        }
        throw e;
      }
    }
  };

  function saveSession(tok) {
    localStorage.setItem(LS_ADM, JSON.stringify({
      access_token: tok.access_token,
      refresh_token: tok.refresh_token,
      expires_at: tok.expires_at || (Math.floor(Date.now() / 1000) + (tok.expires_in || 3600)),
      email: (tok.user && tok.user.email) || ""
    }));
  }
  function session() {
    try { return JSON.parse(localStorage.getItem(LS_ADM) || "null"); } catch (e) { return null; }
  }
  function clearSession() { localStorage.removeItem(LS_ADM); }

  /* ---------- router ---------- */
  const state = { kind: null, query: "", result: null, report: {}, adminTab: "pending" };

  function go(route, replace) {
    const h = "#/" + route;
    if (replace) location.replace(h); else location.hash = h;
  }

  function currentRoute() {
    const h = (location.hash || "#/").replace(/^#\/?/, "");
    return h.split("?")[0] || "home";
  }

  function render() {
    const route = currentRoute();
    const fn = window.Screens && window.Screens[route];
    const app = $("#app");
    if (!fn) { go("home", true); return; }
    app.innerHTML = `<div class="fadein">${fn()}</div>`;
    window.scrollTo(0, 0);
    if (window.Screens.mount && window.Screens.mount[route]) window.Screens.mount[route]();
  }

  window.addEventListener("hashchange", render);
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-go]");
    if (el) { e.preventDefault(); go(el.dataset.go); }
  });
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { const s = $("#splash"); if (s) s.classList.add("hide"); }, 900);
    render();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  });

  window.KCUI = { $, $$, esc, icon, arNum, fmtDate, toast, deviceId, norm, detectKind, extract, api, state, go, render, session, saveSession, clearSession, C };
})();
