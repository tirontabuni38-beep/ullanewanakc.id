const DB_KEY = "ulla_newanakc_produk_lokal_v1";
const THEME_KEY = "ulla_newanakc_produk_theme_v1";

const dataAwal = {
  settings: {
    brand: "Ulla Newanakc",
    tagline: "Katalog & Promosi Produk Lokal Unggulan",
    heroTitle: "Dukung Produk Lokal Ulla Newanakc",
    heroDesc: "Temukan kuliner khas, kerajinan tangan, hasil tani, dan produk kreatif lokal berkualitas langsung dari pelaku usaha.",
    waAdmin: "6281234567890",
    lokasi: "Produk Lokal Nusantara",
    pin: "1234"
  },
  products: [
    {
      id: 1,
      name: "Madu Hutan Asli Ulla",
      category: "Pertanian",
      emoji: "🍯",
      price: 85000,
      stock: 24,
      maker: "Kelompok Tani Ulla Newanakc",
      promo: "Terlaris",
      desc: "Madu murni hasil panen lokal tanpa campuran gula, cocok untuk menjaga daya tahan tubuh harian."
    },
    {
      id: 2,
      name: "Kopi Sangrai Nusantara",
      category: "Kuliner",
      emoji: "☕",
      price: 45000,
      stock: 40,
      maker: "Roastery Lokal Ulla",
      promo: "Promo Lokal",
      desc: "Biji kopi pilihan daerah yang disangrai segar dengan aroma khas dan rasa seimbang."
    },
    {
      id: 3,
      name: "Anyaman Rotan & Tas Kreatif",
      category: "Kerajinan",
      emoji: "🧺",
      price: 120000,
      stock: 15,
      maker: "Sanggar Kriya Newanakc",
      promo: "Handmade",
      desc: "Kerajinan tangan anyaman rapi, kuat, dan ramah lingkungan untuk kebutuhan rumah maupun hadiah."
    },
    {
      id: 4,
      name: "Kaos Motif Daerah Eksklusif",
      category: "Fashion",
      emoji: "👕",
      price: 95000,
      stock: 30,
      maker: "Konveksi Lokal Ulla Newanakc",
      promo: "Baru",
      desc: "Bahan katun adem dan nyaman dipakai sehari-hari dengan desain identitas lokal yang modern."
    }
  ],
  orders: [],
  reviews: [
    {
      id: 1,
      name: "Rina Lestari",
      rating: "⭐⭐⭐⭐⭐ (5/5)",
      text: "Kualitas produk lokal di Ulla Newanakc bagus dan proses pemesanannya sangat mudah.",
      date: "04 Des 2026"
    }
  ],
  finance: [
    {
      id: 1,
      type: "income",
      title: "Modal Awal Promosi Ulla Newanakc",
      amount: 500000,
      date: "01 Des 2026"
    }
  ]
};

let db = muatData();
let adminAktif = false;
let kategoriAktif = "Semua";
let keranjang = [];

function muatData() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return structuredClone(dataAwal);
    const parsed = JSON.parse(raw);
    return {
      settings: { ...dataAwal.settings, ...(parsed.settings || {}) },
      products: Array.isArray(parsed.products) ? parsed.products : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      finance: Array.isArray(parsed.finance) ? parsed.finance : []
    };
  } catch {
    return structuredClone(dataAwal);
  }
}

function simpanData() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  renderSemua();
}

function rupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

function tanggalSekarang() {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// --- NAVIGASI ---
function pindahTab(tabName, btnEl) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById("view-" + tabName).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  const target = btnEl || document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
  if (target) target.classList.add("active");
}

function bukaTabAdmin(btnEl) {
  if (adminAktif) {
    pindahTab("admin", btnEl);
  } else {
    document.getElementById("inputPinLogin").value = "";
    document.getElementById("pesanPinSalah").style.display = "none";
    document.getElementById("modalAdmin").classList.add("show");
  }
}

function handleAdminAccess() {
  if (adminAktif) pindahTab("admin");
  else bukaTabAdmin();
}

function tutupModalAdmin() {
  document.getElementById("modalAdmin").classList.remove("show");
}

function cekPinAdmin() {
  const pin = document.getElementById("inputPinLogin").value.trim();
  if (pin === db.settings.pin) {
    adminAktif = true;
    tutupModalAdmin();
    updateTombolAdmin();
    pindahTab("admin");
  } else {
    document.getElementById("pesanPinSalah").style.display = "block";
  }
}

