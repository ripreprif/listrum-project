// Data tarif bawaan yang digunakan saat pengguna memilih golongan daya.
const TARIFS = [
  { g: "Subsidi 450 VA", r: 415 },
  { g: "Subsidi 900 VA", r: 605 },
  { g: "R1 / 900 VA (non-subsidi / RTM)", r: 1352 },
  { g: "R1 / 1.300 VA", r: 1444.7 },
  { g: "R1 / 2.200 VA", r: 1444.7 },
  { g: "R2 / 3.500 – 5.500 VA", r: 1699.53 },
  { g: "R3 / 6.600 VA ke atas", r: 1699.53 },
  { g: "B2 / Bisnis 6.600 VA – 200 kVA", r: 1444.7 },
];
// Daftar perangkat cepat: [nama, watt, faktor pakai % (opsional; default 100)].
const PRESETS = [
  ["Lampu LED", 10],
  ["Kulkas 2 pintu", 120, 40],
  ["Kulkas 1 pintu", 80, 40],
  ["Freezer", 100, 45],
  ["AC ½ PK", 400, 70],
  ["AC 1 PK", 750, 70],
  ["AC 2 PK", 1500, 70],
  ["TV LED", 60],
  ["Kipas angin", 50],
  ["Rice cooker", 350],
  ["Mesin cuci", 350],
  ["Setrika", 1000],
  ["Dispenser", 350],
  ["Pompa air", 250],
  ["Microwave", 1000],
  ["Laptop", 65],
  ["Charger HP", 10],
  ["Water heater", 500],
];
// Nominal token yang ditawarkan sebagai tombol pilihan cepat.
const NOM = [20000, 50000, 100000, 200000, 500000];
// Variabel warna CSS untuk membedakan batang pada rincian pemakaian.
const COLORS = ["--c1", "--c2", "--c3", "--c4", "--c5", "--c6", "--c7", "--c8"];
// Asumsi jumlah hari untuk semua perhitungan bulanan.
const DAYS = 30;
// Ambang nominal transaksi yang menentukan apakah biaya materai diterapkan.
const MATERAI_MIN = 5000000;
// Referensi PPJ bawaan yang dikelompokkan berdasarkan kota/wilayah.
const PPJ_KOTA = [
  { ppj: 3, kota: ["DKI Jakarta", "Bogor", "Depok", "Kab. Serang"] },
  { ppj: 5, kota: ["Denpasar", "Manokwari", "Palembang", "Sukabumi"] },
  { ppj: 6, kota: ["Bandung", "Pekanbaru", "Indramayu"] },
  { ppj: 7, kota: ["Medan"] },
  {
    ppj: 8,
    kota: ["Surabaya", "Semarang", "Banjarmasin", "Tanjung Selor", "Lampung", "Yogyakarta"],
  },
  {
    ppj: 9,
    kota: ["Banda Aceh", "Pontianak", "Banyumas", "Banjarnegara", "Purbalingga", "Karanganyar"],
  },
  {
    ppj: 10,
    kota: [
      "Gorontalo",
      "Makassar",
      "Mamuju",
      "Palu",
      "Morowali",
      "Palangkaraya",
      "Samarinda",
      "Ambon",
      "Mataram",
      "Kupang",
      "Padang",
      "Kendari",
      "Manado",
      "Bengkulu",
      "Blitar",
      "Kediri",
      "Jember",
      "Probolinggo",
      "Situbondo",
    ],
  },
];
// Mengambil satu elemen DOM berdasarkan atribut id agar pemanggilan lebih singkat.
const $ = (id) => document.getElementById(id);
/** Menyinkronkan label tombol tema dengan warna yang sedang digunakan. */
function syncThemeToggle() {
  const toggle = $("themeToggle");
  const dark = document.documentElement.dataset.theme === "dark";
  toggle.setAttribute("aria-checked", String(dark));
  toggle.setAttribute("aria-label", dark ? "Aktifkan mode terang" : "Aktifkan mode gelap");
}
/** Mengganti tema secara eksplisit agar pilihan tidak mengikuti perubahan tema perangkat. */
function toggleTheme() {
  const dark = document.documentElement.dataset.theme === "dark";
  const theme = dark ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("kalkTheme", theme);
  } catch (e) {}
  syncThemeToggle();
}
// Mengubah nilai angka menjadi format mata uang Rupiah tanpa pecahan.
const rupiah = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
// Memformat angka lokal Indonesia dengan jumlah pecahan maksimum yang dapat ditentukan.
const fmt = (n, d = 1) => Number(n).toLocaleString("id-ID", { maximumFractionDigits: d });
// Mengubah faktor pakai persen perangkat menjadi nilai desimal untuk rumus konsumsi.
const dutyOf = (it) => (it.faktor == null ? 100 : it.faktor) / 100;

