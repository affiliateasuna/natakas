"use strict";
/* NataKas — pencatatan uang untuk semua orang.
   Data tersimpan di localStorage browser masing-masing pengguna. */
const LS_KEY = "natakas_public_v1";
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const WALLET_PRESETS = {
  "Cash": ["Tunai", "Lainnya"],
  "Bank": ["BCA","BRI","BNI","Mandiri","BSI","CIMB Niaga","Permata","Danamon","Jenius","SeaBank","blu","Lainnya"],
  "E-wallet": ["DANA","OVO","GoPay","ShopeePay","LinkAja","Lainnya"],
};
const COLORS = ["#FFD93D","#F7A8BC","#9FD3EE","#A7E8BD","#FFB26B","#C3B2F7","#F28B82","#8CE8D5","#F2C49B","#B8C0CC"];

/* Ikon SVG gaya pustaka ikon daring (Lucide), ditanam agar tetap tampil offline. */
const ICON_PATHS = {
  home:'<path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/>',
  receipt:'<path d="M5 3h14v18l-2-1.5L15 21l-2-1.5L11 21l-2-1.5L7 21l-2-1.5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  wallet:'<path d="M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13"/><path d="M16 13h5v4h-5a2 2 0 0 1 0-4z"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/>',
  calculator:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="m3 3 18 18"/><path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3 3.3M6.6 6.9A16.6 16.6 0 0 0 2 12s3.5 6 10 6c1.5 0 2.9-.3 4.1-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  bell:'<path d="M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
  download:'<path d="M12 3v12m0 0 5-5m-5 5-5-5"/><path d="M4 19h16"/>',
  upload:'<path d="M12 15V3m0 0 5 5m-5-5L7 8"/><path d="M4 19h16"/>',
  smartphone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  arrowDownLeft:'<path d="M17 7 7 17M15 17H7V9"/>',
  arrowUpRight:'<path d="M7 17 17 7M9 7h8v8"/>',
  repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  play:'<path d="m7 4 13 8-13 8z"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v5M12 18h.01"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  sparkles:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  utensils:'<path d="M7 3v8M4 3v4a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-2 6 0 8v10M17 3v18"/>',
  bus:'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 10h16M7 21v-3M17 21v-3"/><circle cx="8" cy="14" r=".5"/><circle cx="16" cy="14" r=".5"/>',
  shopping:'<path d="M5 8h14l-1.2 12H6.2z"/><path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4"/>',
  graduation:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 9v6"/>',
  popcorn:'<path d="M6 9h12l-1.5 12h-9z"/><path d="M8 9a2.5 2.5 0 0 1 1-4.7A3 3 0 0 1 12 3a3 3 0 0 1 3 1.3A2.5 2.5 0 0 1 16 9M10 9l1 12M14 9l-1 12"/>',
  briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  banknote:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/>',
  gift:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-5 0-5-3a2.5 2.5 0 0 1 5 0zM12 8s5 0 5-3a2.5 2.5 0 0 0-5 0z"/>',
  pill:'<path d="m10.5 3.5 10 10a4.95 4.95 0 0 1-7 7l-10-10a4.95 4.95 0 0 1 7-7z"/><path d="m7 7 10 10"/>',
  zap:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  piggy:'<path d="M5 11a7 7 0 0 1 13-3l2-2v5a7 7 0 0 1-3 8v2h-4l-1-2H9l-1 2H4v-3a7 7 0 0 1-1-4c0-1 .7-2 2-3z"/><circle cx="15" cy="11" r=".5"/>',
  heart:'<path d="M12 20.5S3 15 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8c0 6.2-9 11.7-9 11.7z"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
  laptop:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
  bike:'<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17 10 8h5l3 9M10 8 8.5 5H6M15 8l-2.5 9"/>',
  plane:'<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  gem:'<path d="M7 3h10l4 6-9 12L3 9z"/><path d="M3 9h18M12 21 8 9l2.5-6M12 21l4-12-2.5-6"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="14" r="3.5"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  handCoins:'<path d="M3 15c4 0 6-1 8-3l5-5a2.1 2.1 0 0 1 3 3l-4 4h5a2 2 0 0 1 0 4h-8l-3 3H3z"/><circle cx="8" cy="7" r="3"/><path d="M8 5v4M6.8 6h2.4"/>',
  coins:'<circle cx="9" cy="9" r="6"/><path d="M14.5 5.5A6 6 0 1 1 9 15M9 6v6M7.5 7.5h3M7.5 10.5h3"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  swap:'<path d="M7 4v13m0 0-4-4m4 4 4-4M17 20V7m0 0 4 4m-4-4-4 4"/>',
  hand:'<path d="M9 11V5a1.5 1.5 0 0 1 3 0v5V4a1.5 1.5 0 0 1 3 0v6V5a1.5 1.5 0 0 1 3 0v7c0 5-3 9-8 9S4 17 3 13l-1-4a1.6 1.6 0 0 1 3-1l1 2V6a1.5 1.5 0 0 1 3 0z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
};
const CAT_ICONS = ["utensils","bus","shopping","graduation","popcorn","briefcase","banknote","gift","home","pill","smartphone","zap","piggy","heart","star","receipt"];
const GOAL_ICONS = ["target","smartphone","laptop","bike","home","plane","graduation","gem"];
const LEGACY_ICONS = {"\u{1F354}":"utensils","\u{1F68C}":"bus","\u{1F6CD}":"shopping","\u{1F393}":"graduation","\u{1F37F}":"popcorn","\u{1F4BC}":"briefcase","\u{1F4B0}":"banknote","\u{1F381}":"gift","\u{1F3E0}":"home","\u{1F48A}":"pill","\u{1F4F1}":"smartphone","\u26A1":"zap","\u{1F437}":"piggy","\u2764":"heart","\u2B50":"star","\u{1F9FE}":"receipt","\u{1F3AF}":"target","\u{1F4BB}":"laptop","\u{1F3CD}":"bike","\u2708":"plane","\u{1F48D}":"gem"};
function icon(name, cls = "") {
  const paths = ICON_PATHS[name] || ICON_PATHS.receipt;
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
}

function seedState() {
  return {
    profile: { name: "", hideAmounts: false, notif: false, notifTime: "20:00", reminderDismissedDay: "", lastNotifiedDay: "" },
    wallets: [{ id: uid(), name: "Tunai", type: "Cash", color: "#FFD93D", initial: 0 }],
    categories: [
      ...[["Makan","utensils","#FFB26B"],["Transport","bus","#9FD3EE"],["Belanja","shopping","#F7A8BC"],
          ["Kuliah","graduation","#C3B2F7"],["Jajan","popcorn","#FFD93D"],["Lainnya","receipt","#B8C0CC"]]
        .map(([name,icon,color]) => ({ id: uid(), name, icon, color, type: "out" })),
      ...[["Gaji","briefcase","#A7E8BD"],["Komisi","banknote","#FFD93D"],["Hadiah","gift","#F7A8BC"],["Lainnya","star","#B8C0CC"]]
        .map(([name,icon,color]) => ({ id: uid(), name, icon, color, type: "in" })),
    ],
    transactions: [],
    messages: [{ id: uid(), from: "System", title: "Selamat datang di NataKas!",
      body: "Halo! Terima kasih sudah memakai NataKas. Mulai catat pemasukan dan pengeluaranmu lewat tombol Catat. Datamu tersimpan aman di browser ini — jangan lupa ekspor cadangan JSON di menu Profil sesekali ya.",
      at: new Date().toISOString(), read: false }],
    tutorialDone: false, budgets: {}, goals: [], recurring: [], debts: [],
  };
}
const safeColor = c => /^#[0-9a-fA-F]{6}$/.test(c || "") ? c : "#FFD93D";
const safeIcon = i => ICON_PATHS[i] ? i : (LEGACY_ICONS[i] || LEGACY_ICONS[String(i || "").replace(/\uFE0F/g, "")] || "receipt");
const safeAmount = n => { const v = Math.round(Number(n) || 0); return Number.isFinite(v) ? v : 0; };
const safePhoto = v => typeof v === "string" && v.length <= 900000 &&
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null;
const safePhotos = arr => (Array.isArray(arr) ? arr.map(safePhoto).filter(Boolean).slice(0, 8) : []);
const safeDateOrEmpty = v => v && !Number.isNaN(new Date(v).getTime()) ? new Date(v).toISOString() : "";
function normalizeState(raw) {
  const seed = seedState();
  if (!raw || typeof raw !== "object") return seed;
  const wallets = (Array.isArray(raw.wallets) ? raw.wallets : [])
    .filter(w => w && typeof w === "object" && w.id)
    .map(w => ({ id: String(w.id), name: String(w.name || "Dompet"), type: String(w.type || "Cash"),
                 color: safeColor(w.color), initial: safeAmount(w.initial) }));
  const categories = (Array.isArray(raw.categories) ? raw.categories : [])
    .filter(c => c && typeof c === "object" && c.id && (c.type === "in" || c.type === "out"))
    .map(c => ({ id: String(c.id), name: String(c.name || "Kategori"), icon: safeIcon(c.icon),
                 color: safeColor(c.color), type: c.type }));
  const transactions = (Array.isArray(raw.transactions) ? raw.transactions : [])
    .filter(t => t && typeof t === "object" && t.id && ["in","out","transfer"].includes(t.type)
                 && safeAmount(t.amount) > 0 && !Number.isNaN(new Date(t.at).getTime()))
    .map(t => ({ id: String(t.id), type: t.type, amount: safeAmount(t.amount),
                 walletId: t.walletId ? String(t.walletId) : null,
                 toWalletId: t.type === "transfer" && t.toWalletId ? String(t.toWalletId) : null,
                 categoryId: t.categoryId ? String(t.categoryId) : null,
                 adminFee: t.type === "transfer" ? Math.max(0, safeAmount(t.adminFee)) : 0,
                 photos: safePhotos(t.photos),
                 debtId: t.debtId ? String(t.debtId) : null,
                 debtRole: ["initial", "payment"].includes(t.debtRole) ? t.debtRole : null,
                 title: String(t.title || ""), at: new Date(t.at).toISOString() }));
  const messages = (Array.isArray(raw.messages) ? raw.messages : [])
    .filter(m => m && typeof m === "object" && m.id)
    .map(m => ({ id: String(m.id), from: String(m.from || "System"), title: String(m.title || ""),
                 body: String(m.body || ""), at: m.at || new Date().toISOString(), read: !!m.read }));
  const debts = (Array.isArray(raw.debts) ? raw.debts : [])
    .filter(d => d && typeof d === "object" && d.id && ["debt", "receivable", "credit"].includes(d.kind)
                 && safeAmount(d.amount) > 0)
    .map(d => ({ id: String(d.id), kind: d.kind, person: String(d.person || d.itemName || "Tanpa nama"),
                 itemName: String(d.itemName || (d.kind === "credit" ? d.person || "Barang kredit" : "")),
                 seller: String(d.seller || ""),
                 totalPrice: Math.max(0, safeAmount(d.totalPrice)),
                 downPayment: Math.max(0, safeAmount(d.downPayment)),
                 installmentCount: Math.min(120, Math.max(0, safeAmount(d.installmentCount))),
                 installmentAmount: Math.max(0, safeAmount(d.installmentAmount)),
                 dueDay: Math.min(31, Math.max(0, safeAmount(d.dueDay))),
                 payFromWallet: d.payFromWallet !== false,
                 amount: safeAmount(d.amount),
                 at: safeDateOrEmpty(d.at) || new Date().toISOString(),
                 dueAt: safeDateOrEmpty(d.dueAt), note: String(d.note || ""),
                 walletId: d.walletId ? String(d.walletId) : null,
                 initialTxId: d.initialTxId ? String(d.initialTxId) : null,
                 payments: (Array.isArray(d.payments) ? d.payments : [])
                   .filter(x => x && typeof x === "object" && x.id && safeAmount(x.amount) > 0)
                   .map(x => ({ id: String(x.id), amount: safeAmount(x.amount),
                                at: safeDateOrEmpty(x.at) || new Date().toISOString(),
                                walletId: x.walletId ? String(x.walletId) : null,
                                txId: x.txId ? String(x.txId) : null,
                                note: String(x.note || "") })) }));
  return {
    profile: { name: String(raw.profile?.name || ""), hideAmounts: !!raw.profile?.hideAmounts,
               notif: !!raw.profile?.notif,
               theme: ["light","dark","auto"].includes(raw.profile?.theme) ? raw.profile.theme : "auto",
               pinHash: /^[0-9a-f]{64}$/.test(raw.profile?.pinHash || "") ? raw.profile.pinHash : "",
               lastWalletId: raw.profile?.lastWalletId ? String(raw.profile.lastWalletId) : "",
               lastCategoryOut: raw.profile?.lastCategoryOut ? String(raw.profile.lastCategoryOut) : "",
               lastCategoryIn: raw.profile?.lastCategoryIn ? String(raw.profile.lastCategoryIn) : "",
               lastExportAt: raw.profile?.lastExportAt || "",
               notifTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.profile?.notifTime || "") ? raw.profile.notifTime : "20:00",
               reminderDismissedDay: String(raw.profile?.reminderDismissedDay || ""),
               lastNotifiedDay: String(raw.profile?.lastNotifiedDay || "") },
    wallets: wallets.length ? wallets : seed.wallets,
    categories: categories.length ? categories : seed.categories,
    transactions, messages, tutorialDone: !!raw.tutorialDone,
    budgets: Object.fromEntries(Object.entries(
      raw.budgets && typeof raw.budgets === "object" ? raw.budgets : {})
      .filter(([, v]) => safeAmount(v) > 0).map(([k, v]) => [String(k), safeAmount(v)])),
    goals: (Array.isArray(raw.goals) ? raw.goals : [])
      .filter(g => g && typeof g === "object" && g.id && safeAmount(g.target) > 0)
      .map(g => ({ id: String(g.id), name: String(g.name || "Target"), icon: safeIcon(g.icon || "target"),
                   target: safeAmount(g.target), saved: Math.max(0, safeAmount(g.saved)) })),
    recurring: (Array.isArray(raw.recurring) ? raw.recurring : [])
      .filter(r => r && typeof r === "object" && r.id && ["in","out"].includes(r.type)
                   && safeAmount(r.amount) > 0 && !Number.isNaN(new Date(r.nextAt).getTime()))
      .map(r => ({ id: String(r.id), type: r.type, amount: safeAmount(r.amount),
                   walletId: r.walletId ? String(r.walletId) : null,
                   categoryId: r.categoryId ? String(r.categoryId) : null,
                   title: String(r.title || ""), freq: r.freq === "weekly" ? "weekly" : "monthly",
                   day: Math.min(31, Math.max(1, safeAmount(r.day) || new Date(r.nextAt).getDate())),
                   nextAt: new Date(r.nextAt).toISOString() })),
    debts,
  };
}
let state;
try { state = normalizeState(JSON.parse(localStorage.getItem(LS_KEY))); }
catch { state = seedState(); }
let saveWarned = false;
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); return true; }
  catch {
    if (!saveWarned) { saveWarned = true;
      setTimeout(() => toast("Penyimpanan browser penuh/diblokir. Ekspor cadangan JSON sekarang ya."), 300); }
    return false;
  }
}
const storageBytes = () => { try { return new Blob([JSON.stringify(state)]).size; } catch { return 0; } };
const storageNearFull = () => storageBytes() > 4_000_000;
save();

/* ---------- tema, PIN, transaksi berulang ---------- */
function applyTheme() {
  const t = state.profile.theme || "auto";
  const dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
async function hashPin(pin) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("natakas:" + pin));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
let pinUnlocked = false;
function showPinLock() {
  const root = $("#dialogRoot");
  root.innerHTML = `<div class="dialog-backdrop pin-backdrop"><div class="dialog pin-dialog" role="dialog" aria-modal="true" aria-label="Masukkan PIN">
    <div class="logo" style="margin:0 auto .8rem">N</div>
    <h2 style="text-align:center">NataKas terkunci</h2>
    <p class="muted" style="text-align:center">Masukkan PIN 4-6 angka kamu.</p>
    <input class="input amount-input" id="pinInput" type="password" inputmode="numeric" autocomplete="off"
      maxlength="6" placeholder="••••" style="text-align:center" aria-label="PIN">
    <p class="muted small" id="pinError" style="text-align:center;color:var(--red);min-height:1.2em"></p>
    <button type="button" class="btn btn-primary btn-block" id="pinOpen">Buka</button>
    <p class="muted small" style="text-align:center;margin-top:.8rem">Lupa PIN? Data hanya bisa dibuka lagi dari file cadangan JSON yang pernah kamu ekspor, setelah data aplikasi dihapus dari pengaturan browser.</p>
  </div></div>`;
  const input = $("#pinInput"); input.focus();
  const tryOpen = async () => {
    if (await hashPin(input.value.trim()) === state.profile.pinHash) {
      pinUnlocked = true; root.innerHTML = ""; toast("Selamat datang kembali");
      if (!state.tutorialDone) setTimeout(() => startTutorial(false), 600);
    } else { $("#pinError").textContent = "PIN salah, coba lagi ya."; input.value = ""; input.focus(); }
  };
  $("#pinOpen").addEventListener("click", tryOpen);
  input.addEventListener("keydown", e => { if (e.key === "Enter") tryOpen(); });
}
function runRecurring() {
  let created = 0;
  for (const r of state.recurring) {
    let guard = 0;
    while (new Date(r.nextAt).getTime() <= Date.now() && guard++ < 24) {
      state.transactions.push({ id: uid(), type: r.type, amount: r.amount, walletId: r.walletId,
        toWalletId: null, categoryId: r.categoryId, title: r.title || "Transaksi berulang", at: r.nextAt });
      const d = new Date(r.nextAt);
      if (r.freq === "weekly") d.setDate(d.getDate() + 7);
      else {
        const day = r.day || d.getDate();
        d.setDate(1); d.setMonth(d.getMonth() + 1);
        const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        d.setDate(Math.min(day, lastDay));
      }
      r.nextAt = d.toISOString(); created++;
    }
  }
  if (created) { save(); setTimeout(() => toast(`${created} transaksi berulang tercatat otomatis`), 800); }
}

/* ---------- format ---------- */
const rpFmt = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
function rp(n) { return state.profile.hideAmounts ? "Rp ••••••" : rpFmt.format(Math.round(n || 0)); }
function rpPlain(n) { return rpFmt.format(Math.round(n || 0)); }
const TZ = "Asia/Jakarta";
const fmtRibuan = n => n ? Number(n).toLocaleString("id-ID") : "";
const parseNominal = v => Number(String(v).replace(/[^0-9]/g, "")) || 0;
function fmtDate(iso) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}
function fmtTime(iso) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso)).replace(":", ".");
}
function fmtDateTime(iso) { return `${fmtDate(iso)}, ${fmtTime(iso)}`; }
function dayKey(iso) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}
function dayLabel(iso) {
  const today = dayKey(new Date().toISOString());
  const yest = dayKey(new Date(Date.now() - 864e5).toISOString());
  const k = dayKey(iso);
  if (k === today) return "Hari ini";
  if (k === yest) return "Kemarin";
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}
function monthLabel(d = new Date()) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, month: "long", year: "numeric" }).format(d);
}
function toLocalInput(iso) {
  const d = new Date(iso), p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* ---------- hitungan ---------- */
function walletBalance(id) {
  const w = state.wallets.find(w => w.id === id);
  let bal = w ? (w.initial || 0) : 0;
  for (const t of state.transactions) {
    if (t.type === "in" && t.walletId === id) bal += t.amount;
    else if (t.type === "out" && t.walletId === id) bal -= t.amount;
    else if (t.type === "transfer") {
      if (t.walletId === id) bal -= t.amount + (t.adminFee || 0);
      if (t.toWalletId === id) bal += t.amount;
    }
  }
  return bal;
}
const totalBalance = () => state.wallets.reduce((s, w) => s + walletBalance(w.id), 0);
const walletName = id => state.wallets.find(w => w.id === id)?.name || "Dompet terhapus";
const categoryOf = id => state.categories.find(c => c.id === id);
function txInRange(from, to, walletId) {
  return state.transactions.filter(t => {
    const time = new Date(t.at).getTime();
    if (time < from || time > to) return false;
    if (walletId && walletId !== "all" && t.walletId !== walletId && t.toWalletId !== walletId) return false;
    return true;
  });
}
const isDebtTx = t => !!t?.debtId;
function sumType(txs, type) {
  return txs.filter(t => t.type === type && !isDebtTx(t)).reduce((s, t) => s + t.amount, 0);
}
const debtOfTx = t => (state.debts || []).find(d => d.id === t?.debtId);
function debtFlow(txs, walletId = "all") {
  const flow = { borrowIn: 0, debtPay: 0, receivableOut: 0, receivableIn: 0, creditDown: 0, creditPay: 0 };
  for (const t of txs) {
    if (!isDebtTx(t)) continue;
    if (walletId !== "all" && t.walletId !== walletId) continue;
    if (debtOfTx(t)?.kind === "credit") {
      if (t.debtRole === "initial") flow.creditDown += t.amount;
      else if (t.debtRole === "payment") flow.creditPay += t.amount;
    }
    else if (t.debtRole === "initial" && t.type === "in") flow.borrowIn += t.amount;
    else if (t.debtRole === "payment" && t.type === "out") flow.debtPay += t.amount;
    else if (t.debtRole === "initial" && t.type === "out") flow.receivableOut += t.amount;
    else if (t.debtRole === "payment" && t.type === "in") flow.receivableIn += t.amount;
  }
  flow.net = flow.borrowIn + flow.receivableIn - flow.debtPay - flow.receivableOut
    - flow.creditDown - flow.creditPay;
  return flow;
}
function debtTxLabel(t) {
  if (!isDebtTx(t)) return t.type === "in" ? "Pemasukan" : t.type === "out" ? "Pengeluaran" : "Transfer";
  if (debtOfTx(t)?.kind === "credit")
    return t.debtRole === "initial" ? "Uang muka kredit" : "Cicilan kredit barang";
  if (t.debtRole === "initial") return t.type === "in" ? "Pinjaman masuk" : "Piutang keluar";
  return t.type === "out" ? "Bayar hutang" : "Piutang diterima";
}
const adminTotal = (txs, walletId = "all") => txs
  .filter(t => t.type === "transfer" && (walletId === "all" || t.walletId === walletId))
  .reduce((s, t) => s + (t.adminFee || 0), 0);
const expenseTotal = (txs, walletId = "all") => sumType(txs, "out") + adminTotal(txs, walletId);

/* ---------- navigasi ---------- */
const PAGES = [
  { id: "beranda", label: "Beranda", icon: "home" },
  { id: "riwayat", label: "Riwayat", icon: "receipt" },
  { id: "catat", label: "Catat", icon: "plus" },
  { id: "dompet", label: "Dompet", icon: "wallet" },
  { id: "hutang", label: "Hutang", icon: "handCoins" },
  { id: "laporan", label: "Laporan", icon: "chart" },
  { id: "profil", label: "Profil", icon: "user" },
];
let page = "beranda";
let resetCatatForm = true;
let catatPreset = { type: "out", editId: null };
let riwayatFilter = { type: "all", wallet: "all", q: "" };
let laporanState = { period: "month", wallet: "all", from: "", to: "" };
let chartState = { metric: "banding", days: 30 };

function renderNav() {
  $("#sideNav").innerHTML = PAGES.map(p =>
    `<button type="button" class="nav-item ${page===p.id?"active":""}" data-nav="${p.id}" ${page===p.id?'aria-current="page"':""}>${icon(p.icon)}${p.label}</button>`).join("");
  const bn = ["beranda", "riwayat", "catat", "hutang", "laporan"]
    .map(id => PAGES.find(p => p.id === id));
  $("#bottomNav").innerHTML = `<div class="bottom-nav-inner">` + bn.map(p => p.id === "catat"
    ? `<button type="button" class="bn-item ${page===p.id?"active":""}" data-nav="catat" aria-label="Catat transaksi"><span class="bn-catat" aria-hidden="true">${icon("plus")}</span>Catat</button>`
    : `<button type="button" class="bn-item ${page===p.id?"active":""}" data-nav="${p.id}"><span class="bn-ico" aria-hidden="true">${icon(p.icon)}</span>${p.label}</button>`).join("") + `</div>`;
  $$("[data-nav]").forEach(b => b.addEventListener("click", () => go(b.dataset.nav)));
  const unread = state.messages.filter(m => !m.read).length;
  const badge = $("#bellBadge");
  badge.hidden = unread === 0; badge.textContent = unread;
  $("#eyeBtn").innerHTML = icon(state.profile.hideAmounts ? "eyeOff" : "eye");
  $("#eyeBtn").setAttribute("aria-pressed", String(state.profile.hideAmounts));
  $("#avatarBtn").textContent = (state.profile.name || "H").trim().charAt(0).toUpperCase() || "H";
}
function go(p) {
  if (p === "catat") resetCatatForm = true;
  page = p; renderNav(); render();
  window.scrollTo({ top: 0 });
  tutorialOnNavigate(p);
}
function toast(msg, action) {
  const el = document.createElement("div");
  el.className = "toast";
  const span = document.createElement("span"); span.textContent = msg; el.appendChild(span);
  if (action) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "toast-action"; b.textContent = action.label;
    b.addEventListener("click", () => { action.fn(); el.remove(); });
    el.appendChild(b);
  }
  $("#toastRoot").appendChild(el);
  setTimeout(() => el.remove(), action ? 6000 : 2600);
}

/* ---------- komponen kecil ---------- */
function txRow(t) {
  const cat = categoryOf(t.categoryId);
  let txIcon = "repeat", bg = "#E2EDFF", title = t.title, amt, cls;
  if (t.type === "transfer") {
    title = t.title || `Transfer ${walletName(t.walletId)} → ${walletName(t.toWalletId)}`;
    amt = rp(t.amount); cls = "trc";
  } else {
    txIcon = debtOfTx(t)?.kind === "credit" ? "smartphone" : isDebtTx(t) ? "handCoins" : (cat?.icon || "receipt");
    bg = isDebtTx(t) ? "#FFE873" : (cat?.color || "#EEE");
    title = t.title || cat?.name || (t.type === "in" ? "Pemasukan" : "Pengeluaran");
    amt = (t.type === "in" ? "+" : "−") + rp(t.amount);
    cls = t.type === "in" ? "pos" : "neg";
  }
  const extras = [
    t.adminFee ? `admin ${rp(t.adminFee)}` : "",
    t.photos?.length ? `${t.photos.length} foto struk` : "",
    t.debtId ? (debtOfTx(t)?.kind === "credit" ? "terhubung kredit barang" : "terhubung hutang/piutang") : "",
  ].filter(Boolean).join(" · ");
  const sub = (t.type === "transfer"
    ? `${walletName(t.walletId)} → ${walletName(t.toWalletId)} · ${fmtTime(t.at)}`
    : `${isDebtTx(t) ? debtTxLabel(t) : (cat?.name || "Tanpa kategori")} · ${walletName(t.walletId)} · ${fmtTime(t.at)}`)
    + (extras ? ` · ${extras}` : "");
  return `<button type="button" class="tx-row" data-tx="${t.id}" aria-label="Ubah transaksi ${esc(title)}">
    <span class="tx-ico" style="background:${bg}" aria-hidden="true">${icon(txIcon)}</span>
    <span class="tx-main"><span class="tx-title">${esc(title)}</span><br><span class="muted small">${esc(sub)}</span></span>
    ${t.photos?.length ? `<span class="tx-photo-badge" aria-hidden="true">${icon("camera")}${t.photos.length}</span>` : ""}
    <span class="tx-amt ${cls}">${amt}${t.adminFee ? `<br><span class="muted small">-${rp(t.adminFee)}</span>` : ""}</span></button>`;
}
function bindTxRows(root = document) {
  $$("[data-tx]", root).forEach(b => b.addEventListener("click", () => {
    const t = state.transactions.find(x => x.id === b.dataset.tx);
    if (t?.debtId) { go("hutang"); toast("Transaksi ini terhubung ke hutang, piutang, atau kredit barang. Kelola dari halaman Hutang ya"); }
    else if (t) { catatPreset = { type: t.type, editId: t.id }; go("catat"); }
  }));
}

/* ---------- Beranda ---------- */
function viewBeranda() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthTx = txInRange(start, Date.now() + 864e5, "all");
  const income = sumType(monthTx, "in"), expense = expenseTotal(monthTx);
  const recent = [...state.transactions].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);
  const name = state.profile.name?.trim();
  const services = [
    ["in", "arrowDownLeft", "Pemasukan", "svc-in"], ["out", "arrowUpRight", "Pengeluaran", "svc-out"],
    ["transfer", "repeat", "Transfer", "svc-tr"], ["hutang", "handCoins", "Hutang", "svc-debt"],
    ["dompet", "wallet", "Dompet", "svc-wallet"], ["laporan", "chart", "Laporan", "svc-report"],
    ["riwayat", "receipt", "Riwayat", "svc-history"], ["kalkulator", "calculator", "Kalkulator", "svc-calc"],
  ];
  return `
  <div class="page-head">
    <div><h1>Halo${name ? ", " + esc(name) : ""} <span class="title-pop">${icon("sparkles")}</span></h1>
    <p class="sub">Yuk, catat uangmu hari ini.</p></div>
  </div>
  <section class="card balance-card" id="balanceCard" aria-label="Total saldo">
    <div class="balance-top"><div class="balance-label">TOTAL SALDO</div>
      <button type="button" class="eye-inline" id="eyeInline" aria-label="Sembunyikan atau tampilkan nominal">${icon(state.profile.hideAmounts ? "eyeOff" : "eye")}</button>
    </div>
    <div class="balance-amount" id="balanceAmount">${rp(totalBalance())}</div>
    <div class="balance-meta"><span>${esc((name || "PENGGUNA NATAKAS").toUpperCase())}</span><span>${state.wallets.length} DOMPET</span></div>
    ${sparklineHtml()}
    <div class="balance-strip" aria-label="Ringkasan ${monthLabel()}">
      <div><span>Pemasukan</span><strong>${rp(income)}</strong></div>
      <div><span>Pengeluaran</span><strong>${rp(expense)}</strong></div>
      <div><span>Selisih</span><strong>${rp(income - expense)}</strong></div>
    </div>
  </section>
  <section class="card service-card" aria-label="Menu layanan">
    <div class="section-head"><h2>Menu layanan</h2><span class="muted small">Ketuk untuk mulai</span></div>
    <div class="service-grid">
      ${services.map(([id, ic, label, cls]) => `<button type="button" class="service-item" data-service="${id}">
        <span class="service-ico ${cls}" aria-hidden="true">${icon(ic)}</span><span>${label}</span></button>`).join("")}
    </div>
  </section>
  <section aria-label="Dompet saya">
    <div class="section-head"><h2>Dompet saya</h2><button type="button" class="btn btn-sm" data-goto-dompet>Lihat semua</button></div>
    <div class="wallet-grid" id="walletChips">
      ${state.wallets.map(w => `<button type="button" class="wallet-chip" data-goto-dompet>
        <span class="wallet-name"><span class="wallet-dot" style="background:${w.color}"></span><span>${esc(w.name)}<br><span class="muted small">${esc(w.type)}</span></span></span>
        <strong>${rp(walletBalance(w.id))}</strong></button>`).join("")}
    </div>
  </section>
  <section class="card month-card" aria-label="Ringkasan bulan ini">
    <div class="section-head"><h2>${monthLabel()}</h2><span class="muted small">Transaksi biasa, tanpa hutang/piutang/kredit</span></div>
    <div class="metric-grid">
      <div class="metric metric-in"><span class="metric-label">${icon("arrowDownLeft")} Pemasukan</span><strong class="pos">${rp(income)}</strong></div>
      <div class="metric metric-out"><span class="metric-label">${icon("arrowUpRight")} Pengeluaran</span><strong class="neg">${rp(expense)}</strong></div>
      <div class="metric metric-net"><span class="metric-label">${icon("swap")} Selisih</span><strong class="${income-expense>=0?"pos":"neg"}">${rp(income - expense)}</strong></div>
    </div>
    ${budgetSummaryHtml(monthTx)}
  </section>
  ${dailyReminderHtml()}
  ${debtSummaryHtml()}
  ${backupReminderHtml()}
  <section class="card recent-card" aria-label="Transaksi terbaru">
    <div class="section-head"><h2>Transaksi terbaru</h2>
    <button type="button" class="btn btn-sm" data-goto-riwayat>Lihat semua</button></div>
    ${recent.length ? `<div class="tx-list">${recent.map(txRow).join("")}</div>` : `<div class="empty">Belum ada transaksi. Mulai catat sekarang!</div>`}
  </section>`;
}
function budgetSummaryHtml(monthTx) {
  const entries = Object.entries(state.budgets || {});
  if (!entries.length) return "";
  const spent = {};
  for (const t of monthTx) if (t.type === "out" && t.categoryId) spent[t.categoryId] = (spent[t.categoryId] || 0) + t.amount;
  const over = entries.filter(([id, limit]) => (spent[id] || 0) > limit);
  const near = entries.filter(([id, limit]) => (spent[id] || 0) <= limit && (spent[id] || 0) >= limit * 0.8);
  if (!over.length && !near.length)
    return `<p class="muted small icon-line" style="margin-top:.7rem">${icon("target")} Anggaran bulan ini aman.</p>`;
  return `<div style="margin-top:.7rem">${over.map(([id, limit]) =>
    `<p class="neg" style="font-weight:900">Anggaran ${esc(categoryOf(id)?.name || "kategori")} lewat: ${rp(spent[id] || 0)} dari ${rp(limit)}</p>`).join("")}
    ${near.map(([id, limit]) =>
    `<p style="font-weight:900">Anggaran ${esc(categoryOf(id)?.name || "kategori")} hampir habis: ${rp(spent[id] || 0)} dari ${rp(limit)}</p>`).join("")}</div>`;
}
function backupReminderHtml() {
  if (!state.transactions.length) return "";
  const last = state.profile.lastExportAt ? new Date(state.profile.lastExportAt).getTime() : 0;
  if (Date.now() - last < 30 * 864e5) return "";
  return `<div class="warn icon-line">${icon("database")} ${last ? "Cadangan datamu sudah lebih dari 30 hari." : "Kamu belum pernah mencadangkan data."}
    Ekspor JSON di menu Profil ya, biar data aman kalau HP/browser bermasalah.
    <button type="button" class="btn btn-sm" data-goto-profil style="margin-left:.5rem">Ke Profil</button></div>`;
}
function bindBeranda() {
  $("[data-reminder-catat]")?.addEventListener("click", () => { catatPreset = { type: "out", editId: null }; go("catat"); });
  $("[data-reminder-later]")?.addEventListener("click", () => {
    state.profile.reminderDismissedDay = jakartaDayKey(); save(); render(); });
  $("[data-goto-hutang]")?.addEventListener("click", () => go("hutang"));
  $("[data-goto-profil]")?.addEventListener("click", () => go("profil"));
  $("#eyeInline")?.addEventListener("click", toggleHide);
  $$("[data-service]").forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.service;
    if (["in", "out", "transfer"].includes(id)) { catatPreset = { type: id, editId: null }; go("catat"); }
    else if (id === "kalkulator") openCalculator();
    else go(id);
  }));
  $$("[data-goto-dompet]").forEach(b => b.addEventListener("click", () => go("dompet")));
  $("[data-goto-riwayat]")?.addEventListener("click", () => go("riwayat"));
  bindTxRows();
}
function toggleHide() {
  state.profile.hideAmounts = !state.profile.hideAmounts; save(); renderNav(); render();
}

/* ---------- dialog ---------- */
function openDialog(html, label) {
  $("#dialogRoot").innerHTML = `<div class="dialog-backdrop"><div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(label)}">${html}</div></div>`;
  const dlg = $(".dialog");
  dlg.querySelector("input,select,button")?.focus();
  $(".dialog-backdrop").addEventListener("click", e => { if (e.target.classList.contains("dialog-backdrop")) closeDialog(); });
  document.addEventListener("keydown", escClose);
  return dlg;
}
function escClose(e) { if (e.key === "Escape") closeDialog(); }
function closeDialog() { $("#dialogRoot").innerHTML = ""; document.removeEventListener("keydown", escClose); }
function confirmDialog(title, body, confirmLabel, onYes) {
  const dlg = openDialog(`<h2>${esc(title)}</h2><p>${esc(body)}</p>
    <div class="row-flex" style="margin-top:1rem">
      <button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
      <button type="button" class="btn btn-red" data-yes>${esc(confirmLabel)}</button></div>`, title);
  $("[data-no]", dlg).addEventListener("click", closeDialog);
  $("[data-yes]", dlg).addEventListener("click", () => { closeDialog(); onYes(); });
}

/* ---------- Catat ---------- */
let form = null;
function freshForm() {
  const edit = catatPreset.editId ? state.transactions.find(t => t.id === catatPreset.editId) : null;
  if (edit) return { ...edit, hasAdmin: !!edit.adminFee, adminFee: edit.adminFee || 0,
                     photos: [...(edit.photos || [])] };
  const type = catatPreset.type || "out";
  const lastWallet = state.wallets.find(w => w.id === state.profile.lastWalletId);
  const lastCatId = type === "in" ? state.profile.lastCategoryIn : state.profile.lastCategoryOut;
  return {
    id: null, type, amount: 0,
    walletId: lastWallet?.id || state.wallets[0]?.id,
    toWalletId: state.wallets.find(w => w.id !== (lastWallet?.id || state.wallets[0]?.id))?.id || state.wallets[0]?.id,
    categoryId: state.categories.find(c => c.id === lastCatId && c.type === (type === "in" ? "in" : "out"))?.id
      || state.categories.find(c => c.type === (type === "in" ? "in" : "out"))?.id || null,
    title: "", at: new Date().toISOString(), hasAdmin: false, adminFee: 0, photos: [],
  };
}
function viewCatat() {
  if (resetCatatForm || !form) { form = freshForm(); resetCatatForm = false; }
  const editing = !!form.id;
  return `
  <h1>${editing ? "Ubah Transaksi" : "Catat Transaksi"}</h1>
  <p class="sub">Pilih jenis, isi nominal, simpan. Selesai.</p>
  <div class="card">
    <div class="seg" role="group" aria-label="Jenis transaksi" id="typeSeg">
      <button type="button" data-type="out">${icon("arrowUpRight")} Pengeluaran</button>
      <button type="button" data-type="in">${icon("arrowDownLeft")} Pemasukan</button>
      <button type="button" data-type="transfer">${icon("repeat")} Transfer</button>
    </div>
    <div class="field">
      <label for="amountInput">Nominal (Rp)</label>
      <div class="amount-wrap">
        <input class="input amount-input" id="amountInput" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${fmtRibuan(form.amount)}" aria-label="Nominal rupiah">
        <button type="button" class="btn calc-open" id="calcBtn" aria-label="Buka kalkulator" title="Kalkulator">${icon("calculator")}</button>
      </div>
      <div class="chips" aria-label="Nominal cepat">
        ${[5000,10000,20000,50000,100000].map(v => `<button type="button" class="chip" data-add="${v}">+${v/1000}rb</button>`).join("")}
        <button type="button" class="chip" data-set="0">Hapus</button>
      </div>
    </div>
    <div id="walletArea"></div>
    <div id="adminArea"></div>
    <div id="categoryArea"></div>
    <h2 style="margin-top:1.2rem">Detail (opsional)</h2>
    <div class="field">
      <label for="titleInput">Judul / catatan</label>
      <input class="input" id="titleInput" type="text" placeholder="mis. Makan siang di warteg" value="${esc(form.title)}">
    </div>
    <div class="field">
      <label>Foto struk <span class="muted small">(bisa beberapa, untuk struk panjang)</span></label>
      <div id="photoArea"></div>
    </div>
    <div class="field">
      <label for="timeInput">Waktu</label>
      <div class="row-flex"><span id="timeLabel" style="font-weight:900">${fmtDateTime(form.at)}</span>
      <button type="button" class="btn btn-sm" id="timeToggle">Ubah</button></div>
      <input class="input" id="timeInput" type="datetime-local" value="${toLocalInput(form.at)}" hidden style="margin-top:.6rem">
    </div>
    <button type="button" class="btn btn-primary btn-block" id="saveTx" disabled>Simpan transaksi</button>
    ${editing ? `<button type="button" class="btn btn-block" id="deleteTx" style="margin-top:.7rem;color:var(--red)">${icon("trash")} Hapus transaksi</button>` : ""}
  </div>`;
}
function walletOptions(selected) {
  return state.wallets.map(w =>
    `<option value="${w.id}" ${w.id===selected?"selected":""}>${esc(w.name)} · ${rp(walletBalance(w.id))}</option>`).join("");
}
function renderCatatParts() {
  $$("#typeSeg button").forEach(b => {
    b.className = b.dataset.type === form.type
      ? (form.type === "out" ? "active-out" : form.type === "in" ? "active-in" : "active-tr") : "";
    b.setAttribute("aria-pressed", String(b.dataset.type === form.type));
  });
  const wa = $("#walletArea");
  if (form.type === "transfer") {
    wa.innerHTML = `
      ${state.wallets.length < 2 ? `<div class="warn">Butuh minimal 2 dompet untuk transfer. Tambahkan dompet lain dulu di menu Dompet.</div>` : ""}
      <div class="grid-2">
        <div class="field"><label for="fromWallet">Dari dompet</label>
          <select class="input" id="fromWallet">${walletOptions(form.walletId)}</select></div>
        <div class="field"><label for="toWallet">Ke dompet</label>
          <select class="input" id="toWallet">${walletOptions(form.toWalletId)}</select></div>
      </div>
      <button type="button" class="btn btn-sm" id="swapWallet" style="margin-bottom:1rem">${icon("swap")} Tukar dompet</button>`;
    $("#fromWallet").addEventListener("change", e => { form.walletId = e.target.value; validateCatat(); });
    $("#toWallet").addEventListener("change", e => { form.toWalletId = e.target.value; validateCatat(); });
    $("#swapWallet").addEventListener("click", () => {
      [form.walletId, form.toWalletId] = [form.toWalletId, form.walletId]; renderCatatParts();
    });
  } else {
    wa.innerHTML = `<div class="field"><label for="walletSel">${form.type === "in" ? "Ke dompet" : "Dari dompet"}</label>
      <select class="input" id="walletSel">${walletOptions(form.walletId)}</select></div>`;
    $("#walletSel").addEventListener("change", e => { form.walletId = e.target.value; validateCatat(); });
  }
  renderAdminArea();
  renderPhotoArea();
  const ca = $("#categoryArea");
  if (form.type === "transfer") { ca.innerHTML = ""; }
  else {
    const cats = state.categories.filter(c => c.type === form.type);
    if (!cats.some(c => c.id === form.categoryId)) form.categoryId = cats[0]?.id || null;
    ca.innerHTML = `<div class="field"><div class="row-flex"><label style="margin:0">Kategori</label>
      <span class="spacer"></span><button type="button" class="btn btn-sm" id="manageCat">Kelola</button></div>
      <div class="cat-grid" style="margin-top:.6rem" id="catGrid">
        ${cats.length ? cats.map(c => `<button type="button" class="cat-chip ${c.id===form.categoryId?"active":""}" data-cat="${c.id}" aria-pressed="${c.id===form.categoryId}">
          <span class="cat-ico" style="background:${c.color}" aria-hidden="true">${icon(c.icon)}</span>${esc(c.name)}</button>`).join("")
        : `<span class="muted">Belum ada kategori. Tekan Kelola untuk menambah.</span>`}
      </div></div>`;
    $$("#catGrid [data-cat]").forEach(b => b.addEventListener("click", () => {
      form.categoryId = b.dataset.cat; renderCatatParts(); tutorialNotify("category");
    }));
    $("#manageCat").addEventListener("click", () => openCategoryManager(form.type));
  }
  validateCatat();
}
function validateCatat() {
  const btn = $("#saveTx"); if (!btn) return;
  const ok = Math.round(form.amount) >= 1 && form.walletId &&
    (form.type !== "transfer" || (state.wallets.length >= 2 && form.toWalletId && form.toWalletId !== form.walletId)) &&
    (form.type !== "transfer" || !form.hasAdmin || Math.round(form.adminFee) >= 1);
  btn.disabled = !ok;
}
function bindCatat() {
  renderCatatParts();
  $$("#typeSeg button").forEach(b => b.addEventListener("click", () => {
    form.type = b.dataset.type; renderCatatParts(); tutorialNotify("type");
  }));
  const amt = $("#amountInput");
  amt.addEventListener("input", () => {
    form.amount = parseNominal(amt.value);
    amt.value = fmtRibuan(form.amount);
    validateCatat(); tutorialNotify("amount");
  });
  $$("[data-add]").forEach(b => b.addEventListener("click", () => {
    form.amount = parseNominal(amt.value) + Number(b.dataset.add);
    amt.value = fmtRibuan(form.amount); validateCatat(); tutorialNotify("amount");
  }));
  $$("[data-set]").forEach(b => b.addEventListener("click", () => {
    form.amount = Number(b.dataset.set);
    amt.value = fmtRibuan(form.amount); validateCatat(); tutorialNotify("amount");
  }));
  $("#calcBtn")?.addEventListener("click", () => openCalculator(v => {
    form.amount = v; amt.value = fmtRibuan(v); validateCatat(); tutorialNotify("amount");
  }));
  $("#titleInput").addEventListener("input", e => form.title = e.target.value);
  $("#timeToggle").addEventListener("click", () => { $("#timeInput").hidden = !$("#timeInput").hidden; });
  $("#timeInput").addEventListener("change", e => {
    if (e.target.value) { form.at = new Date(e.target.value).toISOString(); $("#timeLabel").textContent = fmtDateTime(form.at); }
  });
  $("#saveTx").addEventListener("click", saveTx);
  $("#deleteTx")?.addEventListener("click", () => confirmDialog(
    "Hapus transaksi?", "Transaksi ini akan dihapus dan saldo dompet terkoreksi otomatis.", "Ya, hapus",
    () => {
      const removed = state.transactions.find(t => t.id === form.id);
      state.transactions = state.transactions.filter(t => t.id !== form.id);
      save(); catatPreset = { type: "out", editId: null }; go("riwayat");
      toast("Transaksi dihapus", { label: "Urungkan", fn: () => {
        if (removed) { state.transactions.push(removed); save(); render(); toast("Transaksi dikembalikan"); }
      }});
    }));
}
function saveTx() {
  const bal = walletBalance(form.walletId);
  const totalOut = Math.round(form.amount) + (form.type === "transfer" && form.hasAdmin ? Math.round(form.adminFee) : 0);
  const needConfirm = !form.id && form.type !== "in" && totalOut > bal;
  if (needConfirm) {
    confirmDialog("Saldo tidak cukup?",
      `Saldo ${walletName(form.walletId)} sekarang ${rpPlain(bal)}, lebih kecil dari total keluar ${rpPlain(totalOut)}. Saldo akan jadi minus. Tetap simpan?`,
      "Ya, tetap simpan", () => doSaveTx());
    return;
  }
  doSaveTx();
}
function doSaveTx() {
  const data = {
    id: form.id || uid(), type: form.type, amount: Math.round(form.amount),
    walletId: form.walletId, toWalletId: form.type === "transfer" ? form.toWalletId : null,
    categoryId: form.type === "transfer" ? null : form.categoryId,
    adminFee: form.type === "transfer" && form.hasAdmin ? Math.round(form.adminFee) : 0,
    photos: safePhotos(form.photos), debtId: form.debtId || null, debtRole: form.debtRole || null,
    title: form.title.trim(), at: form.at,
  };
  if (form.id) state.transactions = state.transactions.map(t => t.id === form.id ? data : t);
  else state.transactions.push(data);
  state.profile.lastWalletId = data.walletId;
  if (data.type === "out") state.profile.lastCategoryOut = data.categoryId || "";
  if (data.type === "in") state.profile.lastCategoryIn = data.categoryId || "";
  const savedOk = save();
  if (storageNearFull()) toast("Penyimpanan hampir penuh. Ekspor cadangan JSON dan kurangi foto struk ya.");
  else toast(form.id ? "Transaksi diperbarui" : "Transaksi tersimpan");
  if (!savedOk) return;
  const wasNew = !form.id;
  catatPreset = { type: "out", editId: null };
  go("beranda");
  if (wasNew) tutorialNotify("saved");
}

/* kelola kategori */
function openCategoryManager(initialTab = "out") {
  let tab = initialTab, color = COLORS[0], iconKey = CAT_ICONS[0], editingId = null;
  const dlg = openDialog(`<h2>Kelola kategori</h2>
    <div class="seg" role="group" aria-label="Jenis kategori">
      <button type="button" data-tab="out">Pengeluaran</button>
      <button type="button" data-tab="in">Pemasukan</button>
    </div>
    <div class="field"><label for="catName">Nama kategori baru</label>
      <input class="input" id="catName" type="text" placeholder="mis. Makan, Gaji, Transport"></div>
    <p class="muted small" id="catEditNote" hidden></p>
    <div class="field"><label>Pilih warna</label><div class="color-row" id="catColors">
      ${COLORS.map(c => `<button type="button" class="swatch" data-color="${c}" style="background:${c}" aria-label="Pilih warna ${c}"></button>`).join("")}
    </div></div>
    <div class="field"><label>Pilih ikon</label><div class="icon-row" id="catIcons">
      ${CAT_ICONS.map(i => `<button type="button" class="icon-pick" data-icon="${i}" aria-label="Pilih ikon ${i}">${icon(i)}</button>`).join("")}
    </div></div>
    <div class="row-flex"><button type="button" class="btn btn-primary" id="addCat" style="flex:1">Tambah</button>
    <button type="button" class="btn" id="cancelEditCat" hidden>Batal ubah</button></div>
    <div id="catList" style="margin-top:1.1rem"></div>
    <button type="button" class="btn btn-block" id="closeCat" style="margin-top:.8rem">Tutup</button>`, "Kelola kategori");
  function draw() {
    $$("[data-tab]", dlg).forEach(b => b.className = b.dataset.tab === tab ? "active" : "");
    $$("#catColors .swatch", dlg).forEach(b => b.classList.toggle("active", b.dataset.color === color));
    $$("#catIcons .icon-pick", dlg).forEach(b => b.classList.toggle("active", b.dataset.icon === iconKey));
    const cats = state.categories.filter(c => c.type === tab);
    $("#catList", dlg).innerHTML = cats.length ? cats.map(c => `
      <div class="row-flex" style="margin-bottom:.55rem">
        <span class="cat-ico" style="background:${c.color}" aria-hidden="true">${icon(c.icon)}</span>
        <strong>${esc(c.name)}</strong><span class="spacer"></span>
        <button type="button" class="btn btn-sm" data-edit-cat="${c.id}" aria-label="Ubah kategori ${esc(c.name)}">Ubah</button>
        <button type="button" class="btn btn-sm" data-del-cat="${c.id}" aria-label="Hapus kategori ${esc(c.name)}">Hapus</button>
      </div>`).join("")
      : `<p class="muted">Belum ada kategori ${tab === "out" ? "pengeluaran" : "pemasukan"}. Tambahkan di atas.</p>`;
    $$("[data-edit-cat]", dlg).forEach(b => b.addEventListener("click", () => {
      const cat = state.categories.find(c => c.id === b.dataset.editCat);
      if (!cat) return;
      editingId = cat.id; color = cat.color; iconKey = cat.icon;
      $("#catName", dlg).value = cat.name;
      $("#addCat", dlg).textContent = "Simpan perubahan";
      $("#cancelEditCat", dlg).hidden = false;
      const note = $("#catEditNote", dlg);
      note.hidden = false;
      note.textContent = `Mengubah kategori "${cat.name}". Transaksi lama ikut memakai nama, warna, dan ikon baru.`;
      draw(); $("#catName", dlg).focus();
    }));
    $$("[data-del-cat]", dlg).forEach(b => b.addEventListener("click", () => {
      const cat = state.categories.find(c => c.id === b.dataset.delCat);
      const used = state.transactions.filter(t => t.categoryId === b.dataset.delCat).length;
      confirmDialog("Hapus kategori?",
        `Kategori "${cat?.name || ""}" akan dihapus.${used ? ` ${used} transaksi akan jadi Tanpa kategori, nominalnya tidak berubah.` : ""}`,
        "Ya, hapus", () => {
          state.categories = state.categories.filter(c => c.id !== b.dataset.delCat);
          if (state.budgets) delete state.budgets[b.dataset.delCat];
          save(); openCategoryManager(tab); if (page === "catat") renderCatatParts();
        });
    }));
  }
  const resetCatForm = () => {
    editingId = null; $("#catName", dlg).value = "";
    $("#addCat", dlg).textContent = "Tambah";
    $("#cancelEditCat", dlg).hidden = true;
    $("#catEditNote", dlg).hidden = true;
  };
  $$("[data-tab]", dlg).forEach(b => b.addEventListener("click", () => {
    tab = b.dataset.tab; resetCatForm(); draw();
  }));
  $$("#catColors .swatch", dlg).forEach(b => b.addEventListener("click", () => { color = b.dataset.color; draw(); }));
  $$("#catIcons .icon-pick", dlg).forEach(b => b.addEventListener("click", () => { iconKey = b.dataset.icon; draw(); }));
  $("#cancelEditCat", dlg).addEventListener("click", () => { resetCatForm(); draw(); });
  $("#addCat", dlg).addEventListener("click", () => {
    const name = $("#catName", dlg).value.trim();
    if (!name) { toast("Isi nama kategori dulu ya"); return; }
    if (state.categories.some(c => c.id !== editingId && c.type === tab && c.name.toLowerCase() === name.toLowerCase())) {
      toast("Kategori dengan nama itu sudah ada"); return; }
    if (editingId) {
      const cat = state.categories.find(c => c.id === editingId);
      if (cat) Object.assign(cat, { name, icon: iconKey, color });
      save(); resetCatForm(); draw();
      if (page === "catat") renderCatatParts();
      toast("Kategori diperbarui");
      return;
    }
    state.categories.push({ id: uid(), name, icon: iconKey, color, type: tab });
    save(); $("#catName", dlg).value = ""; draw();
    if (page === "catat") renderCatatParts();
    toast("Kategori ditambah");
  });
  $("#closeCat", dlg).addEventListener("click", closeDialog);
  draw();
}


/* ---------- biaya admin & foto struk ---------- */
function renderAdminArea() {
  const area = $("#adminArea"); if (!area) return;
  if (form.type !== "transfer") { area.innerHTML = ""; return; }
  area.innerHTML = `<div class="admin-box">
    <div class="row-flex"><div style="flex:1"><strong class="icon-line">${icon("receipt")} Ada biaya admin?</strong><br>
      <span class="muted small">Untuk transfer atau top up e-wallet. Biaya admin tercatat terpisah dan mengurangi dompet asal.</span></div>
      <label class="switch"><input type="checkbox" id="adminToggle" ${form.hasAdmin ? "checked" : ""} aria-label="Ada biaya admin"><span class="track"></span></label></div>
    ${form.hasAdmin ? `<div class="field" style="margin:.9rem 0 0"><label for="adminInput">Biaya admin (Rp)</label>
      <input class="input" id="adminInput" type="text" inputmode="numeric" placeholder="mis. 2.500" value="${fmtRibuan(form.adminFee)}">
      <p class="muted small">Total keluar dari ${esc(walletName(form.walletId))}: <strong>${rp((form.amount || 0) + (form.adminFee || 0))}</strong>.
      Dompet tujuan menerima ${rp(form.amount || 0)}.</p></div>` : ""}
  </div>`;
  $("#adminToggle").addEventListener("change", e => {
    form.hasAdmin = e.target.checked;
    if (!form.hasAdmin) form.adminFee = 0;
    renderAdminArea(); validateCatat();
  });
  const input = $("#adminInput");
  input?.addEventListener("input", () => {
    form.adminFee = parseNominal(input.value);
    input.value = fmtRibuan(form.adminFee);
    validateCatat();
  });
  input?.addEventListener("change", renderAdminArea);
}
function renderPhotoArea() {
  const area = $("#photoArea"); if (!area) return;
  const photos = form.photos || [];
  area.innerHTML = `
    ${photos.length ? `<div class="photo-grid">${photos.map((src, i) => `
      <div class="photo-thumb">
        <button type="button" class="photo-open" data-photo-open="${i}" aria-label="Lihat foto struk ${i + 1}">
          <img src="${src}" alt="Foto struk ${i + 1}"></button>
        <button type="button" class="photo-del" data-photo-del="${i}" aria-label="Hapus foto struk ${i + 1}">${icon("x")}</button>
        <span class="photo-num">${i + 1}</span>
      </div>`).join("")}</div>` : `<p class="muted small">Belum ada foto. Struk panjang boleh difoto beberapa bagian, urut dari atas ke bawah.</p>`}
    <div class="row-flex" style="margin-top:.7rem">
      <label class="btn btn-sm" for="photoCamera">${icon("camera")} Kamera</label>
      <input type="file" id="photoCamera" accept="image/*" capture="environment" hidden>
      <label class="btn btn-sm" for="photoGallery">${icon("image")} Galeri</label>
      <input type="file" id="photoGallery" accept="image/*" multiple hidden>
      <span class="muted small">${photos.length}/8 foto · tersimpan di HP ini saja</span>
    </div>
    ${storageNearFull() ? `<p class="neg small" style="font-weight:900;margin-top:.6rem">Penyimpanan hampir penuh. Ekspor cadangan JSON dulu, dan pertimbangkan menghapus foto lama.</p>` : ""}`;
  const onFiles = async e => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length) return;
    if ((form.photos || []).length + files.length > 8) { toast("Maksimal 8 foto dalam satu transaksi ya"); return; }
    toast("Memproses foto struk...");
    try {
      for (const file of files) form.photos.push(await compressPhoto(file));
      renderPhotoArea();
      toast(`${files.length} foto struk ditambah`);
    } catch { toast("Foto tidak bisa diproses. Coba foto lain ya."); }
  };
  $("#photoCamera").addEventListener("change", onFiles);
  $("#photoGallery").addEventListener("change", onFiles);
  $$("[data-photo-del]", area).forEach(b => b.addEventListener("click", () => {
    form.photos.splice(Number(b.dataset.photoDel), 1); renderPhotoArea();
  }));
  $$("[data-photo-open]", area).forEach(b => b.addEventListener("click", () =>
    openPhotoViewer(form.photos, Number(b.dataset.photoOpen))));
}
function compressPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("bukan gambar"));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let maxSide = 1280, quality = 0.72, out = "";
        for (let attempt = 0; attempt < 6; attempt++) {
          const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          out = canvas.toDataURL("image/jpeg", quality);
          if (out.length <= 420000) break;
          quality = Math.max(0.42, quality - 0.1); maxSide = Math.round(maxSide * 0.82);
        }
        URL.revokeObjectURL(url);
        if (!safePhoto(out)) reject(new Error("foto terlalu besar")); else resolve(out);
      } catch (err) { URL.revokeObjectURL(url); reject(err); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("gagal membaca foto")); };
    img.src = url;
  });
}
function openPhotoViewer(photos, start = 0) {
  const dlg = openDialog(`<h2 class="icon-line">${icon("camera")} Foto struk</h2>
    <p class="muted small">Geser ke bawah untuk melihat semua bagian struk.</p>
    <div class="photo-viewer">${photos.map((src, i) =>
      `<figure><img src="${src}" alt="Foto struk bagian ${i + 1}"><figcaption>Bagian ${i + 1} dari ${photos.length}</figcaption></figure>`).join("")}</div>
    <button type="button" class="btn btn-block" id="photoClose" style="margin-top:1rem">Tutup</button>`, "Foto struk");
  $("#photoClose", dlg).addEventListener("click", closeDialog);
  requestAnimationFrame(() => dlg.querySelectorAll("figure")[start]?.scrollIntoView({ block: "start" }));
}

/* ---------- Riwayat ---------- */
function viewRiwayat() {
  let txs = [...state.transactions].sort((a, b) => new Date(b.at) - new Date(a.at));
  if (riwayatFilter.type !== "all") txs = txs.filter(t => t.type === riwayatFilter.type);
  if (riwayatFilter.wallet !== "all")
    txs = txs.filter(t => t.walletId === riwayatFilter.wallet || t.toWalletId === riwayatFilter.wallet);
  const q = riwayatFilter.q.trim().toLowerCase();
  if (q) txs = txs.filter(t => [t.title, categoryOf(t.categoryId)?.name, walletName(t.walletId),
    t.toWalletId ? walletName(t.toWalletId) : "", String(t.amount), String(t.adminFee || ""),
    t.adminFee ? "biaya admin" : "", t.photos?.length ? "foto struk" : "",
    isDebtTx(t) ? `hutang piutang ${debtTxLabel(t)}` : ""]
    .join(" ").toLowerCase().includes(q));
  let html = `<h1>Riwayat</h1><p class="sub">Semua transaksi kamu, terbaru di atas. Ketuk untuk mengubah.</p>
    <div class="field"><label for="riwayatSearch">Cari transaksi</label>
      <input class="input" id="riwayatSearch" type="search" placeholder="mis. makan, gaji, DANA, 50000" value="${esc(riwayatFilter.q)}"></div>
    <div class="chips" role="group" aria-label="Filter jenis">
      ${[["all","Semua"],["in","Pemasukan"],["out","Pengeluaran"],["transfer","Transfer"]]
        .map(([v,l]) => `<button type="button" class="chip ${riwayatFilter.type===v?"active":""}" data-rf="${v}">${l}</button>`).join("")}
    </div>
    <div class="field"><label for="riwayatWallet">Dompet</label>
      <select class="input" id="riwayatWallet">
        <option value="all" ${riwayatFilter.wallet==="all"?"selected":""}>Semua dompet</option>
        ${state.wallets.map(w => `<option value="${w.id}" ${riwayatFilter.wallet===w.id?"selected":""}>${esc(w.name)}</option>`).join("")}
      </select></div>
    <div id="riwayatList">`;
  if (!txs.length) html += `<div class="card empty">Belum ada transaksi untuk filter ini.</div>`;
  let lastDay = "";
  for (const t of txs) {
    const k = dayKey(t.at);
    if (k !== lastDay) {
      const dayTx = txs.filter(x => dayKey(x.at) === k);
      const wf = riwayatFilter.wallet;
      const din = wf === "all" ? sumType(dayTx, "in") : dayTx.reduce((sum, t) =>
        sum + (!isDebtTx(t) && t.type === "in" && t.walletId === wf ? t.amount :
               t.type === "transfer" && t.toWalletId === wf ? t.amount : 0), 0);
      const dout = wf === "all" ? expenseTotal(dayTx) : dayTx.reduce((sum, t) =>
        sum + (!isDebtTx(t) && t.type === "out" && t.walletId === wf ? t.amount :
               t.type === "transfer" && t.walletId === wf ? t.amount + (t.adminFee || 0) : 0), 0);
      const dflow = debtFlow(dayTx, wf);
      html += `<div class="tx-group"><span>${dayLabel(t.at)}</span><span class="spacer"></span>
        <span class="pos">${din ? "+" + rp(din) : ""}</span>
        <span class="neg">${dout ? "−" + rp(dout) : ""}</span>
        ${dflow.net ? `<span class="debt-day-total">Hutang/piutang/kredit ${dflow.net > 0 ? "+" : "−"}${rp(Math.abs(dflow.net))}</span>` : ""}</div>`;
      lastDay = k;
    }
    html += txRow(t);
  }
  return html + `</div>`;
}
function bindRiwayat() {
  $$("[data-rf]").forEach(b => b.addEventListener("click", () => { riwayatFilter.type = b.dataset.rf; render(); }));
  $("#riwayatWallet").addEventListener("change", e => { riwayatFilter.wallet = e.target.value; render(); });
  $("#riwayatSearch").addEventListener("input", e => {
    riwayatFilter.q = e.target.value;
    const pos = e.target.selectionStart; render();
    const input = $("#riwayatSearch"); input.focus(); input.setSelectionRange(pos, pos);
  });
  bindTxRows();
}

/* ---------- Dompet ---------- */
function viewDompet() {
  return `<h1>Dompet</h1><p class="sub">Kelola semua sumber uangmu di satu tempat.</p>
  <section class="card balance-card" aria-label="Total semua dompet">
    <div class="balance-label">TOTAL SEMUA DOMPET</div>
    <div class="balance-amount">${rp(totalBalance())}</div>
  </section>
  ${state.wallets.map(w => `<div class="card" style="padding:1rem 1.2rem">
    <div class="row-flex">
      <span class="wallet-dot" style="background:${w.color};width:22px;height:22px"></span>
      <div><strong style="font-size:1.1rem">${esc(w.name)}</strong><br><span class="muted small">${esc(w.type)}</span></div>
      <span class="spacer"></span><strong style="font-size:1.15rem">${rp(walletBalance(w.id))}</strong>
    </div>
    <div class="row-flex" style="margin-top:.8rem">
      <button type="button" class="btn btn-sm" data-edit-wallet="${w.id}">Ubah</button>
      <button type="button" class="btn btn-sm" data-del-wallet="${w.id}" style="color:var(--red)">Hapus</button>
    </div></div>`).join("")}
  <button type="button" class="btn btn-primary btn-block" id="addWallet">${icon("plus")} Tambah dompet</button>
  <section class="card" style="margin-top:1.1rem" aria-label="Target tabungan">
    <div class="row-flex"><h2 class="icon-line" style="margin:0">${icon("target")} Target tabungan</h2><span class="spacer"></span>
      <button type="button" class="btn btn-sm" id="addGoal">${icon("plus")} Target</button></div>
    ${state.goals.length ? state.goals.map(g => {
      const pct = Math.min(100, Math.round(g.saved / g.target * 100));
      return `<div style="margin-top:1rem">
        <div class="cat-report-head"><span class="icon-line">${icon(g.icon)} ${esc(g.name)}</span>
          <span>${rp(g.saved)} / ${rp(g.target)} · ${pct}%</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, pct)}%;background:var(--green)"></div></div>
        <div class="row-flex" style="margin-top:.5rem">
          <button type="button" class="btn btn-sm" data-goal-add="${g.id}">${icon("plus")} Nabung</button>
          <button type="button" class="btn btn-sm" data-goal-del="${g.id}" style="color:var(--red)">Hapus</button>
          ${g.saved >= g.target ? `<strong class="pos">Tercapai!</strong>` : `<span class="muted small">Kurang ${rp(g.target - g.saved)} lagi</span>`}
        </div></div>`;
    }).join("") : `<p class="muted" style="margin-top:.6rem">Belum ada target. Bikin target, misalnya buat HP baru atau dana darurat, lalu nabung sedikit-sedikit.</p>`}
  </section>`;
}
function bindDompet() {
  $("#addWallet").addEventListener("click", () => openWalletDialog(null));
  $("#addGoal").addEventListener("click", openGoalDialog);
  $$("[data-goal-add]").forEach(b => b.addEventListener("click", () => {
    const g = state.goals.find(x => x.id === b.dataset.goalAdd);
    const dlg = openDialog(`<h2>Nabung ke ${esc(g.name)}</h2>
      <div class="field"><label for="goalAmt">Nominal (Rp)</label>
        <input class="input amount-input" id="goalAmt" type="text" inputmode="numeric" placeholder="0"></div>
      <div class="row-flex"><button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-yes>Simpan</button></div>`, "Nabung");
    const amt = $("#goalAmt", dlg);
    amt.addEventListener("input", () => amt.value = fmtRibuan(parseNominal(amt.value)));
    $("[data-no]", dlg).addEventListener("click", closeDialog);
    $("[data-yes]", dlg).addEventListener("click", () => {
      const v = parseNominal(amt.value);
      if (!v) { toast("Isi nominal dulu ya"); return; }
      g.saved += v; save(); closeDialog(); render();
      toast(g.saved >= g.target ? "Target tercapai!" : "Tabungan bertambah");
    });
  }));
  $$("[data-goal-del]").forEach(b => b.addEventListener("click", () => {
    const g = state.goals.find(x => x.id === b.dataset.goalDel);
    confirmDialog("Hapus target?", `Target "${g.name}" akan dihapus. Catatan transaksi dan saldo dompet tidak berubah.`,
      "Ya, hapus", () => { state.goals = state.goals.filter(x => x.id !== g.id); save(); render(); });
  }));
  $$("[data-edit-wallet]").forEach(b => b.addEventListener("click", () =>
    openWalletDialog(state.wallets.find(w => w.id === b.dataset.editWallet))));
  $$("[data-del-wallet]").forEach(b => b.addEventListener("click", () => {
    const w = state.wallets.find(x => x.id === b.dataset.delWallet);
    const used = state.transactions.some(t => t.walletId === w.id || t.toWalletId === w.id);
    if (used) { toast("Dompet ini punya transaksi, jadi tidak bisa dihapus"); return; }
    const usedRef = (state.debts || []).some(d => d.walletId === w.id ||
        (d.payments || []).some(x => x.walletId === w.id)) ||
      (state.recurring || []).some(r => r.walletId === w.id);
    if (usedRef) { toast("Dompet ini dipakai hutang/piutang/kredit atau transaksi berulang, jadi tidak bisa dihapus"); return; }
    if (state.wallets.length <= 1) { toast("Minimal harus ada 1 dompet"); return; }
    confirmDialog("Hapus dompet?", `Dompet "${w.name}" akan dihapus permanen.`, "Ya, hapus", () => {
      state.wallets = state.wallets.filter(x => x.id !== w.id);
      save(); toast("Dompet dihapus"); render();
    });
  }));
}
function openWalletDialog(wallet) {
  let type = wallet?.type || "Cash", color = wallet?.color || COLORS[0];
  const dlg = openDialog(`<h2>${wallet ? "Ubah dompet" : "Tambah dompet"}</h2>
    <div class="field"><label>Jenis dompet</label>
      <div class="seg" role="group" aria-label="Jenis dompet" id="wTypeSeg">
        ${Object.keys(WALLET_PRESETS).map(t => `<button type="button" data-wtype="${t}">${t}</button>`).join("")}
      </div></div>
    <div class="field"><label>Pilihan cepat</label><div class="chips" id="wPresets"></div></div>
    <div class="field"><label for="wName">Nama dompet</label>
      <input class="input" id="wName" type="text" placeholder="mis. BCA, DANA, Tunai" value="${esc(wallet?.name || "")}"></div>
    <div class="field"><label for="wInitial">Saldo awal (Rp)</label>
      <input class="input" id="wInitial" type="text" inputmode="numeric" placeholder="0"
        value="${wallet ? fmtRibuan(wallet.initial || 0) : ""}">
      ${wallet ? `<p class="muted small">Mengubah saldo awal langsung mengubah saldo dompet ini, tanpa membuat transaksi.</p>` : ""}</div>
    <div class="field"><label>Warna</label><div class="color-row" id="wColors">
      ${COLORS.map(c => `<button type="button" class="swatch" data-color="${c}" style="background:${c}" aria-label="Pilih warna ${c}"></button>`).join("")}
    </div></div>
    <div class="row-flex"><button type="button" class="btn" id="wCancel">Batal</button><span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="wSave" disabled>${wallet ? "Simpan perubahan" : "Simpan dompet"}</button></div>`,
    wallet ? "Ubah dompet" : "Tambah dompet");
  function draw() {
    $$("#wTypeSeg button", dlg).forEach(b => b.className = b.dataset.wtype === type ? "active" : "");
    $("#wPresets", dlg).innerHTML = WALLET_PRESETS[type].map(p =>
      `<button type="button" class="chip" data-preset="${esc(p)}">${esc(p)}</button>`).join("");
    $$("#wPresets [data-preset]", dlg).forEach(b => b.addEventListener("click", () => {
      if (b.dataset.preset !== "Lainnya") $("#wName", dlg).value = b.dataset.preset;
      else $("#wName", dlg).value = "";
      validate();
    }));
    $$("#wColors .swatch", dlg).forEach(b => b.classList.toggle("active", b.dataset.color === color));
  }
  function validate() { $("#wSave", dlg).disabled = !$("#wName", dlg).value.trim(); }
  $$("#wTypeSeg button", dlg).forEach(b => b.addEventListener("click", () => { type = b.dataset.wtype; draw(); }));
  $$("#wColors .swatch", dlg).forEach(b => b.addEventListener("click", () => { color = b.dataset.color; draw(); }));
  $("#wName", dlg).addEventListener("input", validate);
  $("#wCancel", dlg).addEventListener("click", closeDialog);
  $("#wSave", dlg).addEventListener("click", () => {
    const name = $("#wName", dlg).value.trim();
    if (state.wallets.some(w => w.id !== wallet?.id && w.name.toLowerCase() === name.toLowerCase())) {
      toast("Dompet dengan nama itu sudah ada"); return; }
    const initial = parseNominal($("#wInitial", dlg).value);
    if (wallet) Object.assign(wallet, { name, type, color, initial });
    else state.wallets.push({ id: uid(), name, type, color, initial });
    save(); closeDialog(); toast("Dompet tersimpan"); render();
  });
  draw(); validate();
}

function openGoalDialog() {
  let iconKey = "target";
  const dlg = openDialog(`<h2>Target tabungan baru</h2>
    <div class="field"><label for="goalName">Nama target</label>
      <input class="input" id="goalName" type="text" placeholder="mis. HP baru, Dana darurat, Liburan"></div>
    <div class="field"><label for="goalTarget">Target nominal (Rp)</label>
      <input class="input amount-input" id="goalTarget" type="text" inputmode="numeric" placeholder="0"></div>
    <div class="field"><label>Pilih ikon</label><div class="icon-row" id="goalIcons">
      ${GOAL_ICONS.map(i =>
        `<button type="button" class="icon-pick" data-icon="${i}" aria-label="Pilih ikon ${i}">${icon(i)}</button>`).join("")}
    </div></div>
    <div class="row-flex"><button type="button" class="btn" id="goalCancel">Batal</button><span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="goalSave">Simpan target</button></div>`, "Target tabungan baru");
  const draw = () => $$("#goalIcons .icon-pick", dlg).forEach(b =>
    b.classList.toggle("active", b.dataset.icon === iconKey));
  $$("#goalIcons .icon-pick", dlg).forEach(b => b.addEventListener("click", () => { iconKey = b.dataset.icon; draw(); }));
  const target = $("#goalTarget", dlg);
  target.addEventListener("input", () => target.value = fmtRibuan(parseNominal(target.value)));
  $("#goalCancel", dlg).addEventListener("click", closeDialog);
  $("#goalSave", dlg).addEventListener("click", () => {
    const name = $("#goalName", dlg).value.trim(), value = parseNominal(target.value);
    if (!name || !value) { toast("Isi nama dan target nominal dulu ya"); return; }
    state.goals.push({ id: uid(), name, icon: iconKey, target: value, saved: 0 });
    save(); closeDialog(); render(); toast("Target dibuat");
  });
  draw();
}