function keluarAdmin() {
  adminAktif = false;
  updateTombolAdmin();
  pindahTab("katalog");
}

function updateTombolAdmin() {
  const btn = document.getElementById("hdrAdminBtn");
  btn.textContent = adminAktif ? "Admin On" : "Admin";
  btn.classList.toggle("active-admin", adminAktif);
}

function bukaSubAdmin(subId, chipEl) {
  document.querySelectorAll(".sub-admin").forEach(el => el.style.display = "none");
  document.getElementById(subId).style.display = "block";
  chipEl.parentElement.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chipEl.classList.add("active");
}

// --- KATALOG & KERANJANG ---
function pilihKategori(kat, chipEl) {
  kategoriAktif = kat;
  document.querySelectorAll("#kategoriChips .chip").forEach(c => c.classList.remove("active"));
  chipEl.classList.add("active");
  renderKatalog();
}

function renderKatalog() {
  const q = document.getElementById("cariProduk").value.trim().toLowerCase();
  const list = db.products.filter(p => {
    if (kategoriAktif !== "Semua" && p.category !== kategoriAktif) return false;
    if (q && !p.name.toLowerCase().includes(q) && !p.maker.toLowerCase().includes(q) && !p.desc.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  const el = document.getElementById("daftarProduk");
  if (list.length === 0) {
    el.innerHTML = `<div class="empty">Belum ada produk lokal yang sesuai.</div>`;
    return;
  }

  el.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="prod-top">
        <div class="row" style="align-items: flex-start;">
          <div class="prod-emoji">${esc(p.emoji || "🛍️")}</div>
          <div>
            <span class="badge">${esc(p.category)}</span>
            ${p.promo ? `<span class="badge badge-promo">${esc(p.promo)}</span>` : ""}
            <div class="prod-name">${esc(p.name)}</div>
            <div class="prod-maker">Oleh: ${esc(p.maker)}</div>
          </div>
        </div>
      </div>
      <div class="prod-desc">${esc(p.desc)}</div>
      <div class="prod-foot">
        <div>
          <div class="price">${rupiah(p.price)}</div>
          <div class="stock-txt">Stok: ${p.stock}</div>
        </div>
        <button class="btn btn-primary" ${p.stock <= 0 ? "disabled" : ""} onclick="tambahKeranjang(${p.id})">
          ${p.stock > 0 ? "+ Keranjang" : "Habis"}
        </button>
      </div>
    </div>
  `).join("");
}

function tambahKeranjang(prodId) {
  const prod = db.products.find(p => p.id === prodId);
  if (!prod || prod.stock <= 0) return;

  const ada = keranjang.find(k => k.id === prodId);
  if (ada) {
    if (ada.qty < prod.stock) ada.qty++;
  } else {
    keranjang.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
  }
  renderKeranjang();
}

function ubahQty(prodId, delta) {
  const idx = keranjang.findIndex(k => k.id === prodId);
  if (idx < 0) return;
  const prod = db.products.find(p => p.id === prodId);
  const baru = keranjang[idx].qty + delta;
  if (baru <= 0) {
    keranjang.splice(idx, 1);
  } else if (!prod || baru <= prod.stock) {
    keranjang[idx].qty = baru;
  }
  renderKeranjang();
}

function renderKeranjang() {
  const totalQty = keranjang.reduce((s, k) => s + k.qty, 0);
  const totalHarga = keranjang.reduce((s, k) => s + k.price * k.qty, 0);

  document.getElementById("countKeranjang").textContent = totalQty;
  document.getElementById("totalBelanjaBadge").textContent = rupiah(totalHarga);

  const box = document.getElementById("isiKeranjang");
  if (keranjang.length === 0) {
    box.innerHTML = `<div class="empty">Keranjang masih kosong. Pilih produk di tab Katalog.</div>`;
    return;
  }

  box.innerHTML = keranjang.map(k => `
    <div class="row" style="justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--border);">
      <div>
        <strong>${esc(k.name)}</strong>
        <div class="stock-txt">${rupiah(k.price)} x ${k.qty} = <strong>${rupiah(k.price * k.qty)}</strong></div>
      </div>
      <div class="row">
        <button class="btn btn-secondary" style="padding: 4px 10px;" onclick="ubahQty(${k.id}, -1)">-</button>
        <button class="btn btn-secondary" style="padding: 4px 10px;" onclick="ubahQty(${k.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

function buatPesananLokal() {
  if (keranjang.length === 0) {
    alert("Keranjang masih kosong.");
    return;
  }
  const buyer = document.getElementById("namaPemesan").value.trim() || "Pembeli Umum";
  const wa = document.getElementById("waPemesan").value.trim() || "-";
  const address = document.getElementById("alamatPemesan").value.trim() || "-";
  const total = keranjang.reduce((s, k) => s + k.price * k.qty, 0);

  keranjang.forEach(item => {
    const prod = db.products.find(p => p.id === item.id);
    if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
  });

  db.orders.unshift({
    id: "ORD-" + String(Date.now()).slice(-5),
    buyer,
    wa,
    address,
    items: keranjang.map(k => `${k.name} (${k.qty}x)`).join(", "),
    total,
    status: "Menunggu",
    date: tanggalSekarang()
  });

  keranjang = [];
  document.getElementById("namaPemesan").value = "";
  document.getElementById("waPemesan").value = "";
  document.getElementById("alamatPemesan").value = "";
  simpanData();
  alert("Pesanan berhasil disimpan dan masuk ke daftar Admin!");
}

function pesanViaWhatsApp() {
  if (keranjang.length === 0) {
    alert("Pilih produk terlebih dahulu sebelum memesan.");
    return;
  }
  const buyer = document.getElementById("namaPemesan").value.trim() || "Pembeli";
  const address = document.getElementById("alamatPemesan").value.trim() || "-";
  const total = keranjang.reduce((s, k) => s + k.price * k.qty, 0);
  const rincian = keranjang.map(k => `- ${k.name} (${k.qty}x): ${rupiah(k.price * k.qty)}`).join("%0A");
  const teks = `Halo Admin ${db.settings.brand}, saya *${buyer}* ingin memesan produk lokal:%0A${rincian}%0ATotal: *${rupiah(total)}*%0AAlamat/Catatan: ${address}`;
  const nomor = (db.settings.waAdmin || "").replace(/\D/g, "");
  window.open(`https://wa.me/${nomor}?text=${teks}`, "_blank");
}

// --- ULASAN ---
function kirimUlasan() {
  const name = document.getElementById("ulasanNama").value.trim();
  const rating = document.getElementById("ulasanRating").value;
  const text = document.getElementById("ulasanPesan").value.trim();
  if (!name || !text) return;

  db.reviews.unshift({
    id: Date.now(),
    name,
    rating,
    text,
    date: tanggalSekarang()
  });

  document.getElementById("ulasanNama").value = "";
  document.getElementById("ulasanPesan").value = "";
  simpanData();
}

// --- ADMIN CRUD PRODUK, PESANAN, KAS & PENGATURAN ---
function simpanProdukAdmin() {
  const editId = document.getElementById("editProdukId").value;
  const name = document.getElementById("inpNamaProduk").value.trim();
  const category = document.getElementById("inpKategoriProduk").value;
  const emoji = document.getElementById("inpEmojiProduk").value.trim() || "🛍️";
  const price = Number(document.getElementById("inpHargaProduk").value);
  const stock = Number(document.getElementById("inpStokProduk").value);
  const maker = document.getElementById("inpUsahaProduk").value.trim() || db.settings.brand;
  const promo = document.getElementById("inpPromoProduk").value.trim();
  const desc = document.getElementById("inpDeskProduk").value.trim();

  if (!name || isNaN(price) || price < 0) return;

  if (editId) {
    const idx = db.products.findIndex(p => String(p.id) === editId);
    if (idx >= 0) {
      db.products[idx] = { ...db.products[idx], name, category, emoji, price, stock: isNaN(stock) ? 0 : stock, maker, promo, desc };
    }
  } else {
    db.products.unshift({
      id: Date.now(),
      name,
      category,
      emoji,
      price,
      stock: isNaN(stock) ? 0 : stock,
      maker,
      promo,
      desc
    });
  }

  resetFormProduk();
  simpanData();
}

function editProdukAdmin(id) {
  const p = db.products.find(item => item.id === id);
  if (!p) return;
  document.getElementById("editProdukId").value = p.id;
  document.getElementById("inpNamaProduk").value = p.name;
  document.getElementById("inpKategoriProduk").value = p.category;
  document.getElementById("inpEmojiProduk").value = p.emoji;
  document.getElementById("inpHargaProduk").value = p.price;
  document.getElementById("inpStokProduk").value = p.stock;
  document.getElementById("inpUsahaProduk").value = p.maker;
  document.getElementById("inpPromoProduk").value = p.promo || "";
  document.getElementById("inpDeskProduk").value = p.desc;
  document.getElementById("judulFormProduk").textContent = "Edit Produk Lokal";
}

function hapusProdukAdmin(id) {
  db.products = db.products.filter(p => p.id !== id);
  keranjang = keranjang.filter(k => k.id !== id);
  simpanData();
}

function resetFormProduk() {
  document.getElementById("editProdukId").value = "";
  document.getElementById("inpNamaProduk").value = "";
  document.getElementById("inpEmojiProduk").value = "";
  document.getElementById("inpHargaProduk").value = "";
  document.getElementById("inpStokProduk").value = "";
  document.getElementById("inpUsahaProduk").value = "";
  document.getElementById("inpPromoProduk").value = "";
  document.getElementById("inpDeskProduk").value = "";
  document.getElementById("judulFormProduk").textContent = "Tambah Produk Lokal Baru";
}

function selesaikanPesanan(id) {
  const ord = db.orders.find(o => o.id === id);
  if (ord && ord.status !== "Selesai") {
    ord.status = "Selesai";
    db.finance.unshift({
      id: Date.now(),
      type: "income",
      title: `Penjualan ${ord.id} (${ord.buyer})`,
      amount: ord.total,
      date: tanggalSekarang()
    });
    simpanData();
  }
}

function hapusPesanan(id) {
  db.orders = db.orders.filter(o => o.id !== id);
  simpanData();
}

function tambahKas() {
  const type = document.getElementById("inpKasTipe").value;
  const amount = Number(document.getElementById("inpKasNominal").value);
  const title = document.getElementById("inpKasKet").value.trim();
  if (!title || !amount || amount <= 0) return;

  db.finance.unshift({
    id: Date.now(),
    type,
    title,
    amount,
    date: tanggalSekarang()
  });

  document.getElementById("inpKasNominal").value = "";
  document.getElementById("inpKasKet").value = "";
  simpanData();
}

function hapusKas(id) {
  db.finance = db.finance.filter(f => f.id !== id);
  simpanData();
}

function simpanPengaturan() {
  const brand = document.getElementById("setBrand").value.trim();
  const tagline = document.getElementById("setTagline").value.trim();
  const heroTitle = document.getElementById("setHeroTitle").value.trim();
  const heroDesc = document.getElementById("setHeroDesc").value.trim();
  const waAdmin = document.getElementById("setWaAdmin").value.trim();
  const lokasi = document.getElementById("setLokasi").value.trim();
  const pinBaru = document.getElementById("setPinBaru").value.trim();

  if (brand) db.settings.brand = brand;
  if (tagline) db.settings.tagline = tagline;
  if (heroTitle) db.settings.heroTitle = heroTitle;
  if (heroDesc) db.settings.heroDesc = heroDesc;
  if (waAdmin) db.settings.waAdmin = waAdmin;
  if (lokasi) db.settings.lokasi = lokasi;
  if (pinBaru) db.settings.pin = pinBaru;

  document.getElementById("setPinBaru").value = "";
  simpanData();
  alert("Pengaturan berhasil disimpan.");
}

function eksporData() {
  const uri = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db, null, 2));
  const link = document.createElement("a");
  link.href = uri;
  link.download = "ulla_newanakc_produk_lokal.json";
  link.click();
}

function resetSemuaData() {
  if (!confirm("Reset semua data ke bawaan awal?")) return;
  db = structuredClone(dataAwal);
  keranjang = [];
  simpanData();
}

// --- RENDER SEMUA ---
function renderSemua() {
  document.getElementById("hdrBrand").textContent = db.settings.brand;
  document.getElementById("hdrTagline").textContent = db.settings.tagline;
  document.getElementById("heroTitle").textContent = db.settings.heroTitle;
  document.getElementById("heroDesc").textContent = db.settings.heroDesc;
  document.getElementById("kontakWaText").textContent = db.settings.waAdmin;
  document.getElementById("lokasiUsahaText").textContent = db.settings.lokasi;

  document.getElementById("setBrand").value = db.settings.brand;
  document.getElementById("setTagline").value = db.settings.tagline;
  document.getElementById("setHeroTitle").value = db.settings.heroTitle;
  document.getElementById("setHeroDesc").value = db.settings.heroDesc;
  document.getElementById("setWaAdmin").value = db.settings.waAdmin;
  document.getElementById("setLokasi").value = db.settings.lokasi;

  document.getElementById("countProduk").textContent = db.products.length;
  renderKatalog();
  renderKeranjang();

  document.getElementById("daftarUlasan").innerHTML = db.reviews.length === 0
    ? `<div class="empty">Belum ada ulasan pembeli.</div>`
    : db.reviews.map(r => `
      <div class="product-card">
        <div class="row" style="justify-content: space-between;">
          <strong>${esc(r.name)}</strong>
          <span class="badge">${esc(r.rating)}</span>
        </div>
        <div class="prod-desc">${esc(r.text)}</div>
        <div class="stock-txt">${esc(r.date)}</div>
      </div>
    `).join("");

  const saldoKas = db.finance.reduce((sum, f) => sum + (f.type === "income" ? f.amount : -f.amount), 0);
  document.getElementById("admJmlPesanan").textContent = db.orders.length;
  document.getElementById("admKasTotal").textContent = rupiah(saldoKas);

  document.getElementById("admDaftarProduk").innerHTML = db.products.map(p => `
    <div class="product-card">
      <div class="prod-name">${esc(p.emoji)} ${esc(p.name)}</div>
      <div class="stock-txt">${esc(p.category)} • ${rupiah(p.price)} • Stok: ${p.stock}</div>
      <div class="prod-foot" style="margin-top: 8px;">
        <span class="stock-txt">${esc(p.maker)}</span>
        <div class="row">
          <button class="btn btn-edit" onclick="editProdukAdmin(${p.id})">Edit</button>
          <button class="btn btn-danger" onclick="hapusProdukAdmin(${p.id})">Hapus</button>
        </div>
      </div>
    </div>
  `).join("");

  document.getElementById("admDaftarPesanan").innerHTML = db.orders.length === 0
    ? `<div class="empty">Belum ada pesanan masuk.</div>`
    : db.orders.map(o => `
      <div class="product-card">
        <div class="row" style="justify-content: space-between;">
          <strong>${esc(o.id)} • ${rupiah(o.total)}</strong>
          <span class="badge ${o.status === "Menunggu" ? "badge-promo" : ""}">${esc(o.status)}</span>
        </div>
        <div class="prod-desc">Pembeli: <strong>${esc(o.buyer)}</strong> (${esc(o.wa)})<br>Item: ${esc(o.items)}<br>Alamat: ${esc(o.address)}</div>
        <div class="prod-foot">
          <span class="stock-txt">${esc(o.date)}</span>
          <div class="row">
            ${o.status !== "Selesai" ? `<button class="btn btn-edit" onclick="selesaikanPesanan('${o.id}')">Selesaikan & Catat Kas</button>` : ""}
            <button class="btn btn-danger" onclick="hapusPesanan('${o.id}')">Hapus</button>
          </div>
        </div>
      </div>
    `).join("");

  document.getElementById("admDaftarKas").innerHTML = db.finance.map(f => `
    <div class="product-card">
      <div class="row" style="justify-content: space-between;">
        <div>
          <strong>${esc(f.title)}</strong>
          <div class="stock-txt">${esc(f.date)}</div>
        </div>
        <div style="text-align: right;">
          <div class="price" style="color: ${f.type === "income" ? "var(--primary)" : "var(--danger)"};">
            ${f.type === "income" ? "+" : "-"} ${rupiah(f.amount)}
          </div>
          <button class="btn btn-danger" style="margin-top: 4px;" onclick="hapusKas(${f.id})">Hapus</button>
        </div>
      </div>
    </div>
  `).join("");
}

function setTema(dark) {
  document.body.classList.toggle("dark", dark);
  document.getElementById("themeBtn").textContent = dark ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
}

document.getElementById("themeBtn").addEventListener("click", () => {
  setTema(!document.body.classList.contains("dark"));
});

setTema(localStorage.getItem(THEME_KEY) === "dark");
renderSemua();