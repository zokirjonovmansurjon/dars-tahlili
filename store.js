// Ma'lumotlar qatlami: Supabase (asosiy) yoki namuna rejimi (brauzer xotirasi).
import { CONFIG } from "./config.js";
import { DEMO_USERS, makeSeed } from "./data.js";

export const DEMO = !CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY;
let sb = null;

export async function init() {
  if (DEMO) return;
  const m = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  sb = m.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

// ---------- Namuna rejimi ----------
const LK = "dars-tahlili-demo-v3";
let MEM = null;
function db() {
  if (MEM) return MEM;
  try { MEM = JSON.parse(localStorage.getItem(LK)); } catch (e) {}
  if (!MEM || !MEM.rows) MEM = { users: DEMO_USERS, rows: makeSeed(), me: null };
  return MEM;
}
function put() { try { localStorage.setItem(LK, JSON.stringify(MEM)); } catch (e) {} }
const demoMe = () => db().users.find((u) => u.id === db().me) || null;
const canSee = (me, r) => me.role === "admin" || r.dept === me.dept || r.observer_id === me.id;
export const demoUsers = () => db().users;
export async function demoLogin(id) { db().me = id; put(); return demoMe(); }

// ---------- Umumiy API ----------
export async function me() {
  if (DEMO) return demoMe();
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data, error } = await sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
  if (error) throw error;
  return data || { id: session.user.id, email: session.user.email, full_name: session.user.email, role: "metodist", dept: null };
}

export async function signIn(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message === "Invalid login credentials" ? "email yoki parol noto'g'ri" : error.message);
  return me();
}

export async function signOut() {
  if (DEMO) { db().me = null; put(); return; }
  await sb.auth.signOut();
}

export async function list() {
  if (DEMO) { const m = demoMe(); return db().rows.filter((r) => canSee(m, r)).sort((a, b) => (b.lesson_date || "").localeCompare(a.lesson_date || "")); }
  const { data, error } = await sb.from("analyses").select("*").order("lesson_date", { ascending: false }).order("created_at", { ascending: false }).limit(5000);
  if (error) throw error;
  return data;
}

export async function get(id) {
  if (DEMO) { const r = db().rows.find((x) => x.id === id); if (!r || !canSee(demoMe(), r)) throw new Error("Tahlil topilmadi"); return JSON.parse(JSON.stringify(r)); }
  const { data, error } = await sb.from("analyses").select("*").eq("id", id).single();
  if (error) throw new Error("Tahlil topilmadi");
  return data;
}

const COLS = ["dept", "fan", "teacher", "sinf", "lesson_date", "topic", "score", "n", "data", "observer_name"];
export async function save(rec) {
  const row = {}; COLS.forEach((k) => (row[k] = rec[k] ?? null));
  row.updated_at = new Date().toISOString();
  if (!row.lesson_date) row.lesson_date = null;
  if (DEMO) {
    const m = demoMe(), d = db();
    if (rec.id) { const i = d.rows.findIndex((x) => x.id === rec.id); d.rows[i] = { ...d.rows[i], ...row }; put(); return d.rows[i]; }
    const r = { ...row, id: "d" + Date.now().toString(36), observer_id: m.id, created_at: row.updated_at };
    d.rows.push(r); put(); return r;
  }
  const q = rec.id ? sb.from("analyses").update(row).eq("id", rec.id) : sb.from("analyses").insert(row);
  const { data, error } = await q.select().single();
  if (error) throw new Error(error.message.includes("row-level security") ? "ruxsat yo'q (yo'nalishingizni tekshiring)" : error.message);
  return data;
}

export async function remove(id) {
  if (DEMO) { const d = db(); d.rows = d.rows.filter((x) => x.id !== id); put(); return; }
  const { error } = await sb.from("analyses").delete().eq("id", id);
  if (error) throw error;
}

export async function profiles() {
  if (DEMO) return db().users;
  const { data, error } = await sb.from("profiles").select("*").order("created_at");
  if (error) throw error;
  return data;
}

export async function updateProfile(id, patch) {
  if (DEMO) { const u = db().users.find((x) => x.id === id); Object.assign(u, patch); put(); return u; }
  const { data, error } = await sb.from("profiles").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function resetDemo() { MEM = null; try { localStorage.removeItem(LK); } catch (e) {} }
