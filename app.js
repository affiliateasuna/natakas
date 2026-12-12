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
const CAT_ICONS = ["🍔","🚌","🛍️","🎓","🍿","💼","💰","🎁","🏠","💊","📱","⚡","🐷","❤️","⭐","🧾"];

function seedState() {
  return {
    profile: { name: "", hideAmounts: false, notif: false },
    wallets: [{ id: uid(), name: "Tunai", type: "Cash", color: "#FFD93D", initial: 0 }],
    categories: [
      ...[["Makan","🍔","#FFB26B"],["Transport","🚌","#9FD3EE"],["Belanja","🛍️","#F7A8BC"],
          ["Kuliah","🎓","#C3B2F7"],["Jajan","🍿","#FFD93D"],["Lainnya","🧾","#B8C0CC"]]
        .map(([name,icon,color]) => ({ id: uid(), name, icon, color, type: "out" })),
      ...[["Gaji","💼","#A7E8BD"],["Komisi","💰","#FFD93D"],["Hadiah","🎁","#F7A8BC"],["Lainnya","⭐","#B8C0CC"]]
        .map(([name,icon,color]) => ({ id: uid(), name, icon, color, type: "in" })),
    ],
    transactions: [],
    messages: [{ id: uid(), from: "System", title: "Selamat datang di NataKas!",
      body: "Halo! Terima kasih sudah memakai NataKas. Mulai catat pemasukan dan pengeluaranmu lewat tombol Catat. Datamu tersimpan aman di browser ini — jangan lupa ekspor cadangan JSON di menu Profil sesekali ya.",
      at: new Date().toISOString(), read: false }],
    tutorialDone: false,
  };
}
let state;
try { state = JSON.parse(localStorage.getItem(LS_KEY)) || seedState(); }
catch { state = seedState(); }
if (!state.wallets?.length) state = seedState();
function save() { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
save();

/* ---------- format ---------- */
const rpFmt = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
function rp(n) { return state.profile.hideAmounts ? "Rp ••••••" : rpFmt.format(Math.round(n || 0)); }
function rpPlain(n) { return rpFmt.format(Math.round(n || 0)); }
const TZ = "Asia/Jakarta";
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
      if (t.walletId === id) bal -= t.amount;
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
function sumType(txs, type) { return txs.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0); }

/* ---------- navigasi ---------- */
const PAGES = [
  { id: "beranda", label: "Beranda", icon: "🏠" },
  { id: "riwayat", label: "Riwayat", icon: "🧾" },
  { id: "catat", label: "Catat", icon: "➕" },
  { id: "dompet", label: "Dompet", icon: "👛" },
  { id: "laporan", label: "Laporan", icon: "📊" },
  { id: "profil", label: "Profil", icon: "🙂" },
];
let page = "beranda";
let catatPreset = { type: "out", editId: null };
let riwayatFilter = { type: "all", wallet: "all" };
let laporanState = { period: "month", wallet: "all", from: "", to: "" };

function renderNav() {
  $("#sideNav").innerHTML = PAGES.map(p =>
    `<button type="button" class="nav-item ${page===p.id?"active":""}" data-nav="${p.id}" ${page===p.id?'aria-current="page"':""}><span aria-hidden="true">${p.icon}</span>${p.label}</button>`).join("");
  const bn = PAGES.slice(0, 5);
  $("#bottomNav").innerHTML = `<div class="bottom-nav-inner">` + bn.map(p => p.id === "catat"
    ? `<button type="button" class="bn-item ${page===p.id?"active":""}" data-nav="catat" aria-label="Catat transaksi"><span class="bn-catat" aria-hidden="true">+</span>Catat</button>`
    : `<button type="button" class="bn-item ${page===p.id?"active":""}" data-nav="${p.id}"><span class="bn-ico" aria-hidden="true">${p.icon}</span>${p.label}</button>`).join("") + `</div>`;
  $$("[data-nav]").forEach(b => b.addEventListener("click", () => go(b.dataset.nav)));
  const unread = state.messages.filter(m => !m.read).length;
  const badge = $("#bellBadge");
  badge.hidden = unread === 0; badge.textContent = unread;
  $("#eyeBtn").textContent = state.profile.hideAmounts ? "🙈" : "👁️";
  $("#eyeBtn").setAttribute("aria-pressed", String(state.profile.hideAmounts));
  $("#avatarBtn").textContent = (state.profile.name || "H").trim().charAt(0).toUpperCase() || "H";
}
function go(p) {
  page = p; renderNav(); render();
  window.scrollTo({ top: 0 });
  tutorialOnNavigate(p);
}
function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = msg;
  $("#toastRoot").appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/* ---------- komponen kecil ---------- */
function txRow(t) {
  const cat = categoryOf(t.categoryId);
  let icon = "🔁", bg = "#E2EDFF", title = t.title, amt, cls;
  if (t.type === "transfer") {
    title = t.title || `Transfer ${walletName(t.walletId)} → ${walletName(t.toWalletId)}`;
    amt = rp(t.amount); cls = "trc";
  } else {
    icon = cat?.icon || "🧾"; bg = cat?.color || "#EEE";
    title = t.title || cat?.name || (t.type === "in" ? "Pemasukan" : "Pengeluaran");
    amt = (t.type === "in" ? "+" : "−") + rp(t.amount);
    cls = t.type === "in" ? "pos" : "neg";
  }
  const sub = t.type === "transfer"
    ? `${walletName(t.walletId)} → ${walletName(t.toWalletId)} · ${fmtTime(t.at)}`
    : `${cat?.name || "Tanpa kategori"} · ${walletName(t.walletId)} · ${fmtTime(t.at)}`;
  return `<button type="button" class="tx-row" data-tx="${t.id}" aria-label="Ubah transaksi ${esc(title)}">
    <span class="tx-ico" style="background:${bg}" aria-hidden="true">${icon}</span>
    <span class="tx-main"><span class="tx-title">${esc(title)}</span><br><span class="muted small">${esc(sub)}</span></span>
    <span class="tx-amt ${cls}">${amt}</span></button>`;
}
function bindTxRows(root = document) {
  $$("[data-tx]", root).forEach(b => b.addEventListener("click", () => {
    const t = state.transactions.find(x => x.id === b.dataset.tx);
    if (t) { catatPreset = { type: t.type, editId: t.id }; go("catat"); }
  }));
}