/* ---------- hutang, piutang & kredit barang ---------- */
const debtPaid = d => (d.payments || []).reduce((sum, x) => sum + x.amount, 0);
const debtRemaining = d => Math.max(0, d.amount - debtPaid(d));
const debtKindLabel = d => d.kind === "credit" ? "kredit barang" : d.kind === "debt" ? "hutang" : "piutang";
const creditPaidCount = d => {
  if (d.kind !== "credit" || !d.installmentAmount) return (d.payments || []).length;
  return Math.min(d.installmentCount || 0, Math.floor(debtPaid(d) / d.installmentAmount));
};
function creditDueDate(d, installmentIndex) {
  const start = new Date(d.at);
  const base = new Date(start.getFullYear(), start.getMonth() + installmentIndex + 1, 1);
  const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  base.setDate(Math.min(d.dueDay || start.getDate(), lastDay));
  base.setHours(23, 59, 0, 0);
  return base;
}
function creditNextDue(d) {
  if (d.kind !== "credit" || debtRemaining(d) <= 0) return null;
  return creditDueDate(d, Math.min(creditPaidCount(d), Math.max(0, (d.installmentCount || 1) - 1)));
}
const debtStatus = d => {
  if (debtRemaining(d) <= 0) return "Lunas";
  const due = d.kind === "credit" ? creditNextDue(d) : (d.dueAt ? new Date(d.dueAt) : null);
  return due && due.getTime() < Date.now() ? "Lewat jatuh tempo" : "Belum lunas";
};
function debtTotals() {
  const active = (state.debts || []).filter(d => debtRemaining(d) > 0);
  const sumKind = kind => active.filter(d => d.kind === kind)
    .reduce((sum, d) => sum + debtRemaining(d), 0);
  return { owe: sumKind("debt"), owed: sumKind("receivable"), credit: sumKind("credit") };
}
function debtSummaryHtml() {
  const { owe, owed, credit } = debtTotals();
  return `<section class="card debt-summary" aria-label="Ringkasan hutang, piutang, dan kredit barang">
    <div class="section-head"><h2 class="icon-line">${icon("handCoins")} Hutang, piutang & kredit</h2>
      <button type="button" class="btn btn-sm" data-goto-hutang>Buka halaman</button></div>
    <div class="debt-balance-grid debt-balance-grid-3">
      <div class="debt-balance debt-owe"><span>Sisa hutang</span><strong class="neg">${rp(owe)}</strong></div>
      <div class="debt-balance debt-credit"><span>Sisa kredit barang</span><strong class="neg">${rp(credit)}</strong></div>
      <div class="debt-balance debt-owed"><span>Sisa piutang</span><strong class="pos">${rp(owed)}</strong></div>
    </div>
    <p class="muted small debt-note" style="margin:.75rem 0 0">Terpisah dari pemasukan dan pengeluaran. Kelola cicilannya di halaman Hutang.</p>
  </section>`;
}
function debtCardHtml(d) {
  const paid = debtPaid(d), remain = debtRemaining(d), status = debtStatus(d);
  const isCredit = d.kind === "credit";
  const totalForProgress = isCredit && d.totalPrice ? d.totalPrice : d.amount;
  const doneForProgress = isCredit ? (d.downPayment || 0) + paid : paid;
  const pct = Math.min(100, Math.round(doneForProgress / Math.max(1, totalForProgress) * 100));
  const title = isCredit ? d.itemName : `${d.kind === "debt" ? "Hutang ke" : "Piutang dari"} ${d.person}`;
  const nextDue = creditNextDue(d);
  const paidCount = creditPaidCount(d);
  const meta = isCredit
    ? `${d.seller ? esc(d.seller) + " · " : ""}mulai ${fmtDate(d.at)}${nextDue ? ` · cicilan berikutnya jatuh tempo ${fmtDate(nextDue.toISOString())}` : ""}${d.note ? ` · ${esc(d.note)}` : ""}`
    : `${fmtDate(d.at)}${d.dueAt ? ` · jatuh tempo ${fmtDate(d.dueAt)}` : ""}${d.note ? ` · ${esc(d.note)}` : ""}`;
  return `<section class="card debt-card ${remain <= 0 ? "debt-done" : ""}" aria-label="${esc(debtKindLabel(d))} ${esc(title)}">
    <div class="row-flex">
      <span class="tx-ico" style="background:${isCredit ? "var(--blue-bg)" : d.kind === "debt" ? "var(--red-bg)" : "var(--green-bg)"}">${icon(isCredit ? "smartphone" : "handCoins")}</span>
      <div style="flex:1;min-width:0"><strong style="font-size:1.12rem">${esc(title)}</strong><br>
        <span class="muted small">${meta}</span></div>
      <span class="status-pill ${remain <= 0 ? "status-done" : status === "Lewat jatuh tempo" ? "status-late" : ""}">${status}</span>
    </div>
    ${isCredit ? `<div class="credit-meta-grid" aria-label="Rincian kredit ${esc(d.itemName)}">
      <div><span>Harga barang</span><strong>${rp(d.totalPrice)}</strong></div>
      <div><span>Uang muka</span><strong>${rp(d.downPayment)}</strong></div>
      <div><span>Cicilan</span><strong>${paidCount} dari ${d.installmentCount} kali</strong></div>
      <div><span>Per cicilan</span><strong>${rp(d.installmentAmount)}</strong></div>
    </div>` : ""}
    <div class="cat-report-head" style="margin-top:1rem">
      <span>${isCredit ? `Sudah terbayar ${rp(doneForProgress)}` : `Sudah ${d.kind === "debt" ? "dibayar" : "diterima"} ${rp(paid)}`}</span>
      <span>Sisa ${rp(remain)}${isCredit ? ` dari cicilan ${rp(d.amount)}` : ` dari ${rp(d.amount)}`}</span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, pct)}%;background:${remain <= 0 ? "var(--green)" : "var(--yellow)"}"></div></div>
    ${d.payments.length ? `<div class="debt-payments"><strong>Riwayat ${isCredit ? "cicilan" : "pembayaran"}</strong>${[...d.payments].sort((a,b) => new Date(b.at)-new Date(a.at)).map(x => `
      <div class="row-flex"><span class="muted small">${fmtDateTime(x.at)}${x.txId ? ` · ${esc(walletName(x.walletId))}` : " · tanpa gerak dompet"}${x.note ? ` · ${esc(x.note)}` : ""}</span>
        <span class="spacer"></span><strong>${rp(x.amount)}</strong>
        <button type="button" class="btn btn-sm" data-del-payment="${d.id}:${x.id}" aria-label="Hapus cicilan ${rp(x.amount)}">Hapus</button></div>`).join("")}</div>` : ""}
    <div class="row-flex" style="margin-top:.9rem">
      ${remain > 0 ? `<button type="button" class="btn btn-primary btn-sm" data-pay-debt="${d.id}">${icon("banknote")} ${d.kind === "receivable" ? "Terima cicilan" : "Bayar cicilan"}</button>
      <button type="button" class="btn btn-sm" data-payoff-debt="${d.id}">${icon("check")} Bayar lunas</button>` : ""}
      <button type="button" class="btn btn-sm" data-del-debt="${d.id}" style="color:var(--red)">Hapus catatan</button>
    </div>
  </section>`;
}
function viewHutang() {
  const all = [...(state.debts || [])].sort((a, b) =>
    (debtRemaining(a) > 0 ? 0 : 1) - (debtRemaining(b) > 0 ? 0 : 1) ||
    new Date(b.at) - new Date(a.at));
  const { owe, owed, credit } = debtTotals();
  const section = (kind, title, emptyText) => {
    const list = all.filter(d => d.kind === kind);
    return `<section aria-label="${title}"><div class="section-head"><h2>${title}</h2>
      <span class="muted small">${list.filter(d => debtRemaining(d) > 0).length} aktif</span></div>
      ${list.length ? list.map(debtCardHtml).join("") : `<div class="card empty">${emptyText}</div>`}</section>`;
  };
  return `<h1>Hutang, Piutang & Kredit</h1>
  <p class="sub">Halaman sendiri buat hutang, piutang, dan cicilan barang. Tidak tercampur pemasukan dan pengeluaran.</p>
  <div class="debt-totals debt-totals-3">
    <section class="card" style="margin:0"><div class="muted small">Sisa hutangmu</div>
      <div class="neg debt-total-num">${rp(owe)}</div></section>
    <section class="card" style="margin:0"><div class="muted small">Sisa kredit barang</div>
      <div class="neg debt-total-num">${rp(credit)}</div></section>
    <section class="card" style="margin:0"><div class="muted small">Sisa piutangmu</div>
      <div class="pos debt-total-num">${rp(owed)}</div></section>
  </div>
  <div class="debt-actions" style="margin:1.1rem 0">
    <button type="button" class="btn btn-primary" id="addCredit">${icon("smartphone")} Kredit barang</button>
    <button type="button" class="btn" id="addDebt">${icon("plus")} Catat hutang</button>
    <button type="button" class="btn" id="addReceivable">${icon("plus")} Catat piutang</button>
  </div>
  <div class="warn icon-line">${icon("smartphone")} <span><strong>Beli HP nyicil?</strong> Catat sebagai Kredit barang: harga barang, uang muka, jumlah cicilan, dan nominal per cicilan. Sisa cicilannya jadi hutang kredit, terpisah dari hutang biasa.</span></div>
  ${section("credit", "Kredit barang", "Belum ada kredit barang. Misalnya beli HP online nyicil, catat di tombol Kredit barang ya.")}
  ${section("debt", "Hutang", "Belum ada hutang.")}
  ${section("receivable", "Piutang", "Belum ada piutang.")}`;
}
function bindHutang() {
  $("#addCredit").addEventListener("click", openCreditDialog);
  $("#addDebt").addEventListener("click", () => openDebtDialog("debt"));
  $("#addReceivable").addEventListener("click", () => openDebtDialog("receivable"));
  $$("[data-pay-debt]").forEach(b => b.addEventListener("click", () =>
    openDebtPaymentDialog(state.debts.find(d => d.id === b.dataset.payDebt), false)));
  $$("[data-payoff-debt]").forEach(b => b.addEventListener("click", () =>
    openDebtPaymentDialog(state.debts.find(d => d.id === b.dataset.payoffDebt), true)));
  $$("[data-del-payment]").forEach(b => b.addEventListener("click", () => {
    const [debtId, paymentId] = b.dataset.delPayment.split(":");
    const d = state.debts.find(x => x.id === debtId);
    const pay = d?.payments.find(x => x.id === paymentId);
    if (!d || !pay) return;
    confirmDialog("Hapus cicilan?", `Cicilan ${rpPlain(pay.amount)} akan dihapus, sisa ${debtKindLabel(d)} bertambah lagi, dan transaksi dompetnya ikut dihapus.`,
      "Ya, hapus", () => {
        d.payments = d.payments.filter(x => x.id !== paymentId);
        if (pay.txId) state.transactions = state.transactions.filter(t => t.id !== pay.txId);
        save(); render(); toast("Cicilan dihapus");
      });
  }));
  $$("[data-del-debt]").forEach(b => b.addEventListener("click", () => {
    const d = state.debts.find(x => x.id === b.dataset.delDebt);
    if (!d) return;
    confirmDialog("Hapus catatan?", `Catatan ${debtKindLabel(d)} ${d.kind === "credit" ? d.itemName : d.person} beserta transaksi terhubungnya akan dihapus, saldo dompet terkoreksi.`,
      "Ya, hapus", () => {
        const txIds = new Set([d.initialTxId, ...d.payments.map(x => x.txId)].filter(Boolean));
        state.transactions = state.transactions.filter(t => !txIds.has(t.id));
        state.debts = state.debts.filter(x => x.id !== d.id);
        save(); render(); toast("Catatan dihapus");
      });
  }));
}
function openDebtDialog(kind) {
  const isDebt = kind === "debt";
  const dlg = openDialog(`<h2 class="icon-line">${icon("handCoins")} ${isDebt ? "Catat hutang" : "Catat piutang"}</h2>
    <div class="field"><label for="debtPerson">${isDebt ? "Hutang ke siapa?" : "Siapa yang berhutang ke kamu?"}</label>
      <input class="input" id="debtPerson" type="text" placeholder="Nama orang"></div>
    <div class="field"><label for="debtAmount">Nominal (Rp)</label>
      <input class="input amount-input" id="debtAmount" type="text" inputmode="numeric" placeholder="0"></div>
    <div class="grid-2">
      <div class="field"><label for="debtDate">Tanggal</label>
        <input class="input" id="debtDate" type="date" value="${dayKey(new Date().toISOString())}"></div>
      <div class="field"><label for="debtDue">Jatuh tempo (boleh kosong)</label>
        <input class="input" id="debtDue" type="date"></div>
    </div>
    <div class="field"><label for="debtWallet">Dompet</label>
      <select class="input" id="debtWallet">${walletOptions(state.profile.lastWalletId || state.wallets[0]?.id)}</select></div>
    <div class="admin-box"><label class="check-line">
      <input type="checkbox" id="debtMoveMoney" checked>
      <span>${isDebt ? "Uang pinjamannya masuk ke dompet ini" : "Uang yang dipinjamkan keluar dari dompet ini"}
      <br><span class="muted small">Hilangkan centang kalau ini hutang/piutang lama yang uangnya sudah tidak bergerak sekarang, supaya saldo tidak dobel.</span></span></label></div>
    <div class="field" style="margin-top:1rem"><label for="debtNote">Catatan (boleh kosong)</label>
      <input class="input" id="debtNote" type="text" placeholder="mis. buat servis motor"></div>
    <div class="row-flex"><button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-yes>Simpan</button></div>`, isDebt ? "Catat hutang" : "Catat piutang");
  const amt = $("#debtAmount", dlg);
  amt.addEventListener("input", () => amt.value = fmtRibuan(parseNominal(amt.value)));
  $("[data-no]", dlg).addEventListener("click", closeDialog);
  $("[data-yes]", dlg).addEventListener("click", () => {
    const person = $("#debtPerson", dlg).value.trim(), amount = parseNominal(amt.value);
    if (!person || !amount) { toast("Isi nama dan nominal dulu ya"); return; }
    const at = new Date(($("#debtDate", dlg).value || dayKey(new Date().toISOString())) + "T12:00:00").toISOString();
    const dueVal = $("#debtDue", dlg).value;
    const walletId = $("#debtWallet", dlg).value;
    const debt = { id: uid(), kind, person, amount, at,
      dueAt: dueVal ? new Date(dueVal + "T23:59:00").toISOString() : "",
      note: $("#debtNote", dlg).value.trim(), walletId, initialTxId: null, payments: [] };
    if ($("#debtMoveMoney", dlg).checked) {
      const tx = { id: uid(), type: isDebt ? "in" : "out", amount, walletId, toWalletId: null,
        categoryId: null, adminFee: 0, photos: [], debtId: debt.id, debtRole: "initial",
        title: isDebt ? `Pinjaman dari ${person}` : `Pinjaman ke ${person}`, at };
      debt.initialTxId = tx.id; state.transactions.push(tx);
    }
    state.debts.push(debt); save(); closeDialog(); render();
    toast(isDebt ? "Hutang tercatat" : "Piutang tercatat");
  });
}
function openCreditDialog() {
  const today = dayKey(new Date().toISOString());
  const dlg = openDialog(`<h2 class="icon-line">${icon("smartphone")} Kredit barang</h2>
    <p class="muted">Buat beli barang nyicil, misalnya HP online. Uang muka dan cicilan tercatat terpisah dari pengeluaran biasa.</p>
    <div class="field"><label for="creditItem">Nama barang</label>
      <input class="input" id="creditItem" type="text" placeholder="mis. HP Redmi Note 13"></div>
    <div class="field"><label for="creditSeller">Toko / platform (boleh kosong)</label>
      <input class="input" id="creditSeller" type="text" placeholder="mis. Shopee, Tokopedia, Kredivo"></div>
    <div class="grid-2">
      <div class="field"><label for="creditPrice">Harga total barang (Rp)</label>
        <input class="input amount-input" id="creditPrice" type="text" inputmode="numeric" placeholder="3.000.000"></div>
      <div class="field"><label for="creditDown">Uang muka / DP (Rp)</label>
        <input class="input amount-input" id="creditDown" type="text" inputmode="numeric" placeholder="500.000"></div>
    </div>
    <div class="grid-2">
      <div class="field"><label for="creditCount">Jumlah cicilan (kali)</label>
        <input class="input" id="creditCount" type="number" inputmode="numeric" min="1" max="120" value="10"></div>
      <div class="field"><label for="creditInstallment">Nominal per cicilan (Rp)</label>
        <input class="input amount-input" id="creditInstallment" type="text" inputmode="numeric" placeholder="250.000"></div>
    </div>
    <p class="muted small">Nominal per cicilan terisi otomatis dari harga dikurangi uang muka, tapi boleh kamu ubah kalau ada bunga atau biaya layanan.</p>
    <div class="admin-box" id="creditPreview" aria-live="polite"></div>
    <div class="grid-2">
      <div class="field"><label for="creditDate">Tanggal mulai kredit</label>
        <input class="input" id="creditDate" type="date" value="${today}"></div>
      <div class="field"><label for="creditDueDay">Jatuh tempo tiap bulan tanggal</label>
        <input class="input" id="creditDueDay" type="number" inputmode="numeric" min="1" max="31" value="${new Date().getDate()}"></div>
    </div>
    <div class="field"><label for="creditWallet">Dompet pembayaran</label>
      <select class="input" id="creditWallet">${walletOptions(state.profile.lastWalletId || state.wallets[0]?.id)}</select></div>
    <div class="admin-box">
      <label class="check-line"><input type="checkbox" id="creditDownMove" checked>
        <span>Uang muka mengurangi dompet ini sekarang
        <br><span class="muted small">Hilangkan centang kalau uang muka sudah dibayar sebelum ini dan saldomu sudah benar.</span></span></label>
      <label class="check-line" style="margin-top:.8rem"><input type="checkbox" id="creditPayMove" checked>
        <span>Tiap cicilan mengurangi dompet saat dibayar
        <br><span class="muted small">Hilangkan centang kalau cicilan hanya mau dicatat progresnya tanpa mengubah saldo.</span></span></label>
    </div>
    <div class="field" style="margin-top:1rem"><label for="creditNote">Catatan (boleh kosong)</label>
      <input class="input" id="creditNote" type="text" placeholder="mis. tenor 10 bulan, tanpa bunga"></div>
    <div class="row-flex"><button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-yes>Simpan kredit</button></div>`, "Kredit barang");
  const priceEl = $("#creditPrice", dlg), downEl = $("#creditDown", dlg);
  const countEl = $("#creditCount", dlg), instEl = $("#creditInstallment", dlg);
  let installmentTouched = false;
  const values = () => ({
    price: parseNominal(priceEl.value), down: parseNominal(downEl.value),
    count: Math.min(120, Math.max(0, Math.round(Number(countEl.value) || 0))),
    installment: parseNominal(instEl.value),
  });
  const preview = () => {
    const v = values();
    const financed = v.count * v.installment;
    const totalPay = v.down + financed;
    const diff = totalPay - v.price;
    $("#creditPreview", dlg).innerHTML = v.price && v.count && v.installment
      ? `<strong>Ringkasan:</strong> sisa yang dicicil ${rpPlain(financed)} (${v.count} kali ${rpPlain(v.installment)}). Total dibayar ${rpPlain(totalPay)}${diff > 0 ? `, selisih ${rpPlain(diff)} dari harga barang (bunga/biaya)` : diff < 0 ? `, lebih rendah ${rpPlain(-diff)} dari harga barang` : ", sama persis dengan harga barang"}.`
      : "Isi harga, uang muka, dan jumlah cicilan, ringkasannya muncul di sini.";
  };
  const autoInstallment = () => {
    if (installmentTouched) return;
    const v = values();
    const rest = Math.max(0, v.price - v.down);
    instEl.value = v.count && rest ? fmtRibuan(Math.ceil(rest / v.count)) : "";
  };
  [priceEl, downEl].forEach(el => el.addEventListener("input", () => {
    el.value = fmtRibuan(parseNominal(el.value)); autoInstallment(); preview();
  }));
  countEl.addEventListener("input", () => { autoInstallment(); preview(); });
  instEl.addEventListener("input", () => {
    installmentTouched = true;
    instEl.value = fmtRibuan(parseNominal(instEl.value)); preview();
  });
  preview();
  $("[data-no]", dlg).addEventListener("click", closeDialog);
  $("[data-yes]", dlg).addEventListener("click", () => {
    const itemName = $("#creditItem", dlg).value.trim();
    const v = values();
    if (!itemName || !v.price) { toast("Isi nama barang dan harga total dulu ya"); return; }
    if (v.down >= v.price) { toast("Uang muka harus lebih kecil dari harga barang, kalau sama berarti bukan kredit"); return; }
    if (!v.count || !v.installment) { toast("Isi jumlah cicilan dan nominal per cicilan dulu ya"); return; }
    const dueDay = Math.min(31, Math.max(1, Math.round(Number($("#creditDueDay", dlg).value) || 1)));
    const at = new Date(($("#creditDate", dlg).value || today) + "T12:00:00").toISOString();
    const walletId = $("#creditWallet", dlg).value;
    const credit = { id: uid(), kind: "credit", person: itemName, itemName,
      seller: $("#creditSeller", dlg).value.trim(), totalPrice: v.price, downPayment: v.down,
      installmentCount: v.count, installmentAmount: v.installment, dueDay,
      payFromWallet: $("#creditPayMove", dlg).checked,
      amount: v.count * v.installment, at, dueAt: "",
      note: $("#creditNote", dlg).value.trim(), walletId, initialTxId: null, payments: [] };
    if (v.down > 0 && $("#creditDownMove", dlg).checked) {
      const tx = { id: uid(), type: "out", amount: v.down, walletId, toWalletId: null,
        categoryId: null, adminFee: 0, photos: [], debtId: credit.id, debtRole: "initial",
        title: `Uang muka ${itemName}`, at };
      credit.initialTxId = tx.id; state.transactions.push(tx);
    }
    state.debts.push(credit); save(); closeDialog(); render();
    toast("Kredit barang tercatat");
  });
}
function openDebtPaymentDialog(d, payoff) {
  if (!d) return;
  const remain = debtRemaining(d), isReceivable = d.kind === "receivable", isCredit = d.kind === "credit";
  const nextInstallment = isCredit ? Math.min(d.installmentCount || 1, creditPaidCount(d) + 1) : 0;
  const suggested = payoff ? remain : Math.min(remain, isCredit ? (d.installmentAmount || remain) : 0);
  const heading = payoff ? "Bayar lunas" : isReceivable ? "Terima cicilan" : "Bayar cicilan";
  const subject = isCredit
    ? `Kredit <strong>${esc(d.itemName)}</strong>${payoff ? "" : `, cicilan ke-${nextInstallment} dari ${d.installmentCount}`}`
    : `${isReceivable ? "Piutang dari" : "Hutang ke"} <strong>${esc(d.person)}</strong>`;
  const dlg = openDialog(`<h2 class="icon-line">${icon("banknote")} ${heading}</h2>
    <p class="muted">${subject}. Sisa ${rp(remain)} dari ${rp(d.amount)}.</p>
    <div class="field"><label for="payAmount">Nominal ${payoff ? "pelunasan" : "cicilan"} (Rp)</label>
      <input class="input amount-input" id="payAmount" type="text" inputmode="numeric" value="${fmtRibuan(suggested)}" ${payoff ? "readonly" : ""}></div>
    <div class="field"><label for="payWallet">${isReceivable ? "Masuk ke dompet" : "Bayar dari dompet"}</label>
      <select class="input" id="payWallet">${walletOptions(d.walletId || state.wallets[0]?.id)}</select></div>
    ${isCredit ? `<div class="admin-box"><label class="check-line">
      <input type="checkbox" id="payMoveMoney" ${d.payFromWallet === false ? "" : "checked"}>
      <span>Cicilan ini mengurangi dompet di atas
      <br><span class="muted small">Hilangkan centang kalau hanya mencatat progres cicilan tanpa mengubah saldo.</span></span></label></div>` : ""}
    <div class="field"><label for="payDate">Tanggal</label>
      <input class="input" id="payDate" type="date" value="${dayKey(new Date().toISOString())}"></div>
    <div class="field"><label for="payNote">Catatan (boleh kosong)</label>
      <input class="input" id="payNote" type="text" placeholder="mis. cicilan pertama"></div>
    <div class="row-flex"><button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
      <button type="button" class="btn btn-primary" data-yes>Simpan</button></div>`, heading);
  const amt = $("#payAmount", dlg);
  amt.addEventListener("input", () => amt.value = fmtRibuan(parseNominal(amt.value)));
  $("[data-no]", dlg).addEventListener("click", closeDialog);
  $("[data-yes]", dlg).addEventListener("click", () => {
    const amount = payoff ? remain : parseNominal(amt.value);
    if (!amount) { toast("Isi nominal cicilan dulu ya"); return; }
    if (amount > remain) { toast(`Nominal melebihi sisa ${rpPlain(remain)}`); return; }
    const walletId = $("#payWallet", dlg).value;
    const at = new Date(($("#payDate", dlg).value || dayKey(new Date().toISOString())) + "T12:00:00").toISOString();
    const moveMoney = !isCredit || $("#payMoveMoney", dlg).checked;
    let tx = null;
    if (moveMoney) {
      tx = { id: uid(), type: isReceivable ? "in" : "out", amount, walletId, toWalletId: null,
        categoryId: null, adminFee: 0, photos: [], debtId: d.id, debtRole: "payment",
        title: isCredit ? `Cicilan ${d.itemName}` : isReceivable ? `Terima piutang dari ${d.person}` : `Bayar hutang ke ${d.person}`, at };
      state.transactions.push(tx);
    }
    d.payments.push({ id: uid(), amount, at, walletId, txId: tx?.id || null,
      note: $("#payNote", dlg).value.trim() });
    save(); closeDialog(); render();
    toast(debtRemaining(d) <= 0 ? "Lunas. Mantap!" : "Cicilan tercatat");
  });
}