// Menyimpan seluruh nilai aktif pada kalkulator yang perlu dipertahankan di browser.
let state = {
  tarifIdx: 2,
  tarif: 1352,
  ppj: 5,
  admin: 0,
  beban: 0,
  materai: 0,
  kota: "",
  items: [],
};
// Menandai apakah browser sudah memiliki data pengguna sebelum aplikasi dibuka.
let hadSaved = false;
// Pada layar kecil, hanya satu kartu perangkat dibuka agar daftar tetap mudah dipindai.
let openItemIndex = null;
try {
  // Tema awal selalu terang, kecuali pengguna sebelumnya memilih tema secara eksplisit.
  const savedTheme = localStorage.getItem("kalkTheme");
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme;
} catch (e) {}
try {
  // Memulihkan nilai kalkulator terakhir dari penyimpanan lokal browser.
  const s = JSON.parse(localStorage.getItem("kalkListrik"));
  if (s) {
    state = { ...state, ...s };
    hadSaved = true;
  }
} catch (e) {}

// Data penyimpanan dapat hilang atau tidak lengkap; kembalikan ke bentuk yang aman.
if (!Array.isArray(state.items)) state.items = [];
if (!Number.isFinite(+state.tarif) || +state.tarif < 0) state.tarif = 1352;
if (!Number.isInteger(+state.tarifIdx) || state.tarifIdx >= TARIFS.length) state.tarifIdx = -1;

/** Menyimpan keadaan kalkulator saat ini ke localStorage browser. */
function save() {
  try {
    localStorage.setItem("kalkListrik", JSON.stringify(state));
  } catch (e) {
    // Kalkulator tetap bisa digunakan bila browser menolak penyimpanan lokal.
  }
}

/** Mengisi pilihan golongan tarif dan memasang handler saat tarif diubah. */
function initTarif() {
  const sel = $("golongan");
  sel.innerHTML = '<option value="-1">Tarif manual</option>' + TARIFS.map((t, i) => `<option value="${i}">${t.g}</option>`).join("");
  sel.value = state.tarifIdx;
  $("tarif").value = state.tarif;
  $("golongan").onchange = (e) => {
    state.tarifIdx = +e.target.value;
    if (state.tarifIdx < 0) return;
    state.tarif = TARIFS[state.tarifIdx].r;
    $("tarif").value = state.tarif;
    render();
  };
  $("tarif").oninput = (e) => {
    state.tarif = +e.target.value || 0;
    state.tarifIdx = -1;
    $("golongan").value = -1;
    render();
  };
}
/** Membuat tombol perangkat serta nominal token cepat dan memasang aksinya. */
function initPresets() {
  $("presets").innerHTML = PRESETS.map(
    (p, i) => `<button data-i="${i}">${p[0]} · ${p[1]}W${p[2] ? " · " + p[2] + "%" : ""}</button>`,
  ).join("");
  $("presets")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const p = PRESETS[+b.dataset.i];
          addItem(p[0], p[1], 1, 1, p[2] || 100);
        }),
    );
  $("nomPresets").innerHTML = NOM.map((n) => `<button data-n="${n}">${rupiah(n)}</button>`).join(
    "",
  );
  $("nomPresets")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          $("tokenNominal").value = b.dataset.n;
          renderToken();
        }),
    );
}
/** Mengisi pilihan kota/PPJ dan menyinkronkan PPJ saat pengguna memilih kota. */
function initKota() {
  const sel = $("kota");
  let html = '<option value="">— Manual / kota lain —</option>';
  PPJ_KOTA.forEach((g, gi) => {
    html +=
      `<optgroup label="PPJ ${g.ppj}%">` +
      g.kota
        .map((k, ki) => `<option value="${gi}:${ki}" data-ppj="${g.ppj}">${k} (${g.ppj}%)</option>`)
        .join("") +
      "</optgroup>";
  });
  sel.innerHTML = html;
  if (state.kota) sel.value = state.kota;
  sel.onchange = (e) => {
    const o = e.target.selectedOptions[0];
    state.kota = e.target.value;
    if (o && o.dataset.ppj) {
      $("ppj").value = o.dataset.ppj;
      state.ppj = +o.dataset.ppj;
    }
    save();
    renderToken();
  };
}
/** Menambahkan perangkat baru, memperbarui tampilan, lalu menyimpan datanya. */
function addItem(name = "", watt = 0, qty = 1, hours = 1, faktor = 100) {
  state.items.push({ name, watt, qty, hours, faktor });
  openItemIndex = state.items.length - 1;
  hideSeedNote();
  render();
  save();
}
/** Menghitung konsumsi kWh bulanan dan biaya energi untuk satu perangkat. */
function calcRow(it) {
  const kwhMonth = (it.watt * it.qty * it.hours * DAYS * dutyOf(it)) / 1000;
  return { kwhMonth, cost: kwhMonth * state.tarif };
}

/** Merender ulang daftar perangkat, grafik rincian, dan ringkasan utama. */
function render() {
  $("tarifBadge").textContent = rupiah(state.tarif) + " / kWh";
  const tb = $("rows");
  tb.innerHTML = "";
  let totKwh = 0;
  const brk = [];
  state.items.forEach((it, i) => {
    const c = calcRow(it);
    totKwh += c.kwhMonth;
    brk.push({ name: it.name || "(tanpa nama)", kwh: c.kwhMonth, cost: c.cost });
    const fk = it.faktor == null ? 100 : it.faktor;
    const tr = document.createElement("tr");
    tr.className = i === openItemIndex ? "is-open" : "";
    tr.innerHTML = `
      <td class="item-summary" colspan="8" data-summary="${i}">
        <button class="item-toggle" type="button" data-toggle="${i}" aria-expanded="${i === openItemIndex}">
          <span class="item-summary-name">${esc(it.name || "Alat baru")}</span>
          <span class="item-summary-meta">${it.qty} unit · ${fmt(c.kwhMonth, 1)} kWh/bln</span>
          <strong>${rupiah(c.cost)}</strong><span class="toggle-icon" aria-hidden="true">⌄</span>
        </button>
      </td>
      <td data-label="Nama"><input data-i="${i}" data-k="name" aria-label="Nama alat" value="${(it.name || "").replace(/"/g, "&quot;")}" placeholder="Nama alat"></td>
      <td data-label="Daya (W)"><input class="num" type="number" min="0" data-i="${i}" data-k="watt" aria-label="Daya watt" value="${it.watt}"></td>
      <td data-label="Jumlah"><input class="num" type="number" min="0" data-i="${i}" data-k="qty" aria-label="Jumlah" value="${it.qty}"></td>
      <td data-label="Jam / hari"><input class="num" type="number" min="0" max="24" step="0.5" data-i="${i}" data-k="hours" aria-label="Jam per hari" value="${it.hours}"></td>
      <td data-label="Faktor %"><input class="num" type="number" min="0" max="100" step="5" data-i="${i}" data-k="faktor" aria-label="Faktor pakai persen" value="${fk}"></td>
      <td class="tcell-right" data-label="kWh / bln">${fmt(c.kwhMonth, 1)}</td>
      <td class="tcell-right" data-label="Rp / bln">${rupiah(c.cost)}</td>
      <td class="act" data-label=""><button class="danger" data-del="${i}" title="Hapus" aria-label="Hapus alat">✕</button></td>`;
    tb.appendChild(tr);
  });
  tb.querySelectorAll("input").forEach(
    (inp) =>
      (inp.oninput = (e) => {
        const i = +e.target.dataset.i,
          k = e.target.dataset.k;
        state.items[i][k] = k === "name" ? e.target.value : +e.target.value || 0;
        hideSeedNote();
        save();
        updateItemSummary(i);
        renderBreakdown();
        renderToken();
      }),
  );
  tb.querySelectorAll("[data-toggle]").forEach(
    (button) =>
      (button.onclick = () => {
        const i = +button.dataset.toggle;
        openItemIndex = openItemIndex === i ? null : i;
        tb.querySelectorAll("tr").forEach((tr, rowIndex) => {
          const open = rowIndex === openItemIndex;
          tr.classList.toggle("is-open", open);
          const toggle = tr.querySelector("[data-toggle]");
          if (toggle) toggle.setAttribute("aria-expanded", String(open));
        });
        renderItemEditor();
      }),
  );
  tb.querySelectorAll("[data-del]").forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.del;
        const removed = state.items.splice(i, 1)[0];
        openItemIndex = null;
        hideSeedNote();
        render();
        save();
        showToast("Alat dihapus", () => {
          state.items.splice(i, 0, removed);
          render();
          save();
        });
      }),
  );
  $("emptyState").style.display = state.items.length ? "none" : "block";
  $("countBadge").textContent = state.items.length + " alat";

  // Menyusun grafik batang perangkat berdasarkan biaya tertinggi ke terendah.
  renderBreakdown(brk);
  liveTotals(totKwh);
  renderToken();
  renderItemEditor();
}

function renderItemEditor() {
  const editor = $("itemEditor");
  const i = openItemIndex;
  const it = state.items[i];
  if (!it) {
    editor.hidden = true;
    editor.innerHTML = "";
    return;
  }
  const c = calcRow(it);
  const faktor = it.faktor == null ? 100 : it.faktor;
  editor.hidden = false;
  editor.innerHTML = `
    <div class="item-editor-head">
      <h3>Detail: ${esc(it.name || "Alat baru")}</h3>
      <button class="ghost" type="button" data-close-editor>Tutup</button>
      <button class="danger" type="button" data-delete-editor title="Hapus" aria-label="Hapus alat">Hapus</button>
    </div>
    <div class="item-editor-fields">
      <div><label for="editorName">Nama alat</label><input id="editorName" data-k="name" value="${(it.name || "").replace(/"/g, "&quot;")}" placeholder="Nama alat"></div>
      <div><label for="editorWatt">Daya (W)</label><input id="editorWatt" class="num" type="number" min="0" data-k="watt" value="${it.watt}"></div>
      <div><label for="editorQty">Jumlah</label><input id="editorQty" class="num" type="number" min="0" data-k="qty" value="${it.qty}"></div>
      <div><label for="editorHours">Jam / hari</label><input id="editorHours" class="num" type="number" min="0" max="24" step="0.5" data-k="hours" value="${it.hours}"></div>
      <div><label for="editorFaktor">Faktor pakai (%)</label><input id="editorFaktor" class="num" type="number" min="0" max="100" step="5" data-k="faktor" value="${faktor}"></div>
      <div><label>Perkiraan pemakaian</label><div class="item-editor-result">${fmt(c.kwhMonth, 1)} kWh / bulan<br><strong>${rupiah(c.cost)} / bulan</strong></div></div>
    </div>`;
  editor.querySelectorAll("input[data-k]").forEach(
    (input) =>
      (input.oninput = (event) => {
        const key = event.target.dataset.k;
        state.items[i][key] = key === "name" ? event.target.value : +event.target.value || 0;
        hideSeedNote();
        save();
        updateItemSummary(i);
        renderBreakdown();
        renderToken();
        const updated = calcRow(state.items[i]);
        editor.querySelector("h3").textContent = "Detail: " + (state.items[i].name || "Alat baru");
        editor.querySelector(".item-editor-result").innerHTML =
          `${fmt(updated.kwhMonth, 1)} kWh / bulan<br><strong>${rupiah(updated.cost)} / bulan</strong>`;
      }),
  );
  editor.querySelector("[data-close-editor]").onclick = () => {
    openItemIndex = null;
    render();
  };
  editor.querySelector("[data-delete-editor]").onclick = () => {
    const removed = state.items.splice(i, 1)[0];
    openItemIndex = null;
    hideSeedNote();
    render();
    save();
    showToast("Alat dihapus", () => {
      state.items.splice(i, 0, removed);
      render();
      save();
    });
  };
}

/** Memperbarui grafik rincian tanpa membangun ulang isian yang sedang diketik. */
function renderBreakdown(rows) {
  const bd = $("breakdown");
  const brk = rows || state.items.map((it) => {
    const c = calcRow(it);
    return { name: it.name || "(tanpa nama)", kwh: c.kwhMonth, cost: c.cost };
  });
  const sorted = [...brk].filter((b) => b.kwh > 0).sort((a, b) => b.cost - a.cost);
  const max = Math.max(...sorted.map((b) => b.cost), 1);
  bd.innerHTML = sorted.length
    ? sorted
        .map(
          (b, i) => `
    <div class="bar-row">
      <span title="${esc(b.name)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.name)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${((b.cost / max) * 100).toFixed(1)}%;background:var(${COLORS[i % COLORS.length]})"></div></div>
      <span class="bar-val">${rupiah(b.cost)}</span>
    </div>`,
        )
        .join("")
    : '<div class="empty">—</div>';

}

/** Menyegarkan informasi ringkas kartu perangkat yang sedang diedit. */
function updateItemSummary(index) {
  const card = $("rows").querySelector(`[data-summary="${index}"]`);
  const it = state.items[index];
  if (!card || !it) return;
  const c = calcRow(it);
  card.querySelector(".item-summary-name").textContent = it.name || "Alat baru";
  card.querySelector(".item-summary-meta").textContent =
    `${it.qty} unit · ${fmt(c.kwhMonth, 1)} kWh/bln`;
  card.querySelector("strong").textContent = rupiah(c.cost);
}
/** Menjumlahkan konsumsi kWh bulanan dari seluruh perangkat aktif. */
function monthlyKwh() {
  return state.items.reduce((s, it) => s + calcRow(it).kwhMonth, 0);
}
/** Menghitung estimasi tagihan pascabayar termasuk biaya beban dan PPJ. */
function pascaBill(totKwh) {
  if (totKwh === undefined) totKwh = monthlyKwh();
  const beban = state.beban || 0,
    ppj = (state.ppj || 0) / 100;
  return (totKwh * state.tarif + beban) * (1 + ppj);
}
/** Memperbarui angka ringkasan pascabayar tanpa membangun ulang tabel perangkat. */
function liveTotals(totKwh) {
  if (totKwh === undefined) totKwh = monthlyKwh();
  $("kwhDay").textContent = fmt(totKwh / DAYS, 2);
  $("kwhMonth").textContent = fmt(totKwh, 1);
  const bill = pascaBill(totKwh);
  $("billMonth").textContent = rupiah(bill);
  $("billYear").textContent = rupiah(bill * 12) + " / tahun";
  const ppj = state.ppj || 0,
    beban = state.beban || 0;
  $("ppjNote").innerHTML =
    `Estimasi = (kWh × tarif${beban ? " + biaya beban" : ""}) × (1 + PPJ ${ppj}%). Materai & PPN (khusus R2/R3) tidak dihitung di sini.`;
  syncMoneyEchoes();
}
/** Menghitung dan menampilkan hasil token untuk kedua mode kalkulator prabayar. */
function renderToken() {
  const ppj = (+$("ppj").value || 0) / 100,
    admin = +$("admin").value || 0,
    materai = +$("materai").value || 0,
    tarif = state.tarif;
  state.ppj = +$("ppj").value || 0;
  state.admin = admin;
  state.materai = materai;
  save();
  // Panel A: menghitung kWh yang diperoleh dari nominal pembelian token.
  const nominal = +$("tokenNominal").value || 0;
  const mtA = nominal > MATERAI_MIN ? materai : 0;
  const energiRp = Math.max(0, (nominal - admin - mtA) / (1 + ppj));
  const kwh = tarif > 0 ? energiRp / tarif : 0;
  $("tokenKwh").textContent = fmt(kwh, 1) + " kWh";
  const dayKwh = monthlyKwh() / DAYS;
  $("tokenDays").textContent =
    dayKwh > 0
      ? "≈ tahan " + fmt(kwh / dayKwh, 1) + " hari (pakai " + fmt(dayKwh, 2) + " kWh/hari)"
      : "isi daftar alat untuk estimasi durasi";
  $("tokenFormulaA").innerHTML =
    `kWh = (Nominal − Admin${mtA ? " − Materai" : ""}) ÷ (1 + PPJ) ÷ Tarif<br>= (${rupiah(nominal)} − ${rupiah(admin)}${mtA ? " − " + rupiah(mtA) : ""}) ÷ ${(1 + ppj).toFixed(3)} ÷ ${rupiah(tarif)} = <strong>${fmt(kwh, 1)} kWh</strong>`;
  // Panel B: menghitung nominal pembayaran untuk target kWh tertentu.
  const mode = $("targetMode").value;
  const targetKwh = mode === "custom" ? +$("customKwh").value || 0 : monthlyKwh();
  let needed = targetKwh * tarif * (1 + ppj) + admin;
  const mtB = needed > MATERAI_MIN ? materai : 0;
  needed += mtB;
  $("tokenNeeded").textContent = rupiah(needed);
  $("tokenNeededCap").textContent =
    "untuk " + fmt(targetKwh, 1) + " kWh" + (mode === "month" ? " / bulan" : "");
  $("tokenFormulaB").innerHTML =
    `Token = kWh × Tarif × (1 + PPJ) + Admin${mtB ? " + Materai" : ""}<br>= ${fmt(targetKwh, 1)} × ${rupiah(tarif)} × ${(1 + ppj).toFixed(3)} + ${rupiah(admin)}${mtB ? " + " + rupiah(mtB) : ""} = <strong>${rupiah(needed)}</strong>`;
  syncMoneyEchoes();
  liveTotals();
}
/** Menampilkan ulang nilai input uang dalam format Rupiah di bawah setiap input. */
function syncMoneyEchoes() {
  const map = { tarif: " / kWh", beban: "", admin: "", materai: "", tokenNominal: "" };
  Object.keys(map).forEach((id) => {
    const el = $(id + "Echo");
    if (el && $(id)) {
      const v = +$(id).value || 0;
      el.textContent = "= " + rupiah(v) + map[id];
    }
  });
}