/* ---------- Beranda ---------- */
function viewBeranda() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthTx = txInRange(start, Date.now() + 864e5, "all");
  const recent = [...state.transactions].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);
  const name = state.profile.name?.trim();
  return `
  <h1>Halo${name ? ", " + esc(name) : ""} 👋</h1>
  <p class="sub">Yuk, catat uangmu hari ini.</p>
  <section class="card balance-card" id="balanceCard" aria-label="Total saldo">
    <div class="balance-label">TOTAL SALDO
      <button type="button" class="eye-inline" id="eyeInline" aria-label="Sembunyikan atau tampilkan nominal">${state.profile.hideAmounts ? "🙈" : "👁️"}</button>
    </div>
    <div class="balance-amount" id="balanceAmount">${rp(totalBalance())}</div>
    <div class="balance-meta"><span>${esc((name || "PENGGUNA NATAKAS").toUpperCase())}</span><span>${state.wallets.length} DOMPET</span></div>
  </section>
  <div id="walletChips">
    ${state.wallets.map(w => `<button type="button" class="wallet-chip" data-goto-dompet>
      <span><span class="wallet-dot" style="background:${w.color}"></span>${esc(w.name)} <span class="muted small">· ${esc(w.type)}</span></span>
      <span>${rp(walletBalance(w.id))}</span></button>`).join("")}
  </div>
  <div class="grid-3" style="margin-bottom:1.1rem">
    <button type="button" class="quick q-in" data-quick="in"><span class="q-ico" aria-hidden="true">↙️</span>Pemasukan</button>
    <button type="button" class="quick q-out" data-quick="out"><span class="q-ico" aria-hidden="true">↗️</span>Pengeluaran</button>
    <button type="button" class="quick q-tr" data-quick="transfer"><span class="q-ico" aria-hidden="true">🔁</span>Transfer</button>
  </div>
  <section class="card" aria-label="Ringkasan bulan ini">
    <h2>${monthLabel()}</h2>
    <div class="grid-2">
      <div><div class="muted small">Pemasukan</div><div class="pos" style="font-size:1.3rem;font-weight:900">${rp(sumType(monthTx, "in"))}</div></div>
      <div><div class="muted small">Pengeluaran</div><div class="neg" style="font-size:1.3rem;font-weight:900">${rp(sumType(monthTx, "out"))}</div></div>
    </div>
  </section>
  <section aria-label="Transaksi terbaru">
    <div class="row-flex"><h2>Transaksi terbaru</h2><span class="spacer"></span>
    <button type="button" class="btn btn-sm" data-goto-riwayat>Lihat semua</button></div>
    ${recent.length ? recent.map(txRow).join("") : `<div class="card empty">Belum ada transaksi. Mulai catat sekarang!</div>`}
  </section>`;
}
function bindBeranda() {
  $("#eyeInline")?.addEventListener("click", toggleHide);
  $$("[data-quick]").forEach(b => b.addEventListener("click", () => {
    catatPreset = { type: b.dataset.quick, editId: null }; go("catat");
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
  if (edit) return { ...edit };
  const type = catatPreset.type || "out";
  return {
    id: null, type, amount: 0,
    walletId: state.wallets[0]?.id, toWalletId: state.wallets[1]?.id || state.wallets[0]?.id,
    categoryId: state.categories.find(c => c.type === (type === "in" ? "in" : "out"))?.id || null,
    title: "", at: new Date().toISOString(),
  };
}
function viewCatat() {
  form = freshForm();
  const editing = !!form.id;
  return `
  <h1>${editing ? "Ubah Transaksi" : "Catat Transaksi"}</h1>
  <p class="sub">Pilih jenis, isi nominal, simpan. Selesai.</p>
  <div class="card">
    <div class="seg" role="group" aria-label="Jenis transaksi" id="typeSeg">
      <button type="button" data-type="out">↗️ Pengeluaran</button>
      <button type="button" data-type="in">↙️ Pemasukan</button>
      <button type="button" data-type="transfer">🔁 Transfer</button>
    </div>
    <div class="field">
      <label for="amountInput">Nominal (Rp)</label>
      <input class="input amount-input" id="amountInput" type="number" inputmode="numeric" min="0" step="any" placeholder="0" value="${form.amount || ""}">
      <div class="chips" aria-label="Nominal cepat">
        ${[5000,10000,20000,50000,100000].map(v => `<button type="button" class="chip" data-add="${v}">+${v/1000}rb</button>`).join("")}
      </div>
    </div>
    <div id="walletArea"></div>
    <div id="categoryArea"></div>
    <h2 style="margin-top:1.2rem">Detail (opsional)</h2>
    <div class="field">
      <label for="titleInput">Judul / catatan</label>
      <input class="input" id="titleInput" type="text" placeholder="mis. Makan siang di warteg" value="${esc(form.title)}">
    </div>
    <div class="field">
      <label for="timeInput">Waktu</label>
      <div class="row-flex"><span id="timeLabel" style="font-weight:900">${fmtDateTime(form.at)}</span>
      <button type="button" class="btn btn-sm" id="timeToggle">Ubah</button></div>
      <input class="input" id="timeInput" type="datetime-local" value="${toLocalInput(form.at)}" hidden style="margin-top:.6rem">
    </div>
    <button type="button" class="btn btn-primary btn-block" id="saveTx" disabled>Simpan transaksi</button>
    ${editing ? `<button type="button" class="btn btn-block" id="deleteTx" style="margin-top:.7rem;color:var(--red)">🗑️ Hapus transaksi</button>` : ""}
  </div>`;
}
function walletOptions(selected) {
  return state.wallets.map(w =>
    `<option value="${w.id}" ${w.id===selected?"selected":""}>${esc(w.name)} · ${rpPlain(walletBalance(w.id))}</option>`).join("");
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
      <button type="button" class="btn btn-sm" id="swapWallet" style="margin-bottom:1rem">⇅ Tukar dompet</button>`;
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
  const ca = $("#categoryArea");
  if (form.type === "transfer") { ca.innerHTML = ""; }
  else {
    const cats = state.categories.filter(c => c.type === form.type);
    if (!cats.some(c => c.id === form.categoryId)) form.categoryId = cats[0]?.id || null;
    ca.innerHTML = `<div class="field"><div class="row-flex"><label style="margin:0">Kategori</label>
      <span class="spacer"></span><button type="button" class="btn btn-sm" id="manageCat">Kelola</button></div>
      <div class="cat-grid" style="margin-top:.6rem" id="catGrid">
        ${cats.length ? cats.map(c => `<button type="button" class="cat-chip ${c.id===form.categoryId?"active":""}" data-cat="${c.id}" aria-pressed="${c.id===form.categoryId}">
          <span class="cat-ico" style="background:${c.color}" aria-hidden="true">${c.icon}</span>${esc(c.name)}</button>`).join("")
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
  const ok = form.amount > 0 && form.walletId &&
    (form.type !== "transfer" || (state.wallets.length >= 2 && form.toWalletId && form.toWalletId !== form.walletId));
  btn.disabled = !ok;
}
function bindCatat() {
  renderCatatParts();
  $$("#typeSeg button").forEach(b => b.addEventListener("click", () => {
    form.type = b.dataset.type; renderCatatParts(); tutorialNotify("type");
  }));
  const amt = $("#amountInput");
  amt.addEventListener("input", () => { form.amount = Number(amt.value) || 0; validateCatat(); tutorialNotify("amount"); });
  $$("[data-add]").forEach(b => b.addEventListener("click", () => {
    form.amount = (Number(amt.value) || 0) + Number(b.dataset.add);
    amt.value = form.amount; validateCatat(); tutorialNotify("amount");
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
      state.transactions = state.transactions.filter(t => t.id !== form.id);
      save(); toast("Transaksi dihapus"); catatPreset = { type: "out", editId: null }; go("riwayat");
    }));
}
function saveTx() {
  const data = {
    id: form.id || uid(), type: form.type, amount: Math.round(form.amount),
    walletId: form.walletId, toWalletId: form.type === "transfer" ? form.toWalletId : null,
    categoryId: form.type === "transfer" ? null : form.categoryId,
    title: form.title.trim(), at: form.at,
  };
  if (form.id) state.transactions = state.transactions.map(t => t.id === form.id ? data : t);
  else state.transactions.push(data);
  save();
  toast(form.id ? "Transaksi diperbarui ✅" : "Transaksi tersimpan ✅");
  const wasNew = !form.id;
  catatPreset = { type: "out", editId: null };
  go("beranda");
  if (wasNew) tutorialNotify("saved");
}

/* kelola kategori */
function openCategoryManager(initialTab = "out") {
  let tab = initialTab, color = COLORS[0], icon = CAT_ICONS[0];
  const dlg = openDialog(`<h2>Kelola kategori</h2>
    <div class="seg" role="group" aria-label="Jenis kategori">
      <button type="button" data-tab="out">Pengeluaran</button>
      <button type="button" data-tab="in">Pemasukan</button>
    </div>
    <div class="field"><label for="catName">Nama kategori baru</label>
      <input class="input" id="catName" type="text" placeholder="mis. Makan, Gaji, Transport"></div>
    <div class="field"><label>Pilih warna</label><div class="color-row" id="catColors">
      ${COLORS.map(c => `<button type="button" class="swatch" data-color="${c}" style="background:${c}" aria-label="Pilih warna ${c}"></button>`).join("")}
    </div></div>
    <div class="field"><label>Pilih ikon</label><div class="icon-row" id="catIcons">
      ${CAT_ICONS.map(i => `<button type="button" class="icon-pick" data-icon="${i}" aria-label="Pilih ikon ${i}">${i}</button>`).join("")}
    </div></div>
    <button type="button" class="btn btn-primary btn-block" id="addCat">Tambah</button>
    <div id="catList" style="margin-top:1.1rem"></div>
    <button type="button" class="btn btn-block" id="closeCat" style="margin-top:.8rem">Tutup</button>`, "Kelola kategori");
  function draw() {
    $$("[data-tab]", dlg).forEach(b => b.className = b.dataset.tab === tab ? "active" : "");
    $$("#catColors .swatch", dlg).forEach(b => b.classList.toggle("active", b.dataset.color === color));
    $$("#catIcons .icon-pick", dlg).forEach(b => b.classList.toggle("active", b.dataset.icon === icon));
    const cats = state.categories.filter(c => c.type === tab);
    $("#catList", dlg).innerHTML = cats.length ? cats.map(c => `
      <div class="row-flex" style="margin-bottom:.55rem">
        <span class="cat-ico" style="background:${c.color}" aria-hidden="true">${c.icon}</span>
        <strong>${esc(c.name)}</strong><span class="spacer"></span>
        <button type="button" class="btn btn-sm" data-del-cat="${c.id}" aria-label="Hapus kategori ${esc(c.name)}">Hapus</button>
      </div>`).join("")
      : `<p class="muted">Belum ada kategori ${tab === "out" ? "pengeluaran" : "pemasukan"}. Tambahkan di atas.</p>`;
    $$("[data-del-cat]", dlg).forEach(b => b.addEventListener("click", () => {
      state.categories = state.categories.filter(c => c.id !== b.dataset.delCat);
      save(); draw(); if (page === "catat") renderCatatParts();
    }));
  }
  $$("[data-tab]", dlg).forEach(b => b.addEventListener("click", () => { tab = b.dataset.tab; draw(); }));
  $$("#catColors .swatch", dlg).forEach(b => b.addEventListener("click", () => { color = b.dataset.color; draw(); }));
  $$("#catIcons .icon-pick", dlg).forEach(b => b.addEventListener("click", () => { icon = b.dataset.icon; draw(); }));
  $("#addCat", dlg).addEventListener("click", () => {
    const name = $("#catName", dlg).value.trim();
    if (!name) { toast("Isi nama kategori dulu ya"); return; }
    state.categories.push({ id: uid(), name, icon, color, type: tab });
    save(); $("#catName", dlg).value = ""; draw();
    if (page === "catat") renderCatatParts();
    toast("Kategori ditambah ✅");
  });
  $("#closeCat", dlg).addEventListener("click", closeDialog);
  draw();
}

/* ---------- Riwayat ---------- */
function viewRiwayat() {
  let txs = [...state.transactions].sort((a, b) => new Date(b.at) - new Date(a.at));
  if (riwayatFilter.type !== "all") txs = txs.filter(t => t.type === riwayatFilter.type);
  if (riwayatFilter.wallet !== "all")
    txs = txs.filter(t => t.walletId === riwayatFilter.wallet || t.toWalletId === riwayatFilter.wallet);
  let html = `<h1>Riwayat</h1><p class="sub">Semua transaksi kamu, terbaru di atas. Ketuk untuk mengubah.</p>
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
    if (k !== lastDay) { html += `<div class="tx-group">${dayLabel(t.at)}</div>`; lastDay = k; }
    html += txRow(t);
  }
  return html + `</div>`;
}
function bindRiwayat() {
  $$("[data-rf]").forEach(b => b.addEventListener("click", () => { riwayatFilter.type = b.dataset.rf; render(); }));
  $("#riwayatWallet").addEventListener("change", e => { riwayatFilter.wallet = e.target.value; render(); });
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
  <button type="button" class="btn btn-primary btn-block" id="addWallet">➕ Tambah dompet</button>`;
}
function bindDompet() {
  $("#addWallet").addEventListener("click", () => openWalletDialog(null));
  $$("[data-edit-wallet]").forEach(b => b.addEventListener("click", () =>
    openWalletDialog(state.wallets.find(w => w.id === b.dataset.editWallet))));
  $$("[data-del-wallet]").forEach(b => b.addEventListener("click", () => {
    const w = state.wallets.find(x => x.id === b.dataset.delWallet);
    const used = state.transactions.some(t => t.walletId === w.id || t.toWalletId === w.id);
    if (used) { toast("Dompet ini punya transaksi, jadi tidak bisa dihapus"); return; }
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
    ${wallet ? `<p class="muted small">Saldo berubah lewat transaksi. Untuk koreksi, catat pemasukan/pengeluaran.</p>`
      : `<div class="field"><label for="wInitial">Saldo awal (Rp)</label>
         <input class="input" id="wInitial" type="number" inputmode="numeric" min="0" placeholder="0"></div>`}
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
    if (wallet) Object.assign(wallet, { name, type, color });
    else state.wallets.push({ id: uid(), name, type, color, initial: Math.max(0, Number($("#wInitial", dlg).value) || 0) });
    save(); closeDialog(); toast("Dompet tersimpan ✅"); render();
  });
  draw(); validate();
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
    for (const t of txs.filter(t => t.type === type)) {
      const cat = categoryOf(t.categoryId);
      const key = cat?.name || "Tanpa kategori";
      const cur = map.get(key) || { name: key, icon: cat?.icon || "🧾", color: cat?.color || "#EEE", total: 0 };
      cur.total += t.amount; map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => b.total - a.total);
  };
  return { txs, income: sumType(txs, "in"), expense: sumType(txs, "out"),
           outCats: perCat("out"), inCats: perCat("in") };
}
function catBars(list, total, color) {
  if (!list.length) return "";
  return list.map(c => `<div class="cat-report">
    <div class="cat-report-head"><span>${c.icon} ${esc(c.name)}</span><span>${rp(c.total)}</span></div>
    <div class="bar-track"><div class="bar-fill" style="width:${total ? Math.max(3, c.total/total*100) : 0}%;background:${color}"></div></div>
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
    <button type="button" class="btn" id="exportCsv">⬇️ CSV</button>
    <button type="button" class="btn" id="exportPdf">⬇️ PDF</button>
  </div>
  <div class="grid-3" id="laporanSummary" style="margin-bottom:1.1rem">
    <div class="card" style="margin:0"><div class="muted small">Pemasukan</div>
      <div class="pos" style="font-size:1.25rem;font-weight:900">${rp(d.income)}</div></div>
    <div class="card" style="margin:0"><div class="muted small">Pengeluaran</div>
      <div class="neg" style="font-size:1.25rem;font-weight:900">${rp(d.expense)}</div></div>
    <div class="card" style="margin:0"><div class="muted small">Selisih</div>
      <div class="trc" style="font-size:1.25rem;font-weight:900">${rp(d.income - d.expense)}</div></div>
  </div>
  <section class="card" aria-label="Per kategori">
    <h2>Per kategori</h2>
    ${d.txs.length ? `
      ${d.outCats.length ? `<h3>Pengeluaran</h3>${catBars(d.outCats, d.expense, "var(--red)")}` : ""}
      ${d.inCats.length ? `<h3>Pemasukan</h3>${catBars(d.inCats, d.income, "var(--green)")}` : ""}
      ${!d.outCats.length && !d.inCats.length ? `<p class="muted">Hanya ada transfer pada periode ini.</p>` : ""}`
    : `<div class="empty">Belum ada transaksi pada periode ini.</div>`}
  </section>`;
}
function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exportCsv() {
  const d = laporanData();
  const rows = [["Tanggal","Jenis","Kategori","Judul","Dompet","Ke dompet","Nominal"]];
  for (const t of d.txs) rows.push([
    fmtDateTime(t.at),
    t.type === "in" ? "Pemasukan" : t.type === "out" ? "Pengeluaran" : "Transfer",
    categoryOf(t.categoryId)?.name || "", t.title || "",
    walletName(t.walletId), t.toWalletId ? walletName(t.toWalletId) : "", t.amount,
  ]);
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  download("laporan-natakas.csv", "﻿" + csv, "text/csv;charset=utf-8");
  toast("CSV diunduh ✅");
}
function exportPdf() {
  const d = laporanData();
  $("#printArea").innerHTML = `<h1>Laporan NataKas</h1>
    <p>Periode: ${esc({month:"Bulan ini","30d":"30 hari",year:"Tahun ini",custom:"Custom"}[laporanState.period])}
    · Dicetak ${fmtDateTime(new Date().toISOString())}</p>
    <p><strong>Pemasukan:</strong> ${rpPlain(d.income)} &nbsp; <strong>Pengeluaran:</strong> ${rpPlain(d.expense)}
    &nbsp; <strong>Selisih:</strong> ${rpPlain(d.income - d.expense)}</p>
    <table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Kategori</th><th>Judul</th><th>Dompet</th><th>Nominal</th></tr></thead>
    <tbody>${d.txs.map(t => `<tr><td>${fmtDateTime(t.at)}</td>
      <td>${t.type==="in"?"Pemasukan":t.type==="out"?"Pengeluaran":"Transfer"}</td>
      <td>${esc(categoryOf(t.categoryId)?.name || "-")}</td><td>${esc(t.title || "-")}</td>
      <td>${esc(walletName(t.walletId))}${t.toWalletId ? " → " + esc(walletName(t.toWalletId)) : ""}</td>
      <td>${rpPlain(t.amount)}</td></tr>`).join("") || `<tr><td colspan="6">Tidak ada transaksi.</td></tr>`}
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
  $("#exportCsv").addEventListener("click", exportCsv);
  $("#exportPdf").addEventListener("click", exportPdf);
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
    <div class="row-flex"><div style="flex:1"><strong>Notifikasi pengingat</strong><br>
      <span class="muted small">Ingatkan aku mencatat keuangan.</span></div>
      <label class="switch"><input type="checkbox" id="notifToggle" ${p.notif ? "checked" : ""} aria-label="Aktifkan notifikasi"><span class="track"></span></label></div>
  </section>
  <section class="card">
    <h2>Tutorial</h2>
    <p class="muted">Jalankan lagi panduan interaktifnya kapan pun, datamu tidak akan hilang.</p>
    <button type="button" class="btn btn-primary" id="replayTutorial">▶️ Ulangi tutorial</button>
  </section>
  <section class="card">
    <h2>Cadangan data</h2>
    <p class="muted">Ekspor data sebagai JSON untuk cadangan atau pindah perangkat, lalu impor di perangkat lain.</p>
    <div class="row-flex">
      <button type="button" class="btn" id="exportJson">⬇️ Ekspor JSON</button>
      <label class="btn" for="importFile" style="cursor:pointer">⬆️ Impor JSON</label>
      <input type="file" id="importFile" accept="application/json" hidden>
    </div>
  </section>`;
}
function bindProfil() {
  $("#saveProfile").addEventListener("click", () => {
    state.profile.name = $("#profileName").value.trim(); save(); renderNav(); render(); toast("Profil tersimpan ✅");
  });
  $("#hideToggle").addEventListener("change", e => {
    state.profile.hideAmounts = e.target.checked; save(); renderNav();
  });
  $("#notifToggle").addEventListener("change", async e => {
    state.profile.notif = e.target.checked; save();
    if (e.target.checked && "Notification" in window && Notification.permission === "default") {
      const res = await Notification.requestPermission().catch(() => "denied");
      toast(res === "granted" ? "Notifikasi aktif ✅" : "Izin notifikasi belum diberikan browser");
    } else toast(e.target.checked ? "Pengingat aktif ✅" : "Pengingat mati");
  });
  $("#replayTutorial").addEventListener("click", () => { go("beranda"); startTutorial(true); });
  $("#exportJson").addEventListener("click", () => {
    download("natakas-cadangan.json", JSON.stringify(state, null, 2), "application/json");
    toast("Cadangan diunduh ✅");
  });
  $("#importFile").addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    file.text().then(text => {
      const data = JSON.parse(text);
      if (!Array.isArray(data.wallets) || !Array.isArray(data.transactions)) throw new Error("format");
      confirmDialog("Impor data?", "Data saat ini akan diganti dengan isi file cadangan.", "Ya, impor", () => {
        state = { ...seedState(), ...data, profile: { name: "", hideAmounts: false, notif: false, ...(data.profile || {}) } }; save(); renderNav(); go("beranda"); toast("Data berhasil diimpor ✅");
      });
    }).catch(() => toast("File cadangan tidak valid"));
    e.target.value = "";
  });
}

/* ---------- render utama ---------- */
const VIEWS = {
  beranda: [viewBeranda, bindBeranda], catat: [viewCatat, bindCatat],
  riwayat: [viewRiwayat, bindRiwayat], dompet: [viewDompet, bindDompet],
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
  { id: "welcome", coins: true, title: "Selamat datang di NataKas! 🎉",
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
  { id: "success", target: () => $("#balanceCard"), confetti: true, title: "Berhasil! 🎊",
    body: "Lihat, total saldomu sudah berubah. Gampang kan?" },
  { id: "go-riwayat", target: navTarget("riwayat"), wait: "nav:riwayat", title: "Cek di Riwayat",
    body: "Semua transaksimu tercatat di Riwayat. Tekan menunya." },
  { id: "riwayat-list", target: () => $("#riwayatList"), title: "Transaksimu ada di sini",
    body: "Ketuk transaksinya kapan pun untuk mengubah atau menghapusnya — saldo akan terkoreksi otomatis." },
  { id: "go-laporan", target: navTarget("laporan"), wait: "nav:laporan", title: "Lihat Laporan",
    body: "Di Laporan kamu bisa melihat ringkasan arus kas. Tekan menunya." },
  { id: "laporan-summary", target: () => $("#laporanSummary"), title: "Ringkasan arus kas",
    body: "Pemasukan, pengeluaran, selisih, dan rincian per kategori ada di sini. Bisa diekspor ke CSV dan PDF juga." },
  { id: "go-dompet", target: navTarget("dompet"), wait: "nav:dompet", title: "Terakhir, menu Dompet",
    body: "Kamu mulai dengan dompet Tunai. Tekan menu Dompet." },
  { id: "add-wallet", target: () => $("#addWallet"), finish: true, title: "Tambah dompet lain",
    body: "Punya rekening bank atau e-wallet? Tambahkan di sini biar saldonya kepisah rapi. Tutorial selesai — selamat mencatat! 💪" },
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
  if (!step) { endTutorial("Tutorial selesai 🎉"); return; }
  tutorial.waitEvent = step.wait || null;
  const isAction = !!step.wait;
  $("#tutorialRoot").innerHTML = `
    <div class="tut-overlay" aria-hidden="true"></div>
    <div class="tut-spot tut-pulse" id="tutSpot" hidden></div>
    <div class="tut-hand" id="tutHand" hidden aria-hidden="true">👆</div>
    <div class="tut-card" id="tutCard" role="dialog" aria-label="Tutorial: ${esc(step.title)}">
      ${step.coins ? `<div class="tut-coins" aria-hidden="true"><span>🪙</span><span>💰</span><span>🪙</span></div>` : ""}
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
    if (step.finish) endTutorial("Tutorial selesai 🎉 Selamat mencatat!");
    else { tutorial.step++; showTutorialStep(); }
  });
  if (step.confetti) launchConfetti();
  requestAnimationFrame(positionTutorial);
}
function skipTutorialStep() {
  const step = TUT_STEPS[tutorial.step];
  // pastikan halaman berikutnya masuk akal walau langkah dilewati
  const navPage = { "go-catat": "catat", "save": "beranda", "go-riwayat": "riwayat",
                    "go-laporan": "laporan", "go-dompet": "dompet" }[step.id];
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
  const pieces = ["🎉","🪙","⭐","💛","🎊"];
  for (let i = 0; i < 26; i++) {
    const el = document.createElement("div");
    el.className = "confetti"; el.textContent = pieces[i % pieces.length];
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
  toast("Di browser HP: menu ⋮ → Tambahkan ke layar utama");
});
renderNav();
render();
if (!state.tutorialDone) setTimeout(() => startTutorial(false), 600);