/* ---------- Laporan ---------- */
function laporanRange() {
  const now = new Date();
  if (laporanState.period === "month")
    return [new Date(now.getFullYear(), now.getMonth(), 1).getTime(), now.getTime() + 864e5];
  if (laporanState.period === "30d") return [Date.now() - 30 * 864e5, Date.now() + 864e5];
  if (laporanState.period === "year")
    return [new Date(now.getFullYear(), 0, 1).getTime(), now.getTime() + 864e5];
  const from = laporanState.from ? new Date(laporanState.from + "T00:00:00").getTime() : 0;
  const to = laporanState.to ? new Date(laporanState.to + "T23:59:59").getTime() : Date.now() + 864e5;
  return [from, to];
}
function laporanData() {
  const [from, to] = laporanRange();
  const txs = txInRange(from, to, laporanState.wallet)
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  const perCat = type => {
    const map = new Map();
    for (const t of txs.filter(t => t.type === type && !isDebtTx(t))) {
      const cat = categoryOf(t.categoryId);
      const key = cat?.id || "tanpa-kategori";
      const cur = map.get(key) || { name: cat?.name || "Tanpa kategori", icon: cat?.icon || "receipt", color: cat?.color || "#EEE", total: 0 };
      cur.total += t.amount; map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => b.total - a.total);
  };
  const admin = adminTotal(txs, laporanState.wallet);
  const outCats = perCat("out");
  if (admin > 0) outCats.push({ name: "Biaya admin", icon: "receipt", color: "#F2C49B", total: admin });
  outCats.sort((a, b) => b.total - a.total);
  return { txs, income: sumType(txs, "in"), expense: sumType(txs, "out") + admin, admin,
           debt: debtFlow(txs, laporanState.wallet), outCats, inCats: perCat("in") };
}
function catBars(list, total, color) {
  if (!list.length) return "";
  return list.map(c => `<div class="cat-report">
    <div class="cat-report-head"><span class="icon-line">${icon(c.icon)} ${esc(c.name)}</span>
      <span>${rp(c.total)} <span class="muted small">${total ? Math.round(c.total / total * 100) : 0}%</span></span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${total ? Math.max(3, c.total/total*100) : 0}%;background:${c.color || color}"></div></div>
  </div>`).join("");
}
function viewLaporan() {
  const d = laporanData();
  const periods = [["month","Bulan ini"],["30d","30 hari"],["year","Tahun ini"],["custom","Custom"]];
  return `<h1>Laporan</h1><p class="sub">Ringkasan arus kas kamu.</p>
  <div class="seg" role="group" aria-label="Periode laporan" id="periodSeg">
    ${periods.map(([v,l]) => `<button type="button" data-period="${v}" class="${laporanState.period===v?"active":""}">${l}</button>`).join("")}
  </div>
  ${laporanState.period === "custom" ? `<div class="grid-2">
    <div class="field"><label for="fromDate">Dari tanggal</label>
      <input class="input" id="fromDate" type="date" value="${laporanState.from}"></div>
    <div class="field"><label for="toDate">Sampai tanggal</label>
      <input class="input" id="toDate" type="date" value="${laporanState.to}"></div></div>` : ""}
  <div class="field"><label for="laporanWallet">Dompet</label>
    <select class="input" id="laporanWallet">
      <option value="all" ${laporanState.wallet==="all"?"selected":""}>Semua dompet</option>
      ${state.wallets.map(w => `<option value="${w.id}" ${laporanState.wallet===w.id?"selected":""}>${esc(w.name)}</option>`).join("")}
    </select></div>
  <div class="row-flex" style="margin-bottom:1.1rem">
    <button type="button" class="btn" id="exportCsv">${icon("download")} CSV</button>
    <button type="button" class="btn" id="exportPdf">${icon("download")} PDF</button>
  </div>
  <div class="grid-3" id="laporanSummary" style="margin-bottom:1.1rem">
    <div class="card" style="margin:0"><div class="muted small">Pemasukan</div>
      <div class="pos" style="font-size:1.25rem;font-weight:900">${rp(d.income)}</div></div>
    <div class="card" style="margin:0"><div class="muted small">Pengeluaran</div>
      <div class="neg" style="font-size:1.25rem;font-weight:900">${rp(d.expense)}</div></div>
    <div class="card" style="margin:0"><div class="muted small">Selisih</div>
      <div class="trc" style="font-size:1.25rem;font-weight:900">${rp(d.income - d.expense)}</div></div>
  </div>
  ${traderChartHtml()}
  <section class="card debt-report" aria-label="Hutang dan piutang pada periode ini">
    <div class="section-head"><h2 class="icon-line">${icon("handCoins")} Hutang, piutang & kredit barang</h2>
      <span class="muted small">Tidak masuk pemasukan/pengeluaran di atas</span></div>
    <div class="debt-flow-grid">
      <div><span>Pinjaman masuk</span><strong>${rp(d.debt.borrowIn)}</strong></div>
      <div><span>Bayar hutang</span><strong>${rp(d.debt.debtPay)}</strong></div>
      <div><span>Piutang keluar</span><strong>${rp(d.debt.receivableOut)}</strong></div>
      <div><span>Piutang diterima</span><strong>${rp(d.debt.receivableIn)}</strong></div>
      <div><span>Uang muka kredit</span><strong>${rp(d.debt.creditDown)}</strong></div>
      <div><span>Cicilan kredit barang</span><strong>${rp(d.debt.creditPay)}</strong></div>
    </div>
  </section>
  <section class="card" aria-label="Per kategori">
    <h2>Per kategori</h2>
    ${d.txs.length ? `
      ${d.outCats.length ? `<h3>Pengeluaran</h3>${catBars(d.outCats, d.expense, "var(--red)")}` : ""}
      ${d.inCats.length ? `<h3>Pemasukan</h3>${catBars(d.inCats, d.income, "var(--green)")}` : ""}
      ${d.admin ? `<p class="muted small">Biaya admin transfer/top up pada periode ini: <strong>${rp(d.admin)}</strong>, sudah termasuk pengeluaran.</p>` : ""}
      ${!d.outCats.length && !d.inCats.length ? `<p class="muted">Tidak ada pemasukan atau pengeluaran biasa pada periode ini.</p>` : ""}`
    : `<div class="empty">Belum ada transaksi pada periode ini.</div>`}
  </section>
  <section class="card" aria-label="Grafik 6 bulan terakhir">
    <h2>6 bulan terakhir</h2>
    <p class="muted small"><span class="legend-dot legend-in"></span> Pemasukan &nbsp; <span class="legend-dot legend-out"></span> Pengeluaran</p>
    ${chart6MonthsHtml()}
  </section>
  <section class="card" aria-label="Anggaran bulan ini">
    <div class="row-flex"><h2 class="icon-line" style="margin:0">${icon("target")} Anggaran bulan ini</h2><span class="spacer"></span>
      <button type="button" class="btn btn-sm" id="manageBudget">Atur</button></div>
    ${budgetListHtml()}
  </section>`;
}
function chart6MonthsHtml() {
  const now = new Date(), months = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1).getTime() - 1;
    const txs = txInRange(start.getTime(), Math.min(end, Date.now() + 864e5), laporanState.wallet);
    months.push({ label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(start),
                  income: sumType(txs, "in"), expense: expenseTotal(txs, laporanState.wallet) });
  }
  const max = Math.max(1, ...months.flatMap(m => [m.income, m.expense]));
  return `<div class="chart6">${months.map(m => `<div class="chart-col">
      <div class="chart-bars">
        <div class="chart-bar chart-in" style="height:${Math.max(2, m.income / max * 100)}%" title="Pemasukan ${rpPlain(m.income)}"></div>
        <div class="chart-bar chart-out" style="height:${Math.max(2, m.expense / max * 100)}%" title="Pengeluaran ${rpPlain(m.expense)}"></div>
      </div><div class="chart-label">${m.label}</div>
      <div class="chart-val pos">${m.income ? fmtRibuan(m.income) : ""}</div>
      <div class="chart-val neg">${m.expense ? fmtRibuan(m.expense) : ""}</div>
    </div>`).join("")}</div>`;
}
/* ---------- grafik gaya trader ---------- */
const CHART_RANGES = [["7","7H"],["30","30H"],["90","3B"],["180","6B"],["365","1T"]];
const CHART_METRICS = [["banding","Masuk vs Keluar"],["saldo","Saldo"],["in","Pemasukan"],["out","Pengeluaran"],["net","Selisih"]];
function rpShort(n) {
  const a = Math.abs(n), s = n < 0 ? "-" : "";
  const fmt = v => (Math.round(v * 10) / 10).toString().replace(".", ",").replace(/,0$/, "");
  if (a >= 1e9) return s + fmt(a / 1e9) + " M";
  if (a >= 1e6) return s + fmt(a / 1e6) + " jt";
  if (a >= 1e3) return s + fmt(a / 1e3) + " rb";
  return s + Math.round(a);
}
function chartDayKeys(days) {
  const [y, m, d] = dayKey(new Date().toISOString()).split("-").map(Number);
  const keys = [];
  for (let i = days - 1; i >= 0; i--)
    keys.push(new Date(Date.UTC(y, m - 1, d - i)).toISOString().slice(0, 10));
  return keys;
}
function txEffectSaldo(t, walletId) {
  if (t.type === "in") return (walletId === "all" || t.walletId === walletId) ? t.amount : 0;
  if (t.type === "out") return (walletId === "all" || t.walletId === walletId) ? -t.amount : 0;
  if (walletId === "all") return -(t.adminFee || 0);
  let v = 0;
  if (t.walletId === walletId) v -= t.amount + (t.adminFee || 0);
  if (t.toWalletId === walletId) v += t.amount;
  return v;
}
/* Saldo mengikuti uang yang benar-benar bergerak (termasuk hutang/piutang/kredit),
   pemasukan/pengeluaran/selisih hanya transaksi biasa + biaya admin. */