// Notifikasi sementara dan aksi membatalkan perubahan terakhir.
let toastTimer = null;
/** Menampilkan pesan toast; bila ada callback, pengguna dapat membatalkan aksi terkait. */
function showToast(msg, undoFn) {
  const t = $("toast");
  t.innerHTML = esc(msg) + (undoFn ? ' <button id="toastUndo">Urungkan</button>' : "");
  t.classList.add("show");
  if (undoFn)
    $("toastUndo").onclick = () => {
      undoFn();
      hideToast();
    };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 5000);
}
/** Menyembunyikan notifikasi toast yang sedang tampil. */
function hideToast() {
  $("toast").classList.remove("show");
}
/** Menyembunyikan pemberitahuan bahwa daftar perangkat adalah data contoh. */
function hideSeedNote() {
  const n = $("seedNote");
  if (n) n.style.display = "none";
}

// Penyimpanan dan perhitungan skenario pembanding.
let scenarios = [];
try {
  // Memulihkan skenario yang pernah disimpan pada browser ini.
  const s = JSON.parse(localStorage.getItem("kalkScn"));
  if (Array.isArray(s)) scenarios = s;
} catch (e) {}
/** Menyimpan semua skenario pembanding ke localStorage browser. */
function saveScnStore() {
  localStorage.setItem("kalkScn", JSON.stringify(scenarios));
}
/** Menghitung total kWh bulanan dari salinan daftar perangkat dalam sebuah skenario. */
function snapshotKwh(items) {
  return items.reduce((s, it) => s + (it.watt * it.qty * it.hours * DAYS * dutyOf(it)) / 1000, 0);
}
/** Mengamankan teks sebelum dimasukkan ke HTML dinamis agar tidak dibaca sebagai tag. */
function esc(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}
/** Menghitung kWh, tagihan pascabayar, dan token untuk satu skenario tersimpan. */
function scnCalc(s) {
  const kwh = snapshotKwh(s.items);
  const bill = (kwh * s.tarif + (s.beban || 0)) * (1 + (s.ppj || 0) / 100);
  let token = kwh * s.tarif * (1 + (s.ppj || 0) / 100) + (s.admin || 0);
  if (token > MATERAI_MIN) token += s.materai || 0;
  return { kwh, bill, token };
}
/** Merender tabel skenario dan menandai tagihan pascabayar paling rendah. */
function renderScenarios() {
  const tb = $("scnRows");
  $("scnBadge").textContent = scenarios.length + " skenario";
  $("scnEmpty").style.display = scenarios.length ? "none" : "block";
  const calc = scenarios.map(scnCalc);
  let minIdx = -1;
  if (scenarios.length > 1) {
    let mb = Infinity;
    calc.forEach((c, i) => {
      if (c.bill < mb) {
        mb = c.bill;
        minIdx = i;
      }
    });
  }
  tb.innerHTML = scenarios
    .map((s, i) => {
      const c = calc[i];
      const golLabel = TARIFS[s.tarifIdx]
        ? TARIFS[s.tarifIdx].g
        : "Tarif manual " + rupiah(s.tarif) + "/kWh";
      const cheap = i === minIdx;
      const badge = cheap
        ? ` <span class="badge" style="background:var(--notion-green-bg);color:var(--notion-green)">💚 Termurah</span>`
        : "";
      return `<tr${cheap ? ' style="background:var(--notion-green-bg)"' : ""}><td data-label="Skenario"><strong>${esc(s.name || "Skenario " + (i + 1))}</strong>${badge}<br><span class="faint" style="font-size:11.5px">${esc(golLabel)}</span></td><td class="r" data-label="Alat">${s.items.length}</td><td class="r" data-label="Pemakaian">${fmt(c.kwh, 1)} kWh/bln</td><td class="r" data-label="Pascabayar"${cheap ? ' style="color:var(--notion-green);font-weight:650"' : ""}>${rupiah(c.bill)}</td><td class="r" data-label="Token">${rupiah(c.token)}</td><td data-label=""><button class="danger" data-sdel="${i}" title="Hapus" aria-label="Hapus skenario">✕</button></td></tr>`;
    })
    .join("");
  tb.querySelectorAll("[data-sdel]").forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.sdel;
        const removed = scenarios.splice(i, 1)[0];
        saveScnStore();
        renderScenarios();
        showToast("Skenario dihapus", () => {
          scenarios.splice(i, 0, removed);
          saveScnStore();
          renderScenarios();
        });
      }),
  );
}
/** Menyusun HTML ringkasan yang dipakai browser saat pengguna mencetak atau ekspor PDF. */
function buildPrint() {
  const totKwh = monthlyKwh();
  const energi = totKwh * state.tarif;
  const bill = pascaBill(totKwh);
  const rows = state.items
    .map((it) => {
      const c = calcRow(it);
      const fk = it.faktor == null ? 100 : it.faktor;
      return `<tr><td>${esc(it.name || "-")}</td><td class=r>${it.watt}</td><td class=r>${it.qty}</td><td class=r>${it.hours}</td><td class=r>${fk}%</td><td class=r>${fmt(c.kwhMonth, 1)}</td><td class=r>${rupiah(c.cost)}</td></tr>`;
    })
    .join("");
  const scn = scenarios
    .map((s) => {
      const c = scnCalc(s);
      return `<tr><td>${esc(s.name || "-")}</td><td class=r>${fmt(c.kwh, 1)}</td><td class=r>${rupiah(c.bill)}</td><td class=r>${rupiah(c.token)}</td></tr>`;
    })
    .join("");
  const gol = TARIFS[state.tarifIdx] ? TARIFS[state.tarifIdx].g : "Tarif manual";
  $("printArea").innerHTML = `<h1>⚡ Ringkasan Listrik Rumah</h1>
    <p>Tarif: <strong>${esc(gol)} — ${rupiah(state.tarif)}/kWh</strong> · PPJ ${state.ppj}% · Admin ${rupiah(state.admin)} · Beban ${rupiah(state.beban)} · Materai ${rupiah(state.materai)}</p>
    <table class=pa-table><thead><tr><th>Alat</th><th class=r>Watt</th><th class=r>Jml</th><th class=r>Jam/hari</th><th class=r>Faktor</th><th class=r>kWh/bln</th><th class=r>Rp/bln</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan=5><strong>Subtotal energi</strong></td><td class=r><strong>${fmt(totKwh, 1)}</strong></td><td class=r><strong>${rupiah(energi)}</strong></td></tr></tfoot></table>
    <p>Estimasi tagihan pascabayar (termasuk beban & PPJ ${state.ppj}%): <strong>${rupiah(bill)} / bulan</strong> (≈ ${rupiah(bill * 12)} / tahun)</p>
    ${scn ? `<h2 style="font-size:16px;margin-top:16px">Perbandingan Skenario</h2><table class=pa-table><thead><tr><th>Skenario</th><th class=r>kWh/bln</th><th class=r>Pascabayar/bln</th><th class=r>Token/bln</th></tr></thead><tbody>${scn}</tbody></table>` : ""}
    <p style="margin-top:16px;font-size:11px;color:#888">Estimasi bersifat perkiraan · dibuat oleh rex · dicetak ${new Date().toLocaleDateString("id-ID")}</p>`;
}

