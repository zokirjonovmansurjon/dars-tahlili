import { CONFIG } from "./config.js";
import * as D from "./data.js";
import * as S from "./store.js";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl = (s) => esc(s).replace(/\n/g, "<br>");
const today = () => new Date().toISOString().slice(0, 10);
const OY = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const fmtDate = (s) => { if (!s) return "—"; const [y, m, d] = s.split("-"); return `${+d}-${OY[+m - 1]}, ${y}`; };
const main = () => $("#main");

let ME = null, CACHE = null;
const isAdmin = () => ME && ME.role === "admin";
const canEdit = (r) => isAdmin() || r.observer_id === ME.id;

function toast(msg, bad) {
  const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(toast.h); toast.h = setTimeout(() => (t.className = "toast"), 2600);
}
async function rows() { if (!CACHE) CACHE = await S.list(); return CACHE; }

// ================= Router =================
async function route() {
  if (!ME) { renderLogin(); return; }
  renderNav();
  const h = location.hash.slice(1), m = h.match(/^(view|edit)-(.+)$/);
  const a = m ? m[1] : h, b = m ? m[2] : "";
  main().innerHTML = `<div class="loading">Yuklanmoqda…</div>`;
  try {
    if (a === "new") renderForm(null);
    else if (a === "edit") renderForm(await S.get(b));
    else if (a === "view") renderView(await S.get(b));
    else if (a === "stats") renderStats(await rows());
    else if (a === "users" && isAdmin()) renderUsers(await S.profiles());
    else renderList(await rows());
  } catch (e) {
    main().innerHTML = `<div class="card"><h2>Xatolik</h2><p>${esc(e.message)}</p><a class="btn ghost" href="#list">Bosh sahifa</a></div>`;
  }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

function renderNav() {
  const h = location.hash || "#list";
  const on = (p) => (p === "#list" ? h === "#list" || h === "#" || h.startsWith("#view") : h.startsWith(p)) ? "on" : "";
  $("#nav").innerHTML = `<div class="nav-in">
    <a class="brand" href="#list"><span class="logo">DT</span><span>Dars tahlili</span></a>
    <nav>
      <a class="${on("#list")}" href="#list">Tahlillar</a>
      <a class="${on("#stats")}" href="#stats">Statistika</a>
      ${isAdmin() ? `<a class="${on("#users")}" href="#users">Metodistlar</a>` : ""}
      <a class="new ${on("#new")}" href="#new">+ Yangi tahlil</a>
    </nav>
    <div class="me"><span><b>${esc(ME.full_name || ME.email)}</b><small>${isAdmin() ? "Bosh metodist · barcha fanlar" : esc(D.deptName(ME.dept))}</small></span>
    <button class="lnk" id="out">Chiqish</button></div></div>
    ${S.DEMO ? `<div class="demo">Namuna rejimi — ma'lumotlar faqat shu brauzerda. Umumiy baza uchun README'dagi Supabase ulash qadamlarini bajaring.</div>` : ""}`;
  $("#out").onclick = async () => { await S.signOut(); ME = null; CACHE = null; location.hash = "#list"; route(); };
}

// ================= Kirish =================
function renderLogin() {
  $("#nav").innerHTML = "";
  if (S.DEMO) {
    main().innerHTML = `<div class="login card"><div class="logo big">DT</div><h1>Dars tahlili</h1>
      <p class="muted">${esc(CONFIG.MAKTAB)} · namuna rejimi. Kim sifatida kirasiz?</p>
      <div class="ulist">${S.demoUsers().map((u) => `<button class="ubtn" data-u="${u.id}"><b>${esc(u.full_name)}</b><small>${u.role === "admin" ? "Barcha fanlarni ko'radi" : "Faqat «" + esc(D.deptName(u.dept)) + "» yo'nalishi"}</small></button>`).join("")}</div></div>`;
    main().querySelectorAll("[data-u]").forEach((b) => (b.onclick = async () => { ME = await S.demoLogin(b.dataset.u); CACHE = null; route(); }));
    return;
  }
  main().innerHTML = `<form class="login card" id="lf"><div class="logo big">DT</div><h1>Dars tahlili</h1>
    <p class="muted">${esc(CONFIG.MAKTAB)} · metodistlar uchun</p>
    <label class="f">Email<input type="email" name="e" required autocomplete="username"></label>
    <label class="f">Parol<input type="password" name="p" required autocomplete="current-password"></label>
    <button class="btn">Kirish</button><p class="err" id="le"></p></form>`;
  $("#lf").onsubmit = async (e) => {
    e.preventDefault(); const fd = new FormData(e.target);
    try { ME = await S.signIn(fd.get("e").trim(), fd.get("p")); CACHE = null; route(); } catch (x) { $("#le").textContent = "Kirib bo'lmadi: " + x.message; }
  };
}

// ================= Ro'yxat =================
const LF = { q: "", dept: "", fan: "", month: "", teacher: "" };
function scoreBadge(r) { const [, c] = D.gradeOf(r.score, r.n); return `<div class="sc ${c}">${r.n ? r.score + "%" : "—"}</div>`; }
function rowCard(r) {
  const [g, c] = D.gradeOf(r.score, r.n);
  return `<a class="row" href="#view-${esc(r.id)}">${scoreBadge(r)}
    <div class="rm"><b>${esc(r.teacher)}</b><span>${esc(r.fan || "—")}${r.sinf ? " · " + esc(r.sinf) : ""} · ${fmtDate(r.lesson_date)}</span><span class="muted">${esc(r.topic || "Mavzu ko'rsatilmagan")}</span></div>
    <div class="rr"><span class="tag ${c}">${g}</span><small>${esc(r.observer_name || "")}</small></div></a>`;
}
function filtered(all) {
  const q = LF.q.toLowerCase();
  return all.filter((r) => (!q || [r.teacher, r.topic, r.sinf, r.observer_name, r.fan].join(" ").toLowerCase().includes(q))
    && (!LF.dept || r.dept === LF.dept) && (!LF.fan || r.fan === LF.fan)
    && (!LF.month || (r.lesson_date || "").startsWith(LF.month)) && (!LF.teacher || r.teacher === LF.teacher));
}
function renderList(all) {
  const fans = [...new Set(all.map((r) => r.fan).filter(Boolean))].sort();
  main().innerHTML = `<div class="ph"><div><h1>Tahlillar</h1><p class="muted" id="cnt"></p></div>
      <div class="acts"><button class="btn ghost" id="csv">Excel (CSV)</button><a class="btn" href="#new">+ Yangi tahlil</a></div></div>
    <div class="filters card">
      <input id="q" placeholder="Qidirish: o'qituvchi, mavzu, sinf…" value="${esc(LF.q)}">
      ${isAdmin() ? `<select id="fd"><option value="">Barcha yo'nalishlar</option>${D.DEPTS.map((d) => `<option value="${d.id}" ${LF.dept === d.id ? "selected" : ""}>${d.name}</option>`).join("")}</select>` : ""}
      <select id="ff"><option value="">Barcha fanlar</option>${fans.map((f) => `<option ${LF.fan === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select>
      <input id="fm" type="month" value="${esc(LF.month)}" aria-label="Oy">
      ${LF.teacher ? `<button class="chipx" id="ft">${esc(LF.teacher)} ✕</button>` : ""}
    </div><div id="rows" class="rows"></div>`;
  const draw = () => {
    const f = filtered(all);
    $("#cnt").textContent = `${f.length} ta tahlil` + (f.length ? ` · o'rtacha ${Math.round(f.filter((r) => r.n).reduce((s, r) => s + r.score, 0) / Math.max(1, f.filter((r) => r.n).length))}%` : "");
    $("#rows").innerHTML = f.length ? f.map(rowCard).join("") : `<div class="empty card"><p>Hali tahlil yo'q${all.length ? " (filtrga mos)" : ""}.</p><a class="btn" href="#new">Birinchi tahlilni yozish</a></div>`;
  };
  $("#q").oninput = (e) => { LF.q = e.target.value; draw(); };
  if ($("#fd")) $("#fd").onchange = (e) => { LF.dept = e.target.value; draw(); };
  $("#ff").onchange = (e) => { LF.fan = e.target.value; draw(); };
  $("#fm").onchange = (e) => { LF.month = e.target.value; draw(); };
  if ($("#ft")) $("#ft").onclick = () => { LF.teacher = ""; renderList(all); };
  $("#csv").onclick = () => exportCSV(filtered(all));
  draw();
}

function exportCSV(list) {
  const head = ["Sana", "O'qituvchi", "Fan", "Sinf", "Mavzu", "Yo'nalish", "Metodist", "Ball %", "Daraja", ...D.GENERAL.map((c) => c.t)];
  const lines = [head, ...list.map((r) => [r.lesson_date, r.teacher, r.fan, r.sinf, r.topic, D.deptName(r.dept), r.observer_name, r.n ? r.score : "", D.gradeOf(r.score, r.n)[0],
    ...D.GENERAL.map((c) => { const v = r.data?.v?.[c.id]; return v == null ? "" : D.LV[v]; })])];
  const csv = "﻿" + lines.map((l) => l.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `dars-tahlillari-${today()}.csv`; document.body.append(a); a.click(); a.remove();
}

// ================= Forma =================
const STEPS = ["Ma'lumot", "Tavsif", "Borishi", "Baholash", "Xulosa"];
let F = null, STEP = 0, TEACHERS = [], DKEY = "";

function blankRec() {
  return { id: null, dept: isAdmin() ? "" : ME.dept, _autoDept: isAdmin(), fan: "", teacher: "", sinf: "", lesson_date: today(), topic: "",
    data: { maktab: CONFIG.MAKTAB || "", tuman: CONFIG.TUMAN || "", soni: "", qatnashgan: "", davom: 45, chk: {}, v: {}, note: {}, xulosa: "", taklif: "" } };
}
function norm(r) { r.data = r.data || {}; ["chk", "v", "note"].forEach((k) => (r.data[k] = r.data[k] || {})); return r; }

async function renderForm(rec) {
  if (rec && !canEdit(rec)) { main().innerHTML = `<div class="card"><p>Bu tahlilni faqat uni yozgan metodist yoki bosh metodist tahrirlay oladi.</p><a class="btn ghost" href="#view-${esc(rec.id)}">Ko'rish</a></div>`; return; }
  if (!isAdmin() && !ME.dept) { main().innerHTML = `<div class="card"><h2>Yo'nalish belgilanmagan</h2><p>Tahlil yozish uchun bosh metodist sizga yo'nalish (fan) belgilashi kerak.</p></div>`; return; }
  try { TEACHERS = [...new Set((await rows()).map((r) => r.teacher).filter(Boolean))].sort(); } catch (e) { TEACHERS = []; }
  DKEY = "dars-tahlili-draft-" + (rec ? rec.id : "new-" + ME.id);
  let draft = null; try { draft = JSON.parse(localStorage.getItem(DKEY)); } catch (e) {}
  F = norm(JSON.parse(JSON.stringify(rec || blankRec())));
  let restored = false;
  if (draft && (!rec || draft.updated_at === rec.updated_at)) { F = norm(draft); restored = true; }
  STEP = 0; drawForm();
  if (restored) toast("Saqlanmagan qoralama tiklandi");
}
function saveDraft() { try { localStorage.setItem(DKEY, JSON.stringify(F)); } catch (e) {} }
function clearDraft() { try { localStorage.removeItem(DKEY); } catch (e) {} }

function drawForm() {
  main().innerHTML = `<div class="fhead">
      <div class="ftitle"><a href="${F.id ? "#view-" + esc(F.id) : "#list"}" class="lnk">← Bekor qilish</a><h1>${F.id ? "Tahlilni tahrirlash" : "Yangi dars tahlili"}</h1></div>
      <div class="steps" role="tablist">${STEPS.map((s, i) => `<button role="tab" data-step="${i}" aria-selected="${i === STEP}"><i>${i + 1}</i><span>${s}</span></button>`).join("")}</div>
    </div>
    <div class="fscore card" id="fscore"></div>
    <div id="fbody" class="fbody"></div>
    <div class="fbar"><button class="btn ghost" id="prev" ${STEP === 0 ? "disabled" : ""}>← Orqaga</button>
      <span class="sp"></span>
      ${STEP < 4 ? `<button class="btn ghost" id="next">Keyingi →</button>` : ""}
      <button class="btn" id="save">Saqlash</button></div>`;
  drawStep();
  main().querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => go(+b.dataset.step)));
  $("#prev").onclick = () => go(STEP - 1);
  if ($("#next")) $("#next").onclick = () => go(STEP + 1);
  $("#save").onclick = doSave;
  const body = $("#fbody");
  body.addEventListener("click", onFormClick);
  body.addEventListener("input", onFormInput);
  body.addEventListener("change", onFormInput);
}
function go(i) {
  STEP = Math.max(0, Math.min(4, i));
  if (STEP === 4 && !F.data.xulosa && !F.data.taklif) autoText();
  drawForm(); window.scrollTo(0, 0);
}
function drawStep() { $("#fbody").innerHTML = [step1, step2, step3, step4, step5][STEP](); paintScore(); }
function redraw() { const y = window.scrollY; drawStep(); window.scrollTo(0, y); }

function paintScore() {
  const { p, n, total } = D.scoreOf(F), [g, c] = D.gradeOf(p, n);
  $("#fscore").innerHTML = `<div class="ring ${c}" style="--p:${n ? p : 0}"><span>${n ? p + "%" : "—"}</span></div>
    <div><b>${esc(F.teacher || "O'qituvchi kiritilmagan")}</b><small>${esc([F.fan, F.sinf, fmtDate(F.lesson_date)].filter(Boolean).join(" · "))}</small></div>
    <div class="fs-r"><b class="${c}t">${g}</b><small>${n}/${total} mezon</small></div>`;
}

function getF(path) {
  const [a, b] = path.split(".");
  if (a === "d") return F.data[b];
  if (a === "n") return F.data.note[b];
  return F[a];
}
function setF(path, val) {
  const [a, b] = path.split(".");
  if (a === "d") F.data[b] = val;
  else if (a === "n") F.data.note[b] = val;
  else F[a] = val;
  if (a === "dept") F._autoDept = false;
  if ((a === "fan" || a === "sinf") && isAdmin() && F._autoDept) { F.dept = D.suggestDept(F.fan, F.sinf); const s = $("#deptSel"); if (s) s.value = F.dept; }
}
function onFormInput(e) {
  const el = e.target.closest("[data-f]"); if (!el) return;
  setF(el.dataset.f, el.value); saveDraft(); paintScore();
  if (el.tagName === "TEXTAREA") autoGrow(el);
}
function onFormClick(e) {
  const b = e.target.closest("button"); if (!b) return;
  const ds = b.dataset, d = F.data;
  if (ds.chip) { const a = (d[ds.chip] = d[ds.chip] || []); const i = a.indexOf(ds.val); i < 0 ? a.push(ds.val) : a.splice(i, 1); }
  else if (ds.radio) d[ds.radio] = d[ds.radio] === ds.val ? null : ds.val;
  else if (ds.chk) { const v = +ds.val; d.chk[ds.chk] = d.chk[ds.chk] === v ? null : v; }
  else if (ds.crit) { const v = +ds.val; d.v[ds.crit] = d.v[ds.crit] === v ? null : v; if (d.v[ds.crit] == null) delete d.v[ds.crit]; }
  else if (ds.seg) d[ds.seg] = +ds.val;
  else if (ds.auto != null) { autoText(); }
  else if (ds.goto != null) { go(+ds.goto); return; }
  else return;
  saveDraft(); redraw();
}
function autoGrow(el) { el.style.height = "auto"; el.style.height = el.scrollHeight + 2 + "px"; }

// --- maydon yordamchilari ---
const lbl = (t, h) => `<div class="lbl">${t}${h ? `<small>${h}</small>` : ""}</div>`;
const chips = (key, opts, t, h) => `<div class="fld">${lbl(t, h)}<div class="chips">${opts.map((o) => `<button type="button" data-chip="${key}" data-val="${esc(o)}" aria-pressed="${(F.data[key] || []).includes(o)}">${esc(o)}</button>`).join("")}</div></div>`;
const radio = (key, opts, t) => `<div class="fld">${t ? lbl(t) : ""}<div class="seg">${opts.map((o) => `<button type="button" data-radio="${key}" data-val="${esc(o)}" aria-pressed="${F.data[key] === o}">${esc(o)}</button>`).join("")}</div></div>`;
const tri = (k, t, extra = "", yes = "Ha", no = "Yo'q") => `<div class="tri"><span>${t}</span><div class="seg2"><button type="button" data-chk="${k}" data-val="1" class="y" aria-pressed="${F.data.chk[k] === 1}">${yes}</button><button type="button" data-chk="${k}" data-val="0" class="n" aria-pressed="${F.data.chk[k] === 0}">${no}</button></div></div>${F.data.chk[k] === 1 && extra ? `<div class="sub">${extra}</div>` : ""}`;
const inp = (f, t, attrs = "", cls = "") => `<label class="f ${cls}">${t}<input data-f="${f}" value="${esc(getF(f))}" ${attrs}></label>`;
const area = (f, t, ph = "", rows = 3) => `<label class="f full">${t}<textarea data-f="${f}" rows="${rows}" placeholder="${esc(ph)}">${esc(getF(f))}</textarea></label>`;

function step1() {
  const deptField = isAdmin()
    ? `<label class="f">Yo'nalish (kim ko'radi)<select id="deptSel" data-f="dept"><option value="">Tanlang</option>${D.DEPTS.map((d) => `<option value="${d.id}" ${F.dept === d.id ? "selected" : ""}>${d.name}</option>`).join("")}</select></label>`
    : `<div class="f">Yo'nalish<div class="ro">${esc(D.deptName(F.dept))}</div></div>`;
  return `<section class="card"><h2>Asosiy ma'lumotlar</h2><div class="grid">
    ${inp("teacher", "O'qituvchi (F.I.O.) *", 'list="tlist" autocomplete="off" placeholder="Familiya Ism"', "wide")}
    <datalist id="tlist">${TEACHERS.map((t) => `<option value="${esc(t)}">`).join("")}</datalist>
    <label class="f">Fan *<select data-f="fan"><option value="">Tanlang</option>${D.FANLAR.map((x) => `<option ${F.fan === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>
    ${inp("sinf", "Sinf", 'placeholder="7-B" autocomplete="off"')}
    ${inp("lesson_date", "Sana *", 'type="date"')}
    ${inp("topic", "Dars mavzusi", 'autocomplete="off"', "wide")}
    ${inp("d.soni", "O'quvchilar soni", 'type="number" min="0" inputmode="numeric"')}
    ${inp("d.qatnashgan", "Qatnashgan o'quvchi", 'type="number" min="0" inputmode="numeric"')}
    <div class="f wide">Dars davomiyligi<div class="seg">${[45, 90].map((m) => `<button type="button" data-seg="davom" data-val="${m}" aria-pressed="${+F.data.davom === m}">${m === 45 ? "1 soat · 45 daq." : "2 soat · 45 + 45 daq."}</button>`).join("")}</div></div>
    ${inp("d.maktab", "Maktab")}${inp("d.tuman", "Tuman")}${deptField}
  </div></section>
  <section class="card"><h2>Darsga kirishdan maqsad</h2>
    ${chips("kirish", D.KIRISH, "Maqsad", "keraklisini belgilang")}
    ${chips("dts", D.DTS, "DTS bo'yicha maqsadlar")}</section>`;
}
function step2() {
  return `<section class="card"><h2>Dars turi va ko'rinishi</h2>
    ${chips("turi", D.TURI, "Dars turi")}
    ${chips("korinish", D.KORINISH, "Dars ko'rinishi")}</section>
  <section class="card"><h2>Metodlar va jihozlar</h2>
    ${chips("metod1", D.METOD1, "I. Interfaol metodlar")}
    ${chips("metod2", D.METOD2, "II. An'anaviy metodlar")}
    ${chips("jihoz", D.JIHOZ, "Dars jihozi")}
    <div class="grid">${inp("d.jihoz_boshqa", "Boshqa jihoz", 'placeholder="ixtiyoriy"', "wide")}</div>
    ${chips("faoll", D.FAOLL, "V. Faollashtirish vositasi")}</section>`;
}
function step3() {
  const d = F.data;
  return `<section class="card"><h2>I. Tashkiliy qism</h2>${D.TASHKILIY.map(([k, t]) => tri(k, t)).join("")}</section>
  <section class="card"><h2>Dars boshi</h2>
    ${tri("mavzu_berildi", "II. Dars mavzusi", "", "Berilgan", "Berilmagan")}
    ${tri("maqsad_elon", "III. Darsning maqsadi va vazifalari", "", "E'lon qilingan", "E'lon qilinmagan")}
    ${chips("sorov", D.SOROV, "IV. BKMlarni aktuallashtirish — so'rov turi")}</section>
  <section class="card"><h2>VI. Uy vazifasini tekshirish</h2>
    ${tri("uyv_tekshirildi", "Uy vazifasi tekshirildi", chips("uyv_shakl", D.UYV_SHAKL, "Shakli") + radio("uyv_tur", ["Batafsil", "Rasmiy"], "O'tkazildi"))}</section>
  <section class="card"><h2>Asosiy qism</h2>
    ${chips("amaliy", D.AMALIY, "VII. Amaliy ish")}
    ${tri("otilgan_must", "VIII. O'tilgan material mustahkamlandi")}
    ${tri("darslik", "X. Darslik bilan ishlandi")}
    ${tri("relaks", "XI. Relaksatsiya o'tkazildi")}</section>
  <section class="card"><h2>XII. Yangi materialni mustahkamlash</h2>
    ${chips("must_usul", D.MUST_USUL, "Qo'llanilgan ish usullari")}
    ${chips("ish_kor", D.ISH_KOR, "Ish ko'rinishi")}
    ${chips("nazorat", D.NAZORAT, "XIII. Nazorat")}</section>
  <section class="card"><h2>XIV. Dars yakuni</h2>
    ${tri("yakunlandi", "Dars yakuni", "", "Yakunlangan", "Yakunlanmagan")}
    ${chips("yakun_usul", D.YAKUN_USUL, "Ish usullari")}</section>
  <section class="card"><h2>XVI. Uy vazifasi</h2>
    ${tri("uyv_berildi", "Uy vazifasi", radio("uyv_vaqt", ["Qo'ng'iroqqacha", "Qo'ng'iroqdan so'ng"], "Qachon") + radio("uyv_tush", ["Tushuntirish bilan", "Tushuntirmasdan"], "Qanday") + radio("uyv_hajm", ["Yetarli emas", "Optimal", "Oshirilgan"], "Hajmi"), "Berildi", "Berilmadi")}</section>
  <section class="card"><h2>Boshqa kuzatuvlar</h2>
    <div class="grid">${area("d.nutq", "XVIII. O'quvchilar nutqi", "Masalan: fikrini to'liq jumlada ifodalaydi, atamalarni to'g'ri ishlatadi", 2)}</div>
    ${chips("odob", D.ODOB, "XXII. O'qituvchi odobi")}
    ${tri("tarbiya", "XXIII. Tarbiyaviy samarasi", "", "Erishilgan", "Yo'q")}</section>`;
}
function step4() {
  const cs = D.critsFor(F); let ph = "";
  return `<p class="hint">Har bir mezon bo'yicha ko'rganingizga eng yaqin tavsifni tanlang. «Dalil» maydoniga qisqa kuzatuv yozsangiz, xulosa aniqroq bo'ladi.${D.critsFor(F).length > 10 ? " Fan va sinfga qarab fanga xos mezon qo'shildi." : ""}</p>` +
    cs.map((c, i) => {
      const v = F.data.v[c.id];
      const head = c.ph !== ph ? ((ph = c.ph), `<div class="phase">${c.ph}</div>`) : "";
      return head + `<div class="crit" data-v="${v ?? ""}">
        <h3><span class="n">${i + 1}/${cs.length}</span>${c.t}</h3>
        <p class="look">${+F.data.davom === 90 && c.look90 ? c.look90 : c.look}</p>
        <div class="opts">${[2, 1, 0].map((k) => `<button type="button" data-crit="${c.id}" data-val="${k}" class="v${k}" aria-pressed="${v === k}"><b>${D.LV[k]}</b><span>${esc(c.d[k])}</span></button>`).join("")}</div>
        <label class="f sm">Dalil / izoh<textarea data-f="n.${c.id}" rows="1" placeholder="ixtiyoriy">${esc(F.data.note[c.id] || "")}</textarea></label></div>`;
    }).join("");
}
function goodsTips(r) {
  const v = r.data.v || {}, cs = D.critsFor(r);
  return { goods: cs.filter((c) => v[c.id] === 2), grows: cs.filter((c) => v[c.id] != null && v[c.id] < 2).sort((a, b) => v[a.id] - v[b.id]), miss: cs.filter((c) => v[c.id] == null) };
}
function autoText() {
  const { p, n } = D.scoreOf(F), [g] = D.gradeOf(p, n), { goods, grows } = goodsTips(F);
  let x = `${F.teacher || "O'qituvchi"}ning «${F.topic || "—"}» mavzusidagi darsi ${n ? p + "% — " + g.toLowerCase() : "baholanmagan"}.`;
  if (goods.length) x += `\nKuchli tomonlar: ${goods.map((c) => c.good.toLowerCase()).join("; ")}.`;
  if (grows.length) x += `\nE'tibor talab qiladi: ${grows.map((c) => c.t.toLowerCase()).join("; ")}.`;
  F.data.xulosa = x;
  F.data.taklif = grows.map((c, i) => `${i + 1}. ${c.tip}`).join("\n");
}
function step5() {
  const { p, n, total } = D.scoreOf(F), [g, c] = D.gradeOf(p, n), { goods, grows, miss } = goodsTips(F);
  return `<section class="card sum"><div class="verdict"><b class="${c}t">${n ? p + "%" : "—"}</b><span>${g} · ${n}/${total} mezon baholandi</span></div>
    ${miss.length ? `<p class="warn">Baholanmagan mezonlar: ${miss.map((m) => esc(m.t)).join(", ")}. <button type="button" class="lnk" data-goto="3">Baholashga qaytish</button></p>` : ""}
    <div class="gg"><div class="box bxg"><h4>Kuchli tomonlar</h4>${goods.length ? `<ul>${goods.map((x) => `<li>${esc(x.good)}</li>`).join("")}</ul>` : `<p class="muted">«Ha» belgilangan mezon yo'q</p>`}</div>
    <div class="box bxr"><h4>Tavsiyalar</h4>${grows.length ? `<ul>${grows.map((x) => `<li>${esc(x.tip)}</li>`).join("")}</ul>` : `<p class="muted">Tavsiya yo'q</p>`}</div></div></section>
  <section class="card"><div class="h2row"><h2>XXIV–XXV. Xulosa va takliflar</h2><button type="button" class="btn ghost sm" data-auto="1">↻ Avtomatik yozish</button></div>
    <div class="grid">${area("d.xulosa", "XXIV. Xulosalar", "", 5)}${area("d.taklif", "XXV. Takliflar", "", 5)}</div>
    <p class="hint">Matn baholash asosida avtomatik yoziladi, xohlagancha tahrirlang.</p></section>`;
}

async function doSave() {
  if (!F.teacher.trim() || !F.fan || !F.lesson_date) { toast("O'qituvchi, fan va sanani kiriting", 1); STEP = 0; drawForm(); return; }
  if (isAdmin() && !F.dept) F.dept = D.suggestDept(F.fan, F.sinf);
  if (!F.dept) F.dept = ME.dept;
  const s = D.scoreOf(F); F.score = s.p; F.n = s.n;
  if (!F.id) F.observer_name = ME.full_name || ME.email;
  F.teacher = F.teacher.trim();
  const btn = $("#save"); btn.disabled = true; btn.textContent = "Saqlanmoqda…";
  try {
    const rec = { ...F }; delete rec._autoDept;
    const r = await S.save(rec); clearDraft(); CACHE = null; toast("Saqlandi");
    location.hash = "#view-" + r.id;
  } catch (e) { toast("Saqlanmadi: " + e.message, 1); btn.disabled = false; btn.textContent = "Saqlash"; }
}

// ================= Ko'rish + rasmiy blank =================
async function renderView(r) {
  norm(r);
  const { p, n, total } = D.scoreOf(r), [g, c] = D.gradeOf(p, n), cs = D.critsFor(r), { goods, grows } = goodsTips(r);
  let hist = [];
  try { hist = (await rows()).filter((x) => x.teacher === r.teacher && x.n).sort((a, b) => (a.lesson_date || "").localeCompare(b.lesson_date || "")); } catch (e) {}
  main().innerHTML = `<div class="noprint">
    <div class="ph"><div><a class="lnk" href="#list">← Tahlillar</a><h1>${esc(r.teacher)}</h1>
      <p class="muted">${esc(r.fan)}${r.sinf ? " · " + esc(r.sinf) : ""} · ${fmtDate(r.lesson_date)} · ${+r.data.davom === 90 ? "2 soat" : "1 soat"} · ${esc(D.deptName(r.dept))}<br>Tahlilchi: ${esc(r.observer_name || "—")}</p></div>
      <div class="acts">${canEdit(r) ? `<a class="btn ghost" href="#edit-${esc(r.id)}">Tahrirlash</a>` : ""}<button class="btn ghost" id="cp">Matnni nusxalash</button><button class="btn" id="pr">Chop etish / PDF</button></div></div>
    <section class="card vsum"><div class="ring ${c} lg" style="--p:${n ? p : 0}"><span>${n ? p + "%" : "—"}</span></div>
      <div><b class="${c}t big">${g}</b><p class="muted">${n}/${total} mezon · mavzu: ${esc(r.topic || "—")}</p>
      ${hist.length > 1 ? `<div class="hist"><small>Shu o'qituvchining tahlillari:</small>${hist.map((x) => `<a href="#view-${esc(x.id)}" class="hp ${x.id === r.id ? "cur" : ""} ${D.gradeOf(x.score, x.n)[1]}" title="${fmtDate(x.lesson_date)}">${x.score}%</a>`).join("<i>→</i>")}</div>` : ""}</div></section>
    <div class="gg2"><section class="card"><h2>Mezonlar</h2><div class="clist">${cs.map((x) => { const v = r.data.v[x.id], note = r.data.note[x.id]; return `<div class="cl"><span class="dot v${v ?? "x"}">${v == null ? "–" : D.LV[v]}</span><div><b>${x.t}</b><small>${v == null ? "Baholanmagan" : esc(x.d[v])}</small>${note ? `<small class="ev">Dalil: ${esc(note)}</small>` : ""}</div></div>`; }).join("")}</div></section>
    <div class="col"><section class="card box bxg"><h4>Kuchli tomonlar</h4>${goods.length ? `<ul>${goods.map((x) => `<li>${esc(x.good)}</li>`).join("")}</ul>` : `<p class="muted">—</p>`}</section>
    <section class="card box bxr"><h4>Tavsiyalar</h4>${grows.length ? `<ul>${grows.map((x) => `<li>${esc(x.tip)}</li>`).join("")}</ul>` : `<p class="muted">—</p>`}</section>
    ${canEdit(r) ? `<button class="btn danger ghost" id="del">Tahlilni o'chirish</button>` : ""}</div></div>
    <h2 class="bh">Rasmiy blank ko'rinishi</h2></div>
    <article class="blank">${blankHTML(r)}</article>`;
  $("#pr").onclick = () => window.print();
  $("#cp").onclick = () => {
    const t = `DARS TAHLILI · ${fmtDate(r.lesson_date)}\nO'qituvchi: ${r.teacher}\nFan: ${r.fan} ${r.sinf || ""}\nMavzu: ${r.topic || "—"}\nTahlilchi: ${r.observer_name || "—"}\nNatija: ${n ? p + "% — " + g : "—"}\n\n` +
      cs.map((x, i) => `${i + 1}. ${x.t}: ${r.data.v[x.id] == null ? "—" : D.LV[r.data.v[x.id]]}`).join("\n") +
      (r.data.xulosa ? `\n\nXulosa:\n${r.data.xulosa}` : "") + (r.data.taklif ? `\n\nTakliflar:\n${r.data.taklif}` : "");
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Nusxalandi"), () => toast("Nusxalab bo'lmadi", 1));
  };
  const del = $("#del");
  if (del) del.onclick = async () => {
    if (!del.dataset.c) { del.dataset.c = 1; del.textContent = "Tasdiqlang: butunlay o'chirish"; setTimeout(() => { delete del.dataset.c; del.textContent = "Tahlilni o'chirish"; }, 3500); return; }
    try { await S.remove(r.id); CACHE = null; toast("O'chirildi"); location.hash = "#list"; } catch (e) { toast("O'chirib bo'lmadi: " + e.message, 1); }
  };
}

function blankHTML(r) {
  const d = r.data, c = d.chk || {}, v = d.v || {}, A = (k) => d[k] || [];
  const B = (on, l = "") => `<span class="bx${on ? " on" : ""}">${on ? "☑" : "☐"}${l ? " " + l : ""}</span>`;
  const L = (all, sel = []) => { const ex = sel.filter((x) => !all.includes(x)); return all.map((o) => (sel.includes(o) ? `<u>${esc(o)}</u>` : esc(o))).join(", ") + (ex.length ? ", <u>" + ex.map(esc).join(", ") + "</u>" : ""); };
  const ln = (t) => `<span class="ln">${t != null && t !== "" ? esc(t) : "&nbsp;"}</span>`;
  const pair = (val, a, b) => `${B(val === 1, a)} ${B(val === 0, b)}`;
  const ge = (x, t) => (x == null ? null : x >= t ? 1 : 0);
  const three = (x) => `${B(x === 2, "Yuqori")} ${B(x === 1, "O'rtacha")} ${B(x === 0, "Past")}`;
  const row = (t, right) => `<div class="br"><span>${t}</span><span class="bv">${right}</span></div>`;
  const ishMap = { Guruh: "Guruhlarda ishlash", Juftlikda: "Juftlikda ishlash", Individual: "Yakka tartibda ishlash", Frontal: "Hamkorlik faoliyatini tashkil qilish", "O'yin": "Hamkorlik faoliyatini tashkil qilish" };
  const ishT = [...new Set(A("ish_kor").map((x) => ishMap[x]))];
  return `<h1>DARS TAHLILI</h1>
  <div class="req">
    <div>Maktab: ${ln(d.maktab)} Tuman: ${ln(d.tuman)} Sana: ${ln(fmtDate(r.lesson_date))}</div>
    <div>Fan: ${ln(r.fan)}</div>
    <div>O'qituvchining familiyasi, ismi, otasining ismi: ${ln(r.teacher)}</div>
    <div>Sinf: ${ln(r.sinf)} O'quvchilar soni: ${ln(d.soni)} Qatnashayotgan o'quvchi: ${ln(d.qatnashgan)}</div>
  </div>
  <p><b>Darsga kirishdan maqsad:</b> ${L(D.KIRISH, A("kirish"))}</p>
  <p><b>Dars mavzusi:</b> ${ln(r.topic)}</p>
  <p><b>DTS bo'yicha maqsadlar:</b> ${L(D.DTS, A("dts"))}</p>
  <p><b>Dars turi:</b> ${L(D.TURI, A("turi"))}</p>
  <p><b>Dars ko'rinishi:</b> ${L(D.KORINISH, A("korinish"))}</p>
  <p><b>O'qituvchi tomonidan qo'llanilgan metodlari:</b><br>I. Interfaol: ${L(D.METOD1, A("metod1"))}<br>II. ${L(D.METOD2, A("metod2"))}</p>
  <p><b>Dars jihozi:</b> ${L(D.JIHOZ, A("jihoz"))}${d.jihoz_boshqa ? ", <u>" + esc(d.jihoz_boshqa) + "</u>" : ""}</p>
  <h2>Darsning borishi</h2>
  <div class="sec"><b>I. Tashkiliy qism</b>${D.TASHKILIY.map(([k, t]) => row(t, pair(c[k], "Ha", "Yo'q"))).join("")}</div>
  ${row("<b>II. Dars mavzusi</b>", pair(c.mavzu_berildi, "Berilgan", "Berilmagan"))}
  ${row("<b>III. Darsning maqsadi va vazifalari</b>", pair(c.maqsad_elon, "E'lon qilingan", "E'lon qilinmagan"))}
  <p><b>IV. BKMlarni aktuallashtirish vositalari.</b> So'rov turi: ${L(D.SOROV, A("sorov"))}</p>
  <p><b>V. Faollashtirish vositasi:</b> ${L(D.FAOLL, A("faoll"))}</p>
  <div class="sec"><b>VI. Uy vazifasini tekshirish</b> ${pair(c.uyv_tekshirildi, "Ha", "Yo'q")}
    ${D.UYV_SHAKL.map((s) => row(s, B(c.uyv_tekshirildi === 1 && A("uyv_shakl").includes(s), "Ha"))).join("")}
    ${row("O'tkazildi", `${B(d.uyv_tur === "Batafsil", "batafsil")} ${B(d.uyv_tur === "Rasmiy", "rasmiy")}`)}</div>
  <p><b>VII. Amaliy ish:</b> ${L(D.AMALIY, A("amaliy"))}</p>
  ${row("<b>VIII. O'tilgan materialni mustahkamlash</b>", pair(c.otilgan_must, "Ha", "Yo'q"))}
  <div class="sec"><b>IX. Yangi mavzu bayoni</b> (metodi): ${ln([...A("metod1"), ...A("metod2")].join(", "))}
    ${row("Bayon etilayotgan materialning tushunarliligi", pair(ge(v.bayon, 1), "Ha", "Yo'q"))}
    ${row("Bayon etilayotgan materialning ilmiyligi", pair(ge(v.bayon, 1), "Ha", "Yo'q"))}
    <div>Qo'llanilayotgan ko'rgazmali qurol: ${ln([...A("jihoz"), d.jihoz_boshqa].filter(Boolean).join(", "))}</div></div>
  ${row("<b>X. Darslik bilan ishlash</b>", pair(c.darslik, "Ha", "Yo'q"))}
  ${row("<b>XI. Relaksatsiya</b>", pair(c.relaks, "Ha", "Yo'q"))}
  <p><b>XII. Yangi materialni mustahkamlash.</b> Qo'llanilgan ish usullari: ${L(D.MUST_USUL, A("must_usul"))}<br>Ish ko'rinishi: ${L(D.ISH_KOR, A("ish_kor"))}</p>
  <p><b>XIII. Nazorat:</b> ${L(D.NAZORAT, A("nazorat"))}</p>
  <div class="sec">${row("<b>XIV. Dars yakuni bayoni</b>", pair(c.yakunlandi, "Yakunlangan", "Yakunlanmagan"))}
    ${row("Maqsad", pair(ge(v.yakun, 1), "Erishildi", "Erishilmadi"))}
    <div>a) ish tartibi: ${L(["Hamkorlik faoliyatini tashkil qilish", "Guruhlarda ishlash", "Juftlikda ishlash", "Yakka tartibda ishlash"], ishT)}</div>
    <div>b) ish usullari: ${L(D.YAKUN_USUL, A("yakun_usul"))}</div></div>
  ${row("<b>XV. Dars davomida qo'yilgan ballarning obyektivligi</b>", `${B(v.baho === 2, "Izoh bilan")} ${B(v.baho != null && v.baho < 2, "Izohsiz")}`)}
  <div class="sec">${row("<b>XVI. Uy vazifasi</b>", pair(c.uyv_berildi, "Berildi", "Berilmadi"))}
    ${row("", `${B(d.uyv_vaqt === "Qo'ng'iroqqacha", "Qo'ng'iroqqacha")} ${B(d.uyv_vaqt === "Qo'ng'iroqdan so'ng", "Qo'ng'iroqdan so'ng")}`)}
    ${row("", `${B(d.uyv_tush === "Tushuntirish bilan", "Tushuntirish bilan")} ${B(d.uyv_tush === "Tushuntirmasdan", "Tushuntirmasdan")}`)}
    ${row("Uy vazifasi hajmi", `${B(d.uyv_hajm === "Yetarli emas", "Yetarli emas")} ${B(d.uyv_hajm === "Optimal", "Optimal")} ${B(d.uyv_hajm === "Oshirilgan", "Oshirilgan")}`)}</div>
  ${row("<b>XVII. Sinfning faolligi</b>", `${B(v.faollik === 2, "Yuqori")} ${B(v.faollik != null && v.faollik < 2, "Past" + (v.faollik === 1 ? " (o'rtacha)" : ""))}`)}
  <p><b>XVIII. O'quvchilar nutqi:</b> ${ln(d.nutq)}</p>
  ${row("<b>XIX. Darsdagi muhit</b>", pair(ge(v.muhit, 1), "Do'stona", "Do'stona emas"))}
  <div class="sec">${row("<b>XX. Vaqtdan ratsional (unumli) foydalanish</b>", pair(ge(v.vaqt, 2), "Ha", "Yo'q"))}
    <div>(yo'q bo'lsa, darsning qaysi qismida): ${ln(v.vaqt != null && v.vaqt < 2 ? d.note.vaqt : "")}</div></div>
  <div class="sec"><b>XXI. Pedagogik va metodik mahorat darajasi:</b>
    ${row("• predmetni bilishi va o'qituvchi erudetsiyasi", three(v.bayon))}
    ${row("• tushuntirishning mantiqliligi, tushunarliligi", three(v.bayon))}
    ${row("• yangi materialni berish hajmining optimalligi", pair(ge(v.vaqt, 1), "Ha", "Yo'q"))}</div>
  <p><b>XXII. O'qituvchi odobi:</b> ${L(D.ODOB, A("odob"))}</p>
  ${row("<b>XXIII. Tarbiyaviy samarasi</b>", pair(c.tarbiya, "Tarbiyaviy maqsadga erishilgan", "Tarbiyaviy samarasi yo'q"))}
  <p><b>Sifat bahosi (0–2 mezonlar bo'yicha):</b> ${r.n ? r.score + "% — " + D.gradeOf(r.score, r.n)[0] : "—"}</p>
  <div class="sec"><b>XXIV. Xulosalar:</b><div class="txt">${nl(d.xulosa) || "&nbsp;"}</div></div>
  <div class="sec"><b>XXV. Takliflar:</b><div class="txt">${nl(d.taklif) || "&nbsp;"}</div></div>
  <div class="sig"><div>Tanishdim <span class="ln w">&nbsp;</span> <span class="ln">${esc(r.teacher)}</span><small>imzo · o'qituvchining F.I.O.</small></div>
  <div>Darsga kirdi <span class="ln w">&nbsp;</span> <span class="ln">${esc(r.observer_name || "")}</span><small>imzo · darsga kirgan metodistning F.I.O.</small></div></div>`;
}

// ================= Statistika =================
const ST = { period: "all", dept: "" };
function renderStats(all) {
  const now = new Date(), cut = { "30": 30, "90": 90 }[ST.period];
  const since = cut ? new Date(now.getTime() - cut * 864e5).toISOString().slice(0, 10) : "";
  const list = all.filter((r) => r.n && (!since || (r.lesson_date || "") >= since) && (!ST.dept || r.dept === ST.dept));
  const avg = (a) => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 0);
  const month = today().slice(0, 7);

  const byT = {};
  list.forEach((r) => (byT[r.teacher] = byT[r.teacher] || []).push(r));
  const teachers = Object.entries(byT).map(([t, rs]) => {
    rs.sort((a, b) => (a.lesson_date || "").localeCompare(b.lesson_date || ""));
    const last = rs[rs.length - 1], first = rs[0];
    return { t, fan: [...new Set(rs.map((x) => x.fan))].join(", "), n: rs.length, avg: avg(rs.map((x) => x.score)), last, trend: rs.length > 1 ? last.score - first.score : null };
  }).sort((a, b) => b.avg - a.avg);

  const allCrit = [...D.GENERAL, ...Object.values(D.SUBJ)];
  const crit = allCrit.map((c) => { const vals = list.map((r) => r.data?.v?.[c.id]).filter((x) => x != null); return { c, n: vals.length, p: vals.length ? Math.round((vals.reduce((s, x) => s + x, 0) / (2 * vals.length)) * 100) : null }; })
    .filter((x) => x.n).sort((a, b) => a.p - b.p);

  const byO = {};
  list.forEach((r) => { const k = r.observer_name || "—"; byO[k] = byO[k] || { n: 0, m: 0 }; byO[k].n++; if ((r.lesson_date || "").startsWith(month)) byO[k].m++; });
  const byD = D.DEPTS.map((d) => { const rs = list.filter((r) => r.dept === d.id); return { d, n: rs.length, avg: avg(rs.map((x) => x.score)) }; }).filter((x) => x.n);

  const bar = (p, cls) => `<div class="bar"><i class="${cls}" style="width:${p}%"></i></div>`;
  main().innerHTML = `<div class="ph"><div><h1>Statistika</h1><p class="muted">${isAdmin() ? "Barcha yo'nalishlar" : esc(D.deptName(ME.dept))}</p></div>
    <div class="acts"><select id="sp"><option value="all">Barcha vaqt</option><option value="30" ${ST.period === "30" ? "selected" : ""}>Oxirgi 30 kun</option><option value="90" ${ST.period === "90" ? "selected" : ""}>Oxirgi 3 oy</option></select>
    ${isAdmin() ? `<select id="sd"><option value="">Barcha yo'nalishlar</option>${D.DEPTS.map((d) => `<option value="${d.id}" ${ST.dept === d.id ? "selected" : ""}>${d.name}</option>`).join("")}</select>` : ""}</div></div>
  <div class="kpis">
    <div class="card kpi"><small>Tahlillar</small><b>${list.length}</b></div>
    <div class="card kpi"><small>O'rtacha ball</small><b class="${D.gradeOf(avg(list.map((r) => r.score)), list.length)[1]}t">${list.length ? avg(list.map((r) => r.score)) + "%" : "—"}</b></div>
    <div class="card kpi"><small>O'qituvchilar</small><b>${teachers.length}</b></div>
    <div class="card kpi"><small>Shu oyda</small><b>${list.filter((r) => (r.lesson_date || "").startsWith(month)).length}</b></div>
  </div>
  ${list.length ? `<section class="card"><h2>O'qituvchilar</h2><div class="tbl"><table><thead><tr><th>O'qituvchi</th><th>Fan</th><th class="r">Tahlil</th><th>O'rtacha</th><th class="r">Oxirgi</th><th class="r">O'zgarish</th></tr></thead><tbody>
    ${teachers.map((x) => { const [, c] = D.gradeOf(x.avg, 1); return `<tr><td><button class="lnk" data-t="${esc(x.t)}">${esc(x.t)}</button></td><td class="muted">${esc(x.fan)}</td><td class="r">${x.n}</td><td class="bc">${bar(x.avg, c)}<span>${x.avg}%</span></td><td class="r"><a href="#view-${esc(x.last.id)}">${x.last.score}%</a><small> ${fmtDate(x.last.lesson_date)}</small></td><td class="r ${x.trend > 0 ? "goodt" : x.trend < 0 ? "badt" : "muted"}">${x.trend == null ? "—" : (x.trend > 0 ? "▲ +" : x.trend < 0 ? "▼ " : "") + x.trend}</td></tr>`; }).join("")}
    </tbody></table></div></section>
  <div class="gg2"><section class="card"><h2>Mezonlar bo'yicha</h2><p class="hint">Eng past mezonlar yuqorida — metodik yig'ilish mavzusi uchun.</p>
    ${crit.map((x, i) => { const [, c] = D.gradeOf(x.p, 1); return `<div class="cbar"><span>${i < 3 ? "⚑ " : ""}${x.c.t}<small>${x.n} ta</small></span>${bar(x.p, c)}<b>${x.p}%</b></div>`; }).join("")}</section>
  <div class="col">${isAdmin() ? `<section class="card"><h2>Yo'nalishlar</h2>${byD.map((x) => { const [, c] = D.gradeOf(x.avg, 1); return `<div class="cbar"><span>${x.d.name}<small>${x.n} ta</small></span>${bar(x.avg, c)}<b>${x.avg}%</b></div>`; }).join("")}</section>
    <section class="card"><h2>Metodistlar faolligi</h2><table class="mini"><tr><th>Metodist</th><th class="r">Shu oy</th><th class="r">Jami</th></tr>${Object.entries(byO).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => `<tr><td>${esc(k)}</td><td class="r">${x.m}</td><td class="r">${x.n}</td></tr>`).join("")}</table></section>` : ""}</div></div>`
    : `<div class="card empty"><p>Bu davrda baholangan tahlil yo'q.</p></div>`}`;
  $("#sp").onchange = (e) => { ST.period = e.target.value; renderStats(all); };
  if ($("#sd")) $("#sd").onchange = (e) => { ST.dept = e.target.value; renderStats(all); };
  main().querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { LF.teacher = b.dataset.t; location.hash = "#list"; }));
}

// ================= Metodistlar (bosh metodist) =================
function renderUsers(list) {
  main().innerHTML = `<div class="ph"><div><h1>Metodistlar</h1><p class="muted">Har bir metodistga yo'nalish belgilang: u faqat shu yo'nalishdagi tahlillarni ko'radi.</p></div></div>
  <section class="card"><div class="tbl"><table class="users"><thead><tr><th>F.I.O.</th><th>Email</th><th>Rol</th><th>Yo'nalish</th><th></th></tr></thead><tbody>
  ${list.map((u) => `<tr data-id="${esc(u.id)}"><td><input value="${esc(u.full_name || "")}" data-k="full_name"></td><td class="muted">${esc(u.email || "")}</td>
    <td><select data-k="role" ${u.id === ME.id ? "disabled" : ""}><option value="metodist" ${u.role !== "admin" ? "selected" : ""}>Metodist</option><option value="admin" ${u.role === "admin" ? "selected" : ""}>Bosh metodist</option></select></td>
    <td><select data-k="dept"><option value="">—</option>${D.DEPTS.map((d) => `<option value="${d.id}" ${u.dept === d.id ? "selected" : ""}>${d.name}</option>`).join("")}</select></td>
    <td><button class="btn sm" data-save>Saqlash</button></td></tr>`).join("")}
  </tbody></table></div></section>
  <section class="card"><h2>Yangi metodist qo'shish</h2><ol class="steps-ol">
    <li>Supabase → <b>Authentication → Users → Add user → Create new user</b>: email va parol yozing, «Auto Confirm User» belgilansin.</li>
    <li>Shu sahifani yangilang — metodist ro'yxatda paydo bo'ladi.</li>
    <li>Ismini yozing, yo'nalishini tanlang va «Saqlash»ni bosing. Email va parolni metodistga bering.</li></ol></section>`;
  main().querySelectorAll("[data-save]").forEach((b) => (b.onclick = async () => {
    const tr = b.closest("tr"), patch = {};
    tr.querySelectorAll("[data-k]").forEach((el) => (patch[el.dataset.k] = el.value || null));
    if (tr.dataset.id === ME.id) delete patch.role;
    try { const u = await S.updateProfile(tr.dataset.id, patch); if (u.id === ME.id) { ME = { ...ME, ...u }; renderNav(); } CACHE = null; toast("Saqlandi"); } catch (e) { toast("Saqlanmadi: " + e.message, 1); }
  }));
}

// ================= Boshlash =================
(async function boot() {
  try { await S.init(); ME = await S.me(); } catch (e) { console.error(e); ME = null; }
  route();
})();