function chartSeries(metric, days, walletId) {
  const keys = chartDayKeys(days);
  if (metric === "net") {
    const a = chartSeries("in", days, walletId), b = chartSeries("out", days, walletId);
    return keys.map((k, i) => ({ key: k, value: a[i].value - b[i].value }));
  }
  const idx = new Map(keys.map((k, i) => [k, i]));
  const perDay = new Array(days).fill(0);
  let start = metric === "saldo"
    ? state.wallets.filter(w => walletId === "all" || w.id === walletId)
        .reduce((s, w) => s + (w.initial || 0), 0)
    : 0;
  for (const t of state.transactions) {
    const k = dayKey(t.at), i = idx.get(k);
    if (metric === "saldo") {
      const eff = txEffectSaldo(t, walletId);
      if (i === undefined) { if (k < keys[0]) start += eff; }
      else perDay[i] += eff;
    } else {
      if (i === undefined || isDebtTx(t)) continue;
      if (metric === "in" && t.type === "in" && (walletId === "all" || t.walletId === walletId))
        perDay[i] += t.amount;
      else if (metric === "out") {
        if (t.type === "out" && (walletId === "all" || t.walletId === walletId)) perDay[i] += t.amount;
        else if (t.type === "transfer" && (walletId === "all" || t.walletId === walletId))
          perDay[i] += t.adminFee || 0;
      }
    }
  }
  if (metric === "saldo") {
    let run = start;
    return keys.map((k, i) => { run += perDay[i]; return { key: k, value: run }; });
  }
  return keys.map((k, i) => ({ key: k, value: perDay[i] }));
}
function smoothPath(pts) {
  const f = n => n.toFixed(1);
  if (pts.length < 3) return "M" + pts.map(p => `${f(p.x)},${f(p.y)}`).join(" L");
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1],
          p3 = pts[Math.min(pts.length - 1, i + 2)];
    const loY = Math.min(p1.y, p2.y), hiY = Math.max(p1.y, p2.y);
    const clampY = v => Math.max(loY, Math.min(hiY, v));
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)},${f(clampY(p1.y + (p2.y - p0.y) / 6))}`
       + ` ${f(p2.x - (p3.x - p1.x) / 6)},${f(clampY(p2.y - (p3.y - p1.y) / 6))} ${f(p2.x)},${f(p2.y)}`;
  }
  return d;
}
function traderChartHtml() {
  return `<section class="card trader-card" aria-label="Grafik tren keuangan">
    <div class="section-head"><h2 class="icon-line">${icon("chart")} Grafik tren</h2>
      <span class="muted small">Sentuh grafik untuk lihat nilai per hari</span></div>
    <div class="seg seg-sm" role="group" aria-label="Pilih data grafik" id="chartMetricSeg">
      ${CHART_METRICS.map(([v, l]) => `<button type="button" data-chart-metric="${v}" class="${chartState.metric === v ? "active" : ""}" aria-pressed="${chartState.metric === v}">${l}</button>`).join("")}
    </div>
    <div class="chart-headline"><span class="chart-big" id="chartBig"></span><span class="chart-chg" id="chartChg"></span></div>
    <div class="chart-legend" id="chartLegend" hidden>
      <span><span class="legend-line legend-green"></span> Pemasukan</span>
      <span><span class="legend-line legend-red"></span> Pengeluaran</span>
    </div>
    <div class="chart-wrap" id="chartWrap"></div>
    <div class="seg seg-sm chart-ranges" role="group" aria-label="Rentang waktu grafik" id="chartRangeSeg">
      ${CHART_RANGES.map(([v, l]) => `<button type="button" data-chart-days="${v}" class="${chartState.days === Number(v) ? "active" : ""}" aria-pressed="${chartState.days === Number(v)}">${l}</button>`).join("")}
    </div>
  </section>`;
}
function drawTraderChart(animate = true) {
  const wrap = $("#chartWrap"); if (!wrap) return;
  const metric = chartState.metric, days = chartState.days;
  const banding = metric === "banding";
  const dataIn = banding ? chartSeries("in", days, laporanState.wallet) : null;
  const dataOut = banding ? chartSeries("out", days, laporanState.wallet) : null;
  const data = banding ? dataIn : chartSeries(metric, days, laporanState.wallet);
  const W = Math.max(280, wrap.clientWidth || 320), H = W < 480 ? 215 : 255;
  const padL = 6, padR = 54, padT = 16, padB = 28;
  const iw = W - padL - padR, ih = H - padT - padB;
  let min = Math.min(...data.map(d => d.value)), max = Math.max(...data.map(d => d.value));
  if (banding) { min = 0; max = Math.max(max, ...dataOut.map(d => d.value)); }
  if (metric !== "saldo") min = Math.min(min, 0);
  if (max === min) { max += Math.max(1, Math.abs(max) * 0.05); min -= Math.max(1, Math.abs(min) * 0.05); }
  const padV = (max - min) * 0.14; max += padV; min -= padV;
  if (metric === "in" || metric === "out" || banding) min = 0;
  const X = i => padL + iw * (data.length === 1 ? 0.5 : i / (data.length - 1));
  const Y = v => padT + ih * (1 - (v - min) / (max - min));
  const pts = data.map((d, i) => ({ x: X(i), y: Y(d.value), key: d.key, value: d.value }));
  const ptsOut = banding ? dataOut.map((d, i) => ({ x: X(i), y: Y(d.value), key: d.key, value: d.value })) : null;
  const first = data[0].value, last = data[data.length - 1].value;
  const up = metric === "out" ? false : metric === "in" ? true : last >= first;
  const col = up ? "var(--green)" : "var(--red)";
  const hide = state.profile.hideAmounts;
  const grid = [0, 1, 2, 3].map(g => {
    const v = min + (max - min) * g / 3, yy = Y(v);
    return `<line x1="${padL}" x2="${padL + iw}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" class="chart-grid"/>
      <text x="${padL + iw + 7}" y="${(yy + 4).toFixed(1)}" class="chart-axis">${hide ? "•••" : rpShort(v)}</text>`;
  }).join("");
  const zeroLine = min < 0 && max > 0
    ? `<line x1="${padL}" x2="${padL + iw}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" class="chart-zero"/>` : "";
  const labelIdx = [...new Set([0, Math.floor((data.length - 1) / 3), Math.floor(2 * (data.length - 1) / 3), data.length - 1])];
  const xLabels = labelIdx.map(i => {
    const d = new Date(data[i].key + "T12:00:00Z");
    const txt = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", day: "numeric", month: "short" }).format(d);
    const anchor = i === 0 ? "start" : i === data.length - 1 ? "end" : "middle";
    return `<text x="${X(i).toFixed(1)}" y="${H - 8}" text-anchor="${anchor}" class="chart-axis">${txt}</text>`;
  }).join("");
  const line = smoothPath(pts);
  const area = `${line} L${X(data.length - 1).toFixed(1)},${(padT + ih).toFixed(1)} L${X(0).toFixed(1)},${(padT + ih).toFixed(1)} Z`;
  const lineOut = banding ? smoothPath(ptsOut) : "";
  const areaOut = banding ? `${lineOut} L${X(data.length - 1).toFixed(1)},${(padT + ih).toFixed(1)} L${X(0).toFixed(1)},${(padT + ih).toFixed(1)} Z` : "";
  const lastPt = pts[pts.length - 1];
  const lastPtOut = banding ? ptsOut[ptsOut.length - 1] : null;
  const totalIn = banding ? dataIn.reduce((sum, d) => sum + d.value, 0) : 0;
  const totalOut = banding ? dataOut.reduce((sum, d) => sum + d.value, 0) : 0;
  wrap.innerHTML = `
  <svg class="trader-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"
       aria-label="Grafik ${CHART_METRICS.find(m => m[0] === metric)[1]} ${days} hari terakhir, ${banding ? `total pemasukan ${rp(totalIn)}, total pengeluaran ${rp(totalOut)}` : `nilai terakhir ${rp(last)}`}">
    <defs><linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" style="stop-color:${banding ? "var(--green)" : col};stop-opacity:${banding ? ".30" : ".42"}"/>
      <stop offset="100%" style="stop-color:${banding ? "var(--green)" : col};stop-opacity:.02"/>
    </linearGradient>
    <linearGradient id="chartGradOut" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" style="stop-color:var(--red);stop-opacity:.30"/>
      <stop offset="100%" style="stop-color:var(--red);stop-opacity:.02"/>
    </linearGradient></defs>
    ${grid}${zeroLine}
    ${banding ? `<path d="${areaOut}" fill="url(#chartGradOut)" class="chart-area"/>` : ""}
    <path d="${area}" fill="url(#chartGrad)" class="chart-area"/>
    ${banding ? `<path d="${lineOut}" fill="none" style="stroke:var(--red)" class="chart-line chart-line-out"/>` : ""}
    <path d="${line}" fill="none" style="stroke:${banding ? "var(--green)" : col}" class="chart-line"/>
    <circle cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="9" style="fill:${banding ? "var(--green)" : col}" class="chart-pulse"/>
    ${banding ? `<circle cx="${lastPtOut.x.toFixed(1)}" cy="${lastPtOut.y.toFixed(1)}" r="9" style="fill:var(--red)" class="chart-pulse"/>
    <circle cx="${lastPtOut.x.toFixed(1)}" cy="${lastPtOut.y.toFixed(1)}" r="4.5" style="fill:var(--red)" class="chart-dot"/>` : ""}
    <circle cx="${lastPt.x.toFixed(1)}" cy="${lastPt.y.toFixed(1)}" r="4.5" style="fill:${banding ? "var(--green)" : col}" class="chart-dot"/>
    <g class="chart-cross" hidden>
      <line y1="${padT}" y2="${padT + ih}" class="chart-cross-line"/>
      ${banding ? `<circle r="5.5" style="fill:var(--red)" class="chart-dot chart-cross-out"/>` : ""}
      <circle r="5.5" style="fill:${banding ? "var(--green)" : col}" class="chart-dot chart-cross-in"/>
    </g>
    ${xLabels}
    <rect class="chart-hit" x="0" y="0" width="${W}" height="${H}" fill="transparent"/>
  </svg>
  <div class="chart-tip" hidden></div>`;
  const big = $("#chartBig"), chg = $("#chartChg"), legend = $("#chartLegend");
  if (legend) legend.hidden = !banding;
  const totalRange = data.reduce((s, d) => s + d.value, 0);
  if (big) big.textContent = rp(banding ? totalIn - totalOut : metric === "saldo" ? last : totalRange);
  if (chg) {
    if (banding) {
      const diff = totalIn - totalOut;
      chg.className = "chart-chg " + (diff >= 0 ? "chg-up" : "chg-down");
      chg.innerHTML = `${icon(diff >= 0 ? "arrowUpRight" : "arrowDownLeft")} selisih ${hide ? "•••" : rpPlain(diff)} · masuk ${hide ? "•••" : rpPlain(totalIn)} · keluar ${hide ? "•••" : rpPlain(totalOut)}`;
    } else if (metric === "saldo") {
      const diff = last - first;
      const pct = first !== 0 ? Math.abs(diff / Math.abs(first) * 100) : null;
      chg.className = "chart-chg " + (diff >= 0 ? "chg-up" : "chg-down");
      chg.innerHTML = `${icon(diff >= 0 ? "arrowUpRight" : "arrowDownLeft")} ${hide ? "•••" : (diff >= 0 ? "+" : "−") + rpPlain(Math.abs(diff))}${pct !== null && !hide ? ` (${pct.toFixed(1).replace(".", ",")}%)` : ""}`;
    } else {
      chg.className = "chart-chg chg-avg";
      chg.innerHTML = `${icon("chart")} rata-rata ${hide ? "•••" : rpPlain(Math.round(totalRange / days))}/hari`;
    }
  }
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $$(".chart-line", wrap).forEach(lineEl => {
      const len = lineEl.getTotalLength();
      lineEl.style.strokeDasharray = len;
      lineEl.style.strokeDashoffset = len;
      lineEl.getBoundingClientRect();
      lineEl.style.transition = "stroke-dashoffset .9s ease";
      lineEl.style.strokeDashoffset = "0";
      setTimeout(() => { lineEl.style.strokeDasharray = "none"; lineEl.style.transition = ""; }, 950);
    });
  }
  const hit = $(".chart-hit", wrap), cross = $(".chart-cross", wrap), tip = $(".chart-tip", wrap);
  const metricLabel = CHART_METRICS.find(m => m[0] === metric)[1];
  const showAt = clientX => {
    const r = wrap.getBoundingClientRect();
    const px = (clientX - r.left) * (W / r.width);
    let i = Math.round((px - padL) / iw * (data.length - 1));
    i = Math.max(0, Math.min(data.length - 1, i));
    const p = pts[i];
    cross.hidden = false;
    const cl = $(".chart-cross-line", cross), cd = $(".chart-cross-in", cross);
    cl.setAttribute("x1", p.x); cl.setAttribute("x2", p.x);
    cd.setAttribute("cx", p.x); cd.setAttribute("cy", p.y);
    const d = new Date(p.key + "T12:00:00Z");
    const tgl = new Intl.DateTimeFormat("id-ID", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(d);
    if (banding) {
      const po = ptsOut[i], cdo = $(".chart-cross-out", cross);
      if (cdo) { cdo.setAttribute("cx", po.x); cdo.setAttribute("cy", po.y); }
      tip.innerHTML = `<span class="chart-tip-date">${tgl}</span>`
        + `<span class="chart-tip-row"><span class="legend-line legend-green"></span>Pemasukan <strong>${rp(p.value)}</strong></span>`
        + `<span class="chart-tip-row"><span class="legend-line legend-red"></span>Pengeluaran <strong>${rp(po.value)}</strong></span>`
        + `<span class="chart-tip-row chart-tip-net">Selisih <strong>${rp(p.value - po.value)}</strong></span>`;
    } else {
      tip.innerHTML = `<span class="chart-tip-date">${tgl}</span><strong>${metricLabel}: ${rp(p.value)}</strong>`;
    }
    tip.hidden = false;
    const tipW = tip.offsetWidth;
    const leftPx = p.x * (r.width / W);
    tip.style.left = Math.max(2, Math.min(r.width - tipW - 2, leftPx - tipW / 2)) + "px";
    const topY = banding ? Math.min(p.y, ptsOut[i].y) : p.y;
    tip.style.top = Math.max(2, topY * (r.height / H) - tip.offsetHeight - 14) + "px";
  };
  const hideTip = () => { cross.hidden = true; tip.hidden = true; };
  hit.addEventListener("pointerdown", e => { hit.setPointerCapture(e.pointerId); showAt(e.clientX); });
  hit.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) showAt(e.clientX); });
  hit.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") setTimeout(hideTip, 1600); });
  hit.addEventListener("pointerleave", hideTip);
  hit.addEventListener("pointercancel", hideTip);
}
let chartResizeTimer = null;
window.addEventListener("resize", () => {
  if (page !== "laporan") return;
  clearTimeout(chartResizeTimer);
  chartResizeTimer = setTimeout(() => drawTraderChart(false), 180);
});
function sparklineHtml() {
  const data = chartSeries("saldo", 30, "all");
  if (!state.transactions.length) return "";
  let min = Math.min(...data.map(d => d.value)), max = Math.max(...data.map(d => d.value));
  if (max === min) { max += 1; min -= 1; }
  const W = 300, H = 56, pad = 4;
  const pts = data.map((d, i) => ({
    x: pad + (W - pad * 2) * i / (data.length - 1),
    y: pad + (H - pad * 2) * (1 - (d.value - min) / (max - min)),
  }));
  const up = data[data.length - 1].value >= data[0].value;
  const diff = data[data.length - 1].value - data[0].value;
  const hide = state.profile.hideAmounts;
  return `<div class="spark-row">
    <svg class="spark-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".45"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity=".02"/>
      </linearGradient></defs>
      <path d="${smoothPath(pts)} L${W - pad},${H} L${pad},${H} Z" fill="url(#sparkGrad)"/>
      <path d="${smoothPath(pts)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    </svg>
    <span class="spark-chg">${icon(up ? "arrowUpRight" : "arrowDownLeft")} ${hide ? "•••" : (diff >= 0 ? "+" : "−") + rpShort(Math.abs(diff))}<br><span class="spark-sub">30 hari</span></span>
  </div>`;
}
function monthOutByCategory() {
  const now = new Date();
  const txs = txInRange(new Date(now.getFullYear(), now.getMonth(), 1).getTime(), Date.now() + 864e5, "all");
  const spent = {};
  for (const t of txs) if (t.type === "out" && t.categoryId) spent[t.categoryId] = (spent[t.categoryId] || 0) + t.amount;
  return spent;
}
function budgetListHtml() {
  const entries = Object.entries(state.budgets || {});
  if (!entries.length)
    return `<p class="muted" style="margin-top:.6rem">Belum ada anggaran. Tekan Atur untuk membatasi pengeluaran per kategori, misalnya Makan maksimal Rp1.000.000 sebulan.</p>`;
  const spent = monthOutByCategory();
  return entries.map(([id, limit]) => {
    const cat = categoryOf(id), used = spent[id] || 0, pct = Math.round(used / limit * 100);
    const color = pct > 100 ? "var(--red)" : pct >= 80 ? "#f5a623" : "var(--green)";
    return `<div style="margin-top:1rem">
      <div class="cat-report-head"><span class="icon-line">${icon(cat?.icon || "receipt")} ${esc(cat?.name || "Kategori terhapus")}</span>
        <span>${rp(used)} / ${rp(limit)} · ${pct}%</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(3, pct))}%;background:${color}"></div></div>
      <p class="muted small">${pct > 100 ? `Lewat ${rp(used - limit)} dari anggaran.` :
        pct >= 80 ? `Hampir habis, sisa ${rp(limit - used)}.` : `Sisa ${rp(limit - used)}.`}</p>
    </div>`;
  }).join("");
}
function openBudgetManager() {
  const cats = state.categories.filter(c => c.type === "out");
  const dlg = openDialog(`<h2>Atur anggaran bulanan</h2>
    <p class="muted">Isi batas pengeluaran per kategori untuk sebulan. Kosongkan atau isi 0 untuk menghapus anggaran kategori itu.</p>
    ${cats.map(c => `<div class="field"><label class="icon-line" for="budget-${c.id}">${icon(c.icon)} ${esc(c.name)}</label>
      <input class="input" id="budget-${c.id}" type="text" inputmode="numeric" placeholder="0"
        value="${fmtRibuan(state.budgets[c.id] || 0)}"></div>`).join("")}
    <div class="row-flex"><button type="button" class="btn" id="budgetCancel">Batal</button><span class="spacer"></span>
    <button type="button" class="btn btn-primary" id="budgetSave">Simpan anggaran</button></div>`, "Atur anggaran");
  cats.forEach(c => {
    const input = $(`#budget-${c.id}`, dlg);
    input.addEventListener("input", () => input.value = fmtRibuan(parseNominal(input.value)));
  });
  $("#budgetCancel", dlg).addEventListener("click", closeDialog);
  $("#budgetSave", dlg).addEventListener("click", () => {
    const budgets = {};
    for (const c of cats) {
      const v = parseNominal($(`#budget-${c.id}`, dlg).value);
      if (v > 0) budgets[c.id] = v;
    }
    state.budgets = budgets; save(); closeDialog(); render(); toast("Anggaran tersimpan");
  });
}
function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exportCsv() {
  const d = laporanData();
  const rows = [["Tanggal","Kelompok","Jenis","Kategori","Judul","Dompet","Ke dompet","Nominal","Biaya admin","Foto struk"]];
  for (const t of d.txs) rows.push([
    fmtDateTime(t.at),
    debtOfTx(t)?.kind === "credit" ? "Kredit barang" : isDebtTx(t) ? "Hutang/piutang" : t.type === "transfer" ? "Transfer" : "Transaksi biasa",
    debtTxLabel(t),
    debtOfTx(t)?.kind === "credit" ? "Kredit barang" : isDebtTx(t) ? "Hutang/piutang" : (categoryOf(t.categoryId)?.name || ""), t.title || "",
    walletName(t.walletId), t.toWalletId ? walletName(t.toWalletId) : "", t.amount,
    t.adminFee || 0, t.photos?.length || 0,
  ]);
  const csvCell = v => {
    let text = String(v);
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = rows.map(r => r.map(csvCell).join(",")).join("\n");
  download(`laporan-natakas-${dayKey(new Date().toISOString())}.csv`, "﻿" + csv, "text/csv;charset=utf-8");
  toast("CSV diunduh");
}
function exportPdf() {
  const d = laporanData();
  $("#printArea").innerHTML = `<h1>Laporan NataKas</h1>
    <p>Periode: ${esc({month:"Bulan ini","30d":"30 hari",year:"Tahun ini",custom:"Custom"}[laporanState.period])}
    · Dicetak ${fmtDateTime(new Date().toISOString())}</p>
    <p><strong>Pemasukan:</strong> ${rp(d.income)} &nbsp; <strong>Pengeluaran:</strong> ${rp(d.expense)}${d.admin ? ` (termasuk biaya admin ${rp(d.admin)})` : ""}
    &nbsp; <strong>Selisih:</strong> ${rp(d.income - d.expense)}</p>
    <p><strong>Hutang, piutang & kredit barang (terpisah):</strong> pinjaman masuk ${rp(d.debt.borrowIn)}, bayar hutang ${rp(d.debt.debtPay)},
    piutang keluar ${rp(d.debt.receivableOut)}, piutang diterima ${rp(d.debt.receivableIn)}, uang muka kredit ${rp(d.debt.creditDown)}, cicilan kredit barang ${rp(d.debt.creditPay)}.</p>
    <table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Judul</th><th>Dompet</th><th>Nominal</th></tr></thead>
    <tbody>${d.txs.map(t => `<tr><td>${fmtDateTime(t.at)}</td>
      <td>${debtTxLabel(t)}</td>
      <td>${esc(debtOfTx(t)?.kind === "credit" ? "Kredit barang" : isDebtTx(t) ? "Hutang/piutang" : (categoryOf(t.categoryId)?.name || "-"))}</td><td>${esc(t.title || "-")}</td>
      <td>${esc(walletName(t.walletId))}${t.toWalletId ? " → " + esc(walletName(t.toWalletId)) : ""}</td>
      <td>${rp(t.amount)}${t.adminFee ? `<br>admin ${rp(t.adminFee)}` : ""}</td></tr>`).join("") || `<tr><td colspan="6">Tidak ada transaksi.</td></tr>`}
    </tbody></table>
    <p>Pilih "Simpan sebagai PDF" pada jendela cetak untuk menyimpan file PDF.</p>`;
  window.print();
}
function bindLaporan() {
  $$("#periodSeg [data-period]").forEach(b => b.addEventListener("click", () => {
    laporanState.period = b.dataset.period; render();
  }));
  $("#laporanWallet").addEventListener("change", e => { laporanState.wallet = e.target.value; render(); });
  $("#fromDate")?.addEventListener("change", e => { laporanState.from = e.target.value; render(); });
  $("#toDate")?.addEventListener("change", e => { laporanState.to = e.target.value; render(); });
  $("#manageBudget")?.addEventListener("click", openBudgetManager);
  $("#exportCsv").addEventListener("click", exportCsv);
  $("#exportPdf").addEventListener("click", exportPdf);
  $$("#chartMetricSeg [data-chart-metric]").forEach(b => b.addEventListener("click", () => {
    chartState.metric = b.dataset.chartMetric;
    $$("#chartMetricSeg [data-chart-metric]").forEach(x => {
      x.classList.toggle("active", x === b);
      x.setAttribute("aria-pressed", String(x === b));
    });
    drawTraderChart();
  }));
  $$("#chartRangeSeg [data-chart-days]").forEach(b => b.addEventListener("click", () => {
    chartState.days = Number(b.dataset.chartDays);
    $$("#chartRangeSeg [data-chart-days]").forEach(x => {
      x.classList.toggle("active", x === b);
      x.setAttribute("aria-pressed", String(x === b));
    });
    drawTraderChart();
  }));
  drawTraderChart();
}

/* ---------- Kotak masuk ---------- */
function viewKotak() {
  const msgs = [...state.messages].sort((a, b) => new Date(b.at) - new Date(a.at));
  return `<h1>Kotak Masuk</h1><p class="sub">Pesan dari sistem dan pengumuman NataKas.</p>
  ${msgs.length ? msgs.map(m => `<button type="button" class="msg-row" data-msg="${m.id}" aria-expanded="false">
      ${m.read ? "" : `<span class="unread-dot" aria-label="Belum dibaca"></span>`}
      <span style="flex:1"><strong>${esc(m.from)}</strong> · <span class="muted small">${fmtDateTime(m.at)}</span><br>
      <strong>${esc(m.title)}</strong>
      <span class="msg-body" hidden><br><span class="muted">${esc(m.body)}</span></span></span>
    </button>`).join("")
  : `<div class="card empty">Kotak masuk kosong.</div>`}`;
}
function bindKotak() {
  $$("[data-msg]").forEach(b => b.addEventListener("click", () => {
    const m = state.messages.find(x => x.id === b.dataset.msg);
    const body = $(".msg-body", b);
    body.hidden = !body.hidden;
    b.setAttribute("aria-expanded", String(!body.hidden));
    if (m && !m.read) { m.read = true; save(); renderNav(); $(".unread-dot", b)?.remove(); }
  }));
}

/* ---------- Profil ---------- */
function viewProfil() {
  const p = state.profile;
  return `<h1>Profil</h1><p class="sub">Atur akun dan preferensimu.</p>
  <section class="card">
    <div class="row-flex"><span class="avatar" style="width:64px;height:64px;font-size:1.6rem" aria-hidden="true">${esc((p.name || "H").charAt(0).toUpperCase())}</span>
      <div><strong style="font-size:1.2rem">${esc(p.name || "Pengguna NataKas")}</strong><br>
      <span class="muted small">Data tersimpan di browser ini</span></div></div>
    <div class="field" style="margin-top:1.1rem"><label for="profileName">Nama</label>
      <input class="input" id="profileName" type="text" placeholder="Nama kamu" value="${esc(p.name)}"></div>
    <button type="button" class="btn btn-primary" id="saveProfile">Simpan</button>
  </section>
  <section class="card">
    <h2>Preferensi</h2>
    <div class="row-flex" style="margin-bottom:1rem"><div style="flex:1"><strong>Sembunyikan nominal</strong><br>
      <span class="muted small">Samarkan semua angka uang di aplikasi.</span></div>
      <label class="switch"><input type="checkbox" id="hideToggle" ${p.hideAmounts ? "checked" : ""} aria-label="Sembunyikan nominal"><span class="track"></span></label></div>
    <div class="row-flex"><div style="flex:1"><strong class="icon-line">${icon("bell")} Pengingat harian</strong><br>
      <span class="muted small">Ingatkan mencatat uang tiap hari bila hari itu belum ada catatan.</span></div>
      <label class="switch"><input type="checkbox" id="notifToggle" ${p.notif ? "checked" : ""} aria-label="Aktifkan pengingat harian"><span class="track"></span></label></div>
    <div class="grid-2" style="margin-top:1rem">
      <div class="field" style="margin:0"><label for="notifTime">Jam pengingat (WIB)</label>
        <input class="input" id="notifTime" type="time" value="${esc(p.notifTime || "20:00")}"></div>
      <div class="field" style="margin:0"><label>Status izin browser</label>
        <p class="muted small" id="notifStatus">${"Notification" in window ? esc(Notification.permission) : "tidak didukung browser ini"}</p>
        <button type="button" class="btn btn-sm" id="notifTest">Tes notifikasi</button></div>
    </div>
    <p class="muted small" style="margin-top:.8rem">Di web, notifikasi muncul bila browser mengizinkan dan NataKas sedang terbuka atau terpasang di layar utama.
    Pengingat di dalam aplikasi tetap muncul di Beranda. Notifikasi latar yang selalu jalan baru andal nanti di aplikasi APK.</p>
  </section>
  <section class="card">
    <h2>Tampilan & keamanan</h2>
    <div class="field"><label for="themeSel">Mode tampilan</label>
      <select class="input" id="themeSel">
        <option value="auto" ${p.theme === "auto" ? "selected" : ""}>Ikuti HP (otomatis)</option>
        <option value="light" ${p.theme === "light" ? "selected" : ""}>Terang</option>
        <option value="dark" ${p.theme === "dark" ? "selected" : ""}>Gelap</option>
      </select></div>
    <div class="row-flex"><div style="flex:1"><strong>Kunci PIN</strong><br>
      <span class="muted small">${p.pinHash ? "PIN aktif. Aplikasi terkunci tiap dibuka ulang." :
        "Kunci aplikasi dengan PIN 4-6 angka. Ekspor cadangan dulu ya, PIN lupa tidak bisa dipulihkan."}</span></div>
      <button type="button" class="btn" id="pinBtn">${p.pinHash ? "Ubah / hapus PIN" : "Pasang PIN"}</button></div>
  </section>
  <section class="card">
    <div class="row-flex"><h2 class="icon-line" style="margin:0">${icon("repeat")} Transaksi berulang</h2><span class="spacer"></span>
      <button type="button" class="btn btn-sm" id="addRecurring">${icon("plus")} Tambah</button></div>
    ${state.recurring.length ? state.recurring.map(r => `<div class="row-flex" style="margin-top:.8rem">
        <span class="${r.type === "in" ? "pos" : "neg"}" style="font-weight:900">${r.type === "in" ? "+" : "−"}${rp(r.amount)}</span>
        <span style="flex:1"><strong>${esc(r.title || categoryOf(r.categoryId)?.name || "Berulang")}</strong><br>
        <span class="muted small">${r.freq === "weekly" ? "Tiap minggu" : "Tiap bulan"} · berikutnya ${fmtDate(r.nextAt)} · ${esc(walletName(r.walletId))}</span></span>
        <button type="button" class="btn btn-sm" data-rec-del="${r.id}" style="color:var(--red)">Hapus</button>
      </div>`).join("")
      : `<p class="muted" style="margin-top:.6rem">Untuk gaji, langganan, atau cicilan yang rutin. Tercatat otomatis saat jatuh tempo.</p>`}
  </section>
  <section class="card">
    <h2>Tutorial</h2>
    <p class="muted">Jalankan lagi panduan interaktifnya kapan pun, datamu tidak akan hilang.</p>
    <button type="button" class="btn btn-primary" id="replayTutorial">${icon("play")} Ulangi tutorial</button>
  </section>
  <section class="card">
    <h2>Cadangan data</h2>
    <p class="muted">Ekspor data sebagai JSON untuk cadangan atau pindah perangkat, lalu impor di perangkat lain.</p>
    <div class="row-flex">
      <button type="button" class="btn" id="exportJson">${icon("download")} Ekspor JSON</button>
      <label class="btn" for="importFile" style="cursor:pointer">${icon("upload")} Impor JSON</label>
      <input type="file" id="importFile" accept="application/json" hidden>
    </div>
  </section>`;
}
function bindProfil() {
  $("#saveProfile").addEventListener("click", () => {
    state.profile.name = $("#profileName").value.trim(); save(); renderNav(); render(); toast("Profil tersimpan");
  });
  $("#hideToggle").addEventListener("change", e => {
    state.profile.hideAmounts = e.target.checked; save(); renderNav();
  });
  $("#notifToggle").addEventListener("change", async e => {
    state.profile.notif = e.target.checked; save();
    if (e.target.checked && "Notification" in window && Notification.permission === "default") {
      const res = await Notification.requestPermission().catch(() => "denied");
      toast(res === "granted" ? "Pengingat harian aktif" : "Pengingat dalam aplikasi aktif, izin notifikasi browser belum diberikan");
    } else toast(e.target.checked ? "Pengingat harian aktif" : "Pengingat mati");
    render();
  });
  $("#notifTime").addEventListener("change", e => {
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(e.target.value)) {
      state.profile.notifTime = e.target.value;
      state.profile.lastNotifiedDay = "";
      save(); toast(`Pengingat diatur pukul ${e.target.value} WIB`);
      checkDailyReminder();
    }
  });
  $("#notifTest").addEventListener("click", async () => {
    if (!("Notification" in window)) { toast("Browser ini tidak mendukung notifikasi web"); return; }
    let permission = Notification.permission;
    if (permission === "default") permission = await Notification.requestPermission().catch(() => "denied");
    if (permission !== "granted") { toast("Izin notifikasi belum diberikan browser"); render(); return; }
    new Notification("NataKas", { body: "Tes pengingat berhasil. Jangan lupa catat uang hari ini ya." });
    toast("Notifikasi tes dikirim");
  });
  $("#replayTutorial").addEventListener("click", () => { go("beranda"); startTutorial(true); });
  $("#themeSel").addEventListener("change", e => {
    state.profile.theme = e.target.value; save(); applyTheme(); toast("Tampilan diubah");
  });
  $("#pinBtn").addEventListener("click", openPinDialog);
  $("#addRecurring").addEventListener("click", openRecurringDialog);
  $$("[data-rec-del]").forEach(b => b.addEventListener("click", () => {
    state.recurring = state.recurring.filter(r => r.id !== b.dataset.recDel);
    save(); render(); toast("Transaksi berulang dihapus");
  }));
  $("#exportJson").addEventListener("click", () => {
    state.profile.lastExportAt = new Date().toISOString(); save();
    download(`natakas-cadangan-${dayKey(new Date().toISOString())}.json`, JSON.stringify(state, null, 2), "application/json");
    toast("Cadangan diunduh");
  });
  $("#importFile").addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    file.text().then(text => {
      const data = JSON.parse(text);
      if (!Array.isArray(data.wallets) || !Array.isArray(data.transactions)) throw new Error("format");
      confirmDialog("Impor data?", "Data saat ini akan diganti dengan isi file cadangan.", "Ya, impor", () => {
        state = normalizeState(data); save(); renderNav(); go("beranda"); toast("Data berhasil diimpor");
      });
    }).catch(() => toast("File cadangan tidak valid"));
    e.target.value = "";
  });
}