// Event handler untuk tombol, input, dan tab antarmuka.
// Menyiapkan ringkasan lalu membuka dialog cetak browser untuk ekspor PDF.
$("btnPdf").onclick = () => {
  buildPrint();
  window.print();
};
$("themeToggle").onclick = toggleTheme;
// Memastikan isi cetak selalu dibuat ulang bila pencetakan dipicu dari browser.
window.onbeforeprint = buildPrint;
// Menyimpan salinan pengaturan dan perangkat saat ini sebagai skenario baru.
$("saveScn").onclick = () => {
  const name = $("scnName").value.trim() || "Skenario " + (scenarios.length + 1);
  scenarios.push({
    name,
    tarifIdx: state.tarifIdx,
    tarif: state.tarif,
    ppj: state.ppj,
    admin: state.admin,
    beban: state.beban,
    materai: state.materai,
    items: JSON.parse(JSON.stringify(state.items)),
  });
  $("scnName").value = "";
  saveScnStore();
  renderScenarios();
};
// Menambahkan baris perangkat kosong untuk diisi secara manual.
$("addRow").onclick = () => addItem();
// Mengosongkan daftar perangkat setelah konfirmasi dan menyediakan pilihan urungkan.
$("resetData").onclick = () => {
  if (confirm("Hapus semua alat dari daftar? Tarif, PPJ, dan skenario tidak ikut terhapus.")) {
    const backup = state.items.slice();
    state.items = [];
    hideSeedNote();
    render();
    save();
    showToast("Daftar alat dikosongkan", () => {
      state.items = backup;
      render();
      save();
    });
  }
};
// Menutup pemberitahuan data contoh atas permintaan pengguna.
$("seedDismiss").onclick = hideSeedNote;
// Menghitung ulang token setiap kali input terkait token berubah.
["ppj", "admin", "materai", "tokenNominal", "customKwh"].forEach(
  (id) => ($(id).oninput = renderToken),
);
// Memperbarui biaya beban dan ringkasan pascabayar ketika nilainya diubah.
$("beban").oninput = (e) => {
  state.beban = +e.target.value || 0;
  save();
  liveTotals();
};
// Menampilkan atau menyembunyikan target kWh manual sesuai mode yang dipilih.
$("targetMode").onchange = (e) => {
  $("customKwhWrap").style.display = e.target.value === "custom" ? "block" : "none";
  renderToken();
};
// Membuka panel konversi nominal token menjadi kWh.
$("tabA").onclick = () => {
  $("tabA").classList.add("on");
  $("tabB").classList.remove("on");
  $("paneA").style.display = "block";
  $("paneB").style.display = "none";
};
// Membuka panel perhitungan nominal token berdasarkan kebutuhan kWh.
$("tabB").onclick = () => {
  $("tabB").classList.add("on");
  $("tabA").classList.remove("on");
  $("paneB").style.display = "block";
  $("paneA").style.display = "none";
};

// Menampilkan contoh perangkat pada kunjungan awal ketika belum ada perangkat aktif.
if (!state.items.length && !hadSaved) {
  state.items = [
    { name: "Lampu LED", watt: 10, qty: 6, hours: 8, faktor: 100 },
    { name: "Kulkas 2 pintu", watt: 120, qty: 1, hours: 24, faktor: 40 },
    { name: "AC 1 PK", watt: 750, qty: 1, hours: 8, faktor: 70 },
    { name: "TV LED", watt: 60, qty: 1, hours: 5, faktor: 100 },
    { name: "Rice cooker", watt: 350, qty: 1, hours: 2, faktor: 100 },
  ];
}
// Menyalin state yang dipulihkan ke input sebelum komponen dan hasil dirender.
$("ppj").value = state.ppj;
$("admin").value = state.admin;
$("beban").value = state.beban;
$("materai").value = state.materai;
// Menginisialisasi seluruh komponen antarmuka dan hasil perhitungan awal.
initTarif();
initPresets();
initKota();
syncThemeToggle();
render();
renderScenarios();
if (!hadSaved) $("seedNote").style.display = "flex";