function openPinDialog() {
  const has = !!state.profile.pinHash;
  const dlg = openDialog(`<h2>${has ? "Ubah / hapus PIN" : "Pasang PIN"}</h2>
    <p class="muted">PIN 4-6 angka. PIN hanya tersimpan sebagai kode acak di HP ini, tidak dikirim ke mana pun.
    <strong>Kalau lupa, data tidak bisa dibuka lagi</strong> kecuali dari file cadangan JSON. Ekspor cadangan dulu sebelum pasang PIN ya.</p>
    ${has ? `<div class="field"><label for="pinOld">PIN lama</label>
      <input class="input" id="pinOld" type="password" inputmode="numeric" maxlength="6"></div>` : ""}
    <div class="field"><label for="pinNew">PIN baru (kosongkan untuk menghapus)</label>
      <input class="input" id="pinNew" type="password" inputmode="numeric" maxlength="6" placeholder="4-6 angka"></div>
    <div class="field"><label for="pinNew2">Ulangi PIN baru</label>
      <input class="input" id="pinNew2" type="password" inputmode="numeric" maxlength="6"></div>
    <div class="row-flex"><button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
    <button type="button" class="btn btn-primary" data-yes>Simpan</button></div>`, "PIN");
  $("[data-no]", dlg).addEventListener("click", closeDialog);
  $("[data-yes]", dlg).addEventListener("click", async () => {
    if (has && await hashPin($("#pinOld", dlg).value.trim()) !== state.profile.pinHash) {
      toast("PIN lama salah"); return;
    }
    const pin = $("#pinNew", dlg).value.trim(), pin2 = $("#pinNew2", dlg).value.trim();
    if (pin && (!/^\d{4,6}$/.test(pin) || pin !== pin2)) {
      toast("PIN harus 4-6 angka dan sama di kedua kolom"); return;
    }
    state.profile.pinHash = pin ? await hashPin(pin) : "";
    pinUnlocked = true; save(); closeDialog(); render();
    toast(pin ? "PIN terpasang" : "PIN dihapus");
  });
}
function openRecurringDialog() {
  const dlg = openDialog(`<h2>Transaksi berulang baru</h2>
    <div class="field"><label for="recType">Jenis</label>
      <select class="input" id="recType"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></div>
    <div class="field"><label for="recAmt">Nominal (Rp)</label>
      <input class="input amount-input" id="recAmt" type="text" inputmode="numeric" placeholder="0"></div>
    <div class="field"><label for="recTitle">Judul</label>
      <input class="input" id="recTitle" type="text" placeholder="mis. Gaji, Netflix, Cicilan motor"></div>
    <div class="field"><label for="recWallet">Dompet</label>
      <select class="input" id="recWallet">${walletOptions(state.wallets[0]?.id)}</select></div>
    <div class="field"><label for="recCat">Kategori</label><select class="input" id="recCat"></select></div>
    <div class="grid-2">
      <div class="field"><label for="recFreq">Pengulangan</label>
        <select class="input" id="recFreq"><option value="monthly">Tiap bulan</option><option value="weekly">Tiap minggu</option></select></div>
      <div class="field"><label for="recDate">Mulai tanggal</label>
        <input class="input" id="recDate" type="date" value="${dayKey(new Date().toISOString())}"></div>
    </div>
    <div class="row-flex"><button type="button" class="btn" data-no>Batal</button><span class="spacer"></span>
    <button type="button" class="btn btn-primary" data-yes>Simpan</button></div>`, "Transaksi berulang baru");
  const amt = $("#recAmt", dlg);
  amt.addEventListener("input", () => amt.value = fmtRibuan(parseNominal(amt.value)));
  const fillCats = () => {
    const type = $("#recType", dlg).value;
    $("#recCat", dlg).innerHTML = state.categories.filter(c => c.type === type)
      .map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
  };
  $("#recType", dlg).addEventListener("change", fillCats); fillCats();
  $("[data-no]", dlg).addEventListener("click", closeDialog);
  $("[data-yes]", dlg).addEventListener("click", () => {
    const amount = parseNominal(amt.value);
    if (!amount) { toast("Isi nominal dulu ya"); return; }
    const dateVal = $("#recDate", dlg).value;
    const nextAt = dateVal ? new Date(dateVal + "T00:01:00").toISOString() : new Date().toISOString();
    state.recurring.push({ id: uid(), type: $("#recType", dlg).value, amount,
      walletId: $("#recWallet", dlg).value, categoryId: $("#recCat", dlg).value || null,
      title: $("#recTitle", dlg).value.trim(), freq: $("#recFreq", dlg).value,
      day: new Date(nextAt).getDate(), nextAt });
    save(); closeDialog(); runRecurring(); render(); toast("Transaksi berulang dibuat");
  });
}

/* ---------- kalkulator ---------- */
let calcExpr = "";
function calcEvaluate(expr) {
  const clean = String(expr).replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".")
    .replace(/%/g, "/100");
  if (!/^[0-9+\-*/.() ]+$/.test(clean) || !clean.trim()) return null;
  try {
    const v = Function('"use strict"; return (' + clean + ")")();
    return Number.isFinite(v) ? Math.round(v) : null;
  } catch { return null; }
}
function openCalculator(onUse) {
  calcExpr = "";
  const keys = ["C","⌫","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","0","000",".","="];
  const dlg = openDialog(`<h2 class="icon-line">${icon("calculator")} Kalkulator</h2>
    <div class="calc-display" id="calcDisplay" aria-live="polite">0</div>
    <div class="calc-result muted" id="calcResult"></div>
    <div class="calc-grid">
      ${keys.map(k => `<button type="button" class="calc-key ${"÷×−+%".includes(k) ? "calc-op" : ""} ${k === "=" ? "calc-eq" : ""} ${k === "C" ? "calc-clear" : ""}" data-calc="${k}">${k}</button>`).join("")}
    </div>
    <button type="button" class="btn btn-primary btn-block" id="calcUse" style="margin-top:1rem">Pakai sebagai nominal</button>
    <button type="button" class="btn btn-block" id="calcClose" style="margin-top:.6rem">Tutup</button>`, "Kalkulator");
  const draw = () => {
    $("#calcDisplay", dlg).textContent = calcExpr || "0";
    const v = calcEvaluate(calcExpr);
    $("#calcResult", dlg).textContent = /÷\s*0(?![0-9.])/.test(calcExpr)
      ? "Tidak bisa dibagi 0"
      : v !== null && calcExpr ? "= " + rpPlain(v) : "";
  };
  $$("[data-calc]", dlg).forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.calc;
    if (k === "C") calcExpr = "";
    else if (k === "⌫") calcExpr = calcExpr.slice(0, -1);
    else if (k === "=") { const v = calcEvaluate(calcExpr); if (v !== null) calcExpr = String(v); }
    else calcExpr += k === "−" ? "-" : k;
    draw();
  }));
  $("#calcUse", dlg).addEventListener("click", () => {
    const v = calcEvaluate(calcExpr);
    if (v === null || v <= 0) { toast("Hitung dulu sampai hasilnya lebih dari 0 ya"); return; }
    closeDialog();
    if (onUse) onUse(v);
    else { catatPreset = { type: "out", editId: null }; go("catat");
      form.amount = v; const amt = $("#amountInput");
      if (amt) { amt.value = fmtRibuan(v); validateCatat(); } }
  });
  $("#calcClose", dlg).addEventListener("click", closeDialog);
  draw();
}


/* ---------- pengingat harian ---------- */
function jakartaParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit",
    day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const get = type => parts.find(x => x.type === type)?.value || "";
  return { day: `${get("year")}-${get("month")}-${get("day")}`,
           minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}
const jakartaDayKey = () => jakartaParts().day;
const recordedToday = () => state.transactions.some(t => dayKey(t.at) === jakartaDayKey());
function dailyReminderHtml() {
  if (!state.profile.notif || recordedToday()) return "";
  if (state.profile.reminderDismissedDay === jakartaDayKey()) return "";
  return `<div class="warn reminder-box">
    <span class="icon-line">${icon("bell")} <strong>Belum mencatat hari ini.</strong>
    Luangkan semenit yuk, catat pemasukan atau pengeluaran hari ini.</span>
    <span class="row-flex" style="margin-top:.7rem">
      <button type="button" class="btn btn-sm btn-primary" data-reminder-catat>Catat sekarang</button>
      <button type="button" class="btn btn-sm" data-reminder-later>Nanti saja</button>
    </span></div>`;
}
function checkDailyReminder() {
  if (!state.profile.notif || recordedToday()) return;
  const now = jakartaParts();
  const [h, m] = (state.profile.notifTime || "20:00").split(":").map(Number);
  if (now.minutes < h * 60 + m) return;
  if (state.profile.lastNotifiedDay === now.day) return;
  state.profile.lastNotifiedDay = now.day; save();
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      const n = new Notification("NataKas", { body: "Belum mencatat uang hari ini. Yuk catat sebentar." });
      n.onclick = () => { window.focus(); go("catat"); n.close(); };
    } catch { /* banner dalam aplikasi tetap jadi pengingat */ }
  }
  if (page === "beranda") render();
}

/* ---------- render utama ---------- */
const VIEWS = {
  beranda: [viewBeranda, bindBeranda], catat: [viewCatat, bindCatat],
  riwayat: [viewRiwayat, bindRiwayat], dompet: [viewDompet, bindDompet],
  hutang: [viewHutang, bindHutang],
  laporan: [viewLaporan, bindLaporan], profil: [viewProfil, bindProfil],
  kotak: [viewKotak, bindKotak],
};
function render() {
  const [view, bind] = VIEWS[page] || VIEWS.beranda;
  $("#app").innerHTML = view();
  bind();
  if (tutorial.active) requestAnimationFrame(positionTutorial);
}

/* ---------- tutorial interaktif beranimasi ---------- */
const tutorial = { active: false, step: 0, waitEvent: null };
const navTarget = id => () => $$(`[data-nav="${id}"]`).find(el => el.offsetParent !== null) || $(`[data-nav="${id}"]`);
const TUT_STEPS = [
  { id: "welcome", coins: true, title: "Selamat datang di NataKas!",
    body: "Yuk kenalan sebentar. Aku pandu kamu mencatat transaksi pertamamu langsung di aplikasi ini — bukan cuma baca-baca. Siap?" },
  { id: "balance", target: () => $("#balanceCard"), title: "Ini total saldomu",
    body: "Semua uang dari dompetmu dijumlah di kartu ini. Ikon mata di sebelahnya bisa menyembunyikan nominal kalau lagi di tempat ramai." },
  { id: "go-catat", target: navTarget("catat"), wait: "nav:catat", title: "Tekan tombol Catat",
    body: "Di sinilah kamu mencatat pemasukan, pengeluaran, dan transfer. Ayo, tekan tombolnya beneran!" },
  { id: "type", target: () => $("#typeSeg"), wait: "type", title: "Pilih jenisnya",
    body: "Pengeluaran, Pemasukan, atau Transfer antar dompet. Coba tekan salah satu." },
  { id: "amount", target: () => $("#amountInput"), wait: "amount", manualNext: true, title: "Isi nominalnya",
    body: "Ketik nominalnya, atau tekan chip cepat seperti +10rb. Kalau sudah, tekan Lanjut." },
  { id: "category", target: () => $("#categoryArea")?.firstElementChild || $("#walletArea"), title: "Pilih kategori & dompet",
    body: "Kategori bikin laporanmu rapi, dompet menentukan uangnya dari mana. Keduanya sudah terpilih, boleh kamu ganti. Tekan Lanjut kalau sudah pas." },
  { id: "save", target: () => $("#saveTx"), wait: "saved", title: "Simpan transaksinya",
    body: "Tekan Simpan transaksi. Ini beneran tersimpan dan saldomu akan berubah." },
  { id: "success", target: () => $("#balanceCard"), confetti: true, title: "Berhasil!",
    body: "Lihat, total saldomu sudah berubah. Gampang kan?" },
  { id: "go-riwayat", target: navTarget("riwayat"), wait: "nav:riwayat", title: "Cek di Riwayat",
    body: "Semua transaksimu tercatat di Riwayat. Tekan menunya." },
  { id: "riwayat-list", target: () => $("#riwayatList"), title: "Transaksimu ada di sini",
    body: "Ketuk transaksinya kapan pun untuk mengubah atau menghapusnya — saldo akan terkoreksi otomatis." },
  { id: "go-laporan", target: navTarget("laporan"), wait: "nav:laporan", title: "Lihat Laporan",
    body: "Di Laporan kamu bisa melihat ringkasan arus kas. Tekan menunya." },
  { id: "laporan-summary", target: () => $("#laporanSummary"), title: "Ringkasan arus kas",
    body: "Pemasukan, pengeluaran, selisih, dan rincian per kategori ada di sini. Bisa diekspor ke CSV dan PDF juga." },
  { id: "go-hutang", target: navTarget("hutang"), wait: "nav:hutang", title: "Terakhir, halaman Hutang",
    body: "Hutang, piutang, dan cicilan barang punya halaman sendiri. Tekan menu Hutang." },
  { id: "add-credit", target: () => $("#addCredit"), finish: true, title: "Beli barang nyicil?",
    body: "Catat sebagai Kredit barang di sini, misalnya beli HP online nyicil. Dompet lain bisa ditambah dari menu layanan Dompet di Beranda. Tutorial selesai — selamat mencatat!" },
];
function startTutorial(replay = false) {
  tutorial.active = true; tutorial.step = 0;
  if (page !== "beranda") { page = "beranda"; renderNav(); render(); }
  showTutorialStep();
}
function endTutorial(doneMsg) {
  tutorial.active = false; tutorial.waitEvent = null;
  state.tutorialDone = true; save();
  $("#tutorialRoot").innerHTML = "";
  if (doneMsg) toast(doneMsg);
}
function showTutorialStep() {
  const step = TUT_STEPS[tutorial.step];
  if (!step) { endTutorial("Tutorial selesai"); return; }
  tutorial.waitEvent = step.wait || null;
  const isAction = !!step.wait;
  $("#tutorialRoot").innerHTML = `
    <div class="tut-overlay" aria-hidden="true"></div>
    <div class="tut-spot tut-pulse" id="tutSpot" hidden></div>
    <div class="tut-hand" id="tutHand" hidden aria-hidden="true">${icon("hand")}</div>
    <div class="tut-card" id="tutCard" role="dialog" aria-label="Tutorial: ${esc(step.title)}">
      ${step.coins ? `<div class="tut-coins" aria-hidden="true"><span>${icon("coins")}</span><span>${icon("banknote")}</span><span>${icon("coins")}</span></div>` : ""}
      <h2>${esc(step.title)}</h2>
      <p class="muted">${esc(step.body)}</p>
      <div class="tut-dots" aria-hidden="true">${TUT_STEPS.map((_, i) =>
        `<span class="${i <= tutorial.step ? "on" : ""}"></span>`).join("")}</div>
      <div class="row-flex">
        <button type="button" class="btn btn-sm btn-ghost" id="tutSkipAll">Lewati tutorial</button>
        <span class="spacer"></span>
        ${isAction ? `<button type="button" class="btn btn-sm" id="tutSkipStep">Lewati langkah ini</button>` : ""}
        ${tutorial.step > 0 && !isAction ? `<button type="button" class="btn btn-sm" id="tutBack">Kembali</button>` : ""}
        ${!isAction || step.manualNext ? `<button type="button" class="btn btn-sm btn-primary" id="tutNext" ${step.manualNext ? "disabled" : ""}>${step.finish ? "Selesai" : "Lanjut"}</button>` : ""}
      </div>
      <p class="muted small" style="margin-top:.5rem">Langkah ${tutorial.step + 1} dari ${TUT_STEPS.length}</p>
    </div>`;
  $("#tutSkipAll").addEventListener("click", () => endTutorial("Tutorial dilewati. Bisa diulang dari Profil ya!"));
  $("#tutSkipStep")?.addEventListener("click", skipTutorialStep);
  $("#tutBack")?.addEventListener("click", () => { tutorial.step--; showTutorialStep(); });
  $("#tutNext")?.addEventListener("click", () => {
    if (step.finish) endTutorial("Tutorial selesai Selamat mencatat!");
    else { tutorial.step++; showTutorialStep(); }
  });
  if (step.confetti) launchConfetti();
  requestAnimationFrame(positionTutorial);
}
function skipTutorialStep() {
  const step = TUT_STEPS[tutorial.step];
  // pastikan halaman berikutnya masuk akal walau langkah dilewati
  const navPage = { "go-catat": "catat", "save": "beranda", "go-riwayat": "riwayat",
                    "go-laporan": "laporan", "go-hutang": "hutang" }[step.id];
  tutorial.step++;
  if (navPage && page !== navPage) { page = navPage; renderNav(); render(); }
  showTutorialStep();
}
function tutorialNotify(event) {
  if (!tutorial.active || tutorial.waitEvent !== event) return;
  const step = TUT_STEPS[tutorial.step];
  if (step.manualNext) { const b = $("#tutNext"); if (b) b.disabled = false; return; }
  tutorial.waitEvent = null;
  setTimeout(() => { if (tutorial.active) { tutorial.step++; showTutorialStep(); } }, 350);
}
function tutorialOnNavigate(p) {
  if (tutorial.active) tutorialNotify("nav:" + p);
}
function positionTutorial() {
  if (!tutorial.active) return;
  const step = TUT_STEPS[tutorial.step];
  const spot = $("#tutSpot"), hand = $("#tutHand"), card = $("#tutCard");
  if (!card) return;
  const target = step.target ? step.target() : null;
  if (!target) {
    spot.hidden = true; hand.hidden = true;
    card.style.left = "50%"; card.style.top = "50%";
    card.style.transform = "translate(-50%,-50%)";
    return;
  }
  const tr = target.getBoundingClientRect();
  if (tr.top < 70 || tr.bottom > innerHeight - 40)
    target.scrollIntoView({ block: "center", behavior: "smooth" });
  setTimeout(() => {
    if (!tutorial.active || !$("#tutSpot")) return;
    const r = target.getBoundingClientRect(), pad = 8;
    spot.hidden = false;
    spot.style.left = (r.left - pad) + "px"; spot.style.top = (r.top - pad) + "px";
    spot.style.width = (r.width + pad * 2) + "px"; spot.style.height = (r.height + pad * 2) + "px";
    hand.hidden = false;
    hand.style.left = Math.min(innerWidth - 50, r.left + r.width / 2) + "px";
    hand.style.top = (r.bottom + 6) + "px";
    card.style.transform = "";
    const cardW = Math.min(400, innerWidth - 32);
    card.style.left = Math.max(16, Math.min(innerWidth - cardW - 16, r.left + r.width / 2 - cardW / 2)) + "px";
    const below = r.bottom + 70, cardH = card.offsetHeight || 240;
    card.style.top = (below + cardH < innerHeight ? below : Math.max(16, r.top - cardH - 24)) + "px";
  }, 60);
}
function launchConfetti() {
  const pieces = ["sparkles","coins","star","heart","gift"];
  for (let i = 0; i < 26; i++) {
    const el = document.createElement("div");
    el.className = "confetti"; el.innerHTML = icon(pieces[i % pieces.length]);
    el.style.left = (8 + Math.random() * 84) + "vw";
    el.style.top = "-4vh";
    el.style.animationDelay = (Math.random() * 0.5) + "s";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }
}
addEventListener("resize", positionTutorial);
addEventListener("scroll", () => { if (tutorial.active) positionTutorial(); }, { passive: true });

/* ---------- init ---------- */
$("#eyeBtn").addEventListener("click", toggleHide);
$("#bellBtn").addEventListener("click", () => { page = "kotak"; renderNav(); render(); });
$("#avatarBtn").addEventListener("click", () => go("profil"));
$("#installBtn").addEventListener("click", () => {
  toast("Di browser HP: buka menu browser, lalu pilih Tambahkan ke layar utama");
});
applyTheme();
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applyTheme);
runRecurring();
$("#calcTopBtn").innerHTML = icon("calculator");
$("#installBtn").innerHTML = icon("smartphone") + " Install Aplikasi";
$("#bellBtn").insertAdjacentHTML("afterbegin", icon("bell"));
renderNav();
render();
checkDailyReminder();
setInterval(checkDailyReminder, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkDailyReminder(); });
$("#calcTopBtn")?.addEventListener("click", () => openCalculator(null));
if (state.profile.pinHash && !pinUnlocked) showPinLock();
else if (!state.tutorialDone) setTimeout(() => startTutorial(false), 600);
