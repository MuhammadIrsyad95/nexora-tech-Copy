/* ==========================================================
   NEXORA TECH — script.js
   1. CONFIG   2. DATA (edit here)   3. HELPERS   4. RENDER   5. UI
   ========================================================== */

/* ---------- 1. Configuration ---------- */
const WHATSAPP = {
  number: "6282113718377",
  brand: "NEXORA TECH",
  generalMessage: "Halo NEXORA TECH, saya ingin bertanya tentang koleksi laptop yang tersedia.",
  // Message uses the promo price (simulated) when available
  productMessage: (p) => {
    const price = hasPromo(p) || hasPrice(p) ? ` dengan harga simulasi ${rupiah(currentPrice(p))}` : "";
    return `Halo NEXORA TECH, saya tertarik dengan ${p.name}${price}. Apakah unit masih tersedia? Saya ingin mengetahui informasi lebih lanjut.`;
  },
};

const DISCLAIMER =
  "Harga dan promo pada website merupakan simulasi untuk demonstrasi. Silakan hubungi penjual untuk informasi harga sebenarnya.";
const TO_CONFIRM = "Konfirmasi kepada penjual";
const PLACEHOLDER_IMG = "assets/images/placeholder.svg";

/* ---------- 2. Data ----------
   PRODUCTS: the single source of truth for cards and the detail modal.
   - originalPrice / promoPrice: numbers in Rupiah (DEMONSTRATION prices). Savings are calculated.
     Set promoPrice to null to show "Hubungi untuk Harga".
   - images: exactly 3 URLs. Representative placeholders, not photos of the actual units.
     Replace with local files (e.g. "assets/images/x390-1.jpg") when real photos exist. */
const unsplash = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const PRODUCTS = [
  {
    id: "thinkpad-x390",
    brand: "Lenovo",
    name: "Lenovo ThinkPad X390",
    processor: "Intel Core i5 Gen 8",
    ram: "8GB",
    storage: "SSD 256GB",
    originalPrice: 3800000,
    promoPrice: 3250000,
    stockStatus: "Konfirmasi Ketersediaan",
    images: [unsplash("1496181133206-80ce9b88a853"), unsplash("1593062096033-9a26b09da705"), unsplash("1484788984921-03950022c9ef")],
    bonus: ["Tas punggung", "Mouse wireless", "Charger original"],
  },
  {
    id: "latitude-5310",
    brand: "Dell",
    name: "Dell Latitude 5310",
    processor: "Intel Core i5 Gen 10",
    ram: "8GB",
    storage: "SSD 256GB",
    originalPrice: 4850000,
    promoPrice: 4250000,
    stockStatus: "Konfirmasi Ketersediaan",
    images: [unsplash("1588872657578-7efd1f1555ed"), unsplash("1593642532744-d377ab507dc8"), unsplash("1593642632559-0c6d3fc62b89")],
    bonus: ["Tas punggung", "Mouse wireless", "Charger original"],
  },
  {
    id: "thinkpad-t14s",
    brand: "Lenovo",
    name: "Lenovo ThinkPad T14s",
    processor: "Intel Core i5 Gen 11",
    ram: "8GB",
    storage: "SSD 256GB",
    originalPrice: 5950000,
    promoPrice: 5250000,
    stockStatus: "Konfirmasi Ketersediaan",
    images: [unsplash("1618424181497-157f25b6ddd5"), unsplash("1517694712202-14dd9538aa97"), unsplash("1504707748692-419802cf939d")],
    bonus: ["Tas punggung", "Mouse wireless", "Charger original"],
  },
];

/* Bonus catalogue — used by the bonus section and the product detail modal.
   Only the charger is stated as original. */
const BONUSES = [
  { name: "Tas punggung", title: "Tas Punggung", icon: "backpack", desc: "Bawa laptop baru Anda dengan nyaman ke mana saja." },
  { name: "Mouse wireless", title: "Mouse Wireless", icon: "mouse", desc: "Bekerja lebih nyaman dan rapi sejak hari pertama." },
  { name: "Charger original", title: "Charger Original", icon: "plug-zap", desc: "Dilengkapi charger original untuk daya yang andal." },
];

/* ---------- 3. Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const isNum = (n) => typeof n === "number" && isFinite(n);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const hasPrice = (p) => isNum(p.promoPrice);
const hasPromo = (p) => hasPrice(p) && isNum(p.originalPrice) && p.originalPrice > p.promoPrice;
const currentPrice = (p) => (hasPrice(p) ? p.promoPrice : null);
const savings = (p) => (hasPromo(p) ? p.originalPrice - p.promoPrice : 0); // calculated, never hardcoded
const savingsPercent = (p) => (hasPromo(p) ? Math.round((savings(p) / p.originalPrice) * 100) : 0);
const waLink = (message) => `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(message)}`;
const bonusInfo = (name) =>
  BONUSES.find((b) => b.name.toLowerCase() === String(name).toLowerCase()) ||
  { name, title: name, icon: "gift", desc: "" };

const state = { query: "", brand: "all", sort: "default" };

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

/* Broken image fallback (also for images added dynamically) */
function attachFallback(img) {
  const useFallback = () => {
    if (img.dataset.failed) return;
    img.dataset.failed = "1";
    img.src = PLACEHOLDER_IMG;
  };
  img.addEventListener("error", useFallback);
  if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) useFallback();
}

/* ---------- 4. Render ---------- */

/* Price block: original (strikethrough), promo price, savings */
function priceBlock(p, large = false) {
  if (!hasPrice(p)) return `<div class="pricing"><strong class="pricing__now pricing__now--muted">Hubungi untuk Harga</strong></div>`;
  const promo = hasPromo(p);
  return `
    <div class="pricing ${large ? "pricing--lg" : ""}">
      ${promo ? `<s class="pricing__old"><span class="sr-only">Harga awal </span>${rupiah(p.originalPrice)}</s>` : ""}
      <strong class="pricing__now"><span class="sr-only">Harga promo </span>${rupiah(p.promoPrice)}</strong>
      ${promo ? `<span class="pricing__save"><i data-lucide="tag"></i>Hemat ${rupiah(savings(p))}</span>` : ""}
    </div>`;
}

/* Reusable image gallery (cards + modal) */
function galleryHTML(p, { eager = false, thumbs = true } = {}) {
  const n = p.images.length;
  const imgs = p.images
    .map((src, i) => `<img class="gallery__img ${i === 0 ? "is-active" : ""}" src="${esc(src)}" alt="${esc(p.name)} — foto ilustrasi ${i + 1} dari ${n}" ${eager || i === 0 ? "" : 'loading="lazy"'} width="1200" height="800" draggable="false">`)
    .join("");
  const thumbBtns = p.images
    .map((src, i) => `<button type="button" class="gallery__thumb ${i === 0 ? "is-active" : ""}" data-gallery-thumb="${i}" aria-label="Tampilkan foto ${i + 1} dari ${n}" aria-current="${i === 0}"><img src="${esc(src)}" alt="" loading="lazy" width="160" height="110" draggable="false"></button>`)
    .join("");
  return `
    <div class="gallery" data-gallery data-product="${p.id}" data-index="0" data-count="${n}">
      <div class="gallery__stage" tabindex="0" role="group" aria-roledescription="galeri foto" aria-label="Galeri foto ${esc(p.name)} — klik untuk memperbesar">
        ${imgs}
        <button type="button" class="gallery__nav gallery__nav--prev" data-gallery-prev aria-label="Foto sebelumnya"><i data-lucide="chevron-left"></i></button>
        <button type="button" class="gallery__nav gallery__nav--next" data-gallery-next aria-label="Foto berikutnya"><i data-lucide="chevron-right"></i></button>
        <span class="gallery__count" aria-live="polite" aria-atomic="true">1/${n}</span>
      </div>
      ${thumbs ? `<div class="gallery__thumbs" role="group" aria-label="Pilih foto">${thumbBtns}</div>` : ""}
    </div>`;
}

function productCard(p) {
  return `
    <article class="card reveal" data-id="${p.id}">
      <div class="card__media">
        ${galleryHTML(p)}
        <span class="card__tag">${esc(p.brand)}</span>
        ${hasPromo(p) ? `<span class="card__promo">Promo ${savingsPercent(p)}%</span>` : ""}
      </div>
      <div class="card__body">
        <div>
          <span class="card__brand">${esc(p.brand)}</span>
          <h3>${esc(p.name)}</h3>
        </div>
        <ul class="card__specs">
          <li><i data-lucide="cpu"></i><span>${esc(p.processor)}</span></li>
          <li><i data-lucide="memory-stick"></i><span>RAM ${esc(p.ram)}</span></li>
          <li><i data-lucide="hard-drive"></i><span>${esc(p.storage)}</span></li>
        </ul>
        ${priceBlock(p)}
        <div class="card__badges">
          <span class="badge badge--bonus"><i data-lucide="gift"></i>Gratis ${p.bonus.length} bonus</span>
          <span class="badge"><i data-lucide="package-search"></i>${esc(p.stockStatus)}</span>
        </div>
        <div class="card__actions">
          <button type="button" class="btn btn--glass btn--sm" data-details="${p.id}">Lihat Detail</button>
          <a class="btn btn--wa btn--sm" href="${waLink(WHATSAPP.productMessage(p))}" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle"></i>Tanya via WhatsApp</a>
        </div>
      </div>
    </article>`;
}

function getVisibleProducts() {
  const q = state.query.trim().toLowerCase();
  let list = PRODUCTS.filter(
    (p) => (state.brand === "all" || p.brand === state.brand) && (!q || p.name.toLowerCase().includes(q))
  );
  if (state.sort !== "default") {
    // Sort by the current (promo) price; unpriced products stay at the end.
    const dir = state.sort === "price-asc" ? 1 : -1;
    const priced = list.filter(hasPrice).sort((a, b) => dir * (a.promoPrice - b.promoPrice));
    list = priced.concat(list.filter((p) => !hasPrice(p)));
  }
  return list;
}

function renderProducts() {
  const list = getVisibleProducts();
  const grid = $("#productGrid");
  grid.innerHTML = list.map(productCard).join("");
  $$("img", grid).forEach(attachFallback);
  $("#emptyState").hidden = list.length > 0;
  grid.hidden = list.length === 0;
  $("#resultsCount").textContent = list.length ? `Menampilkan ${list.length} dari ${PRODUCTS.length} laptop` : "";
  refreshIcons();
  observeReveals();
  // Re-rendered cards are shown immediately so results never stay hidden
  $$(".reveal", grid).forEach((el) => el.classList.add("is-visible"));
}

function renderBonuses() {
  $("#bonusGrid").innerHTML = BONUSES.map(
    (b, i) => `
    <article class="bonus__card reveal">
      <span class="bonus__num" aria-hidden="true">0${i + 1}</span>
      <span class="bonus__icon"><i data-lucide="${b.icon}"></i></span>
      <h3>${esc(b.title)}</h3>
      <p>${esc(b.desc)}</p>
    </article>`
  ).join("");
}

/* ---------- 5. UI ---------- */

/* WhatsApp: general buttons */
function initWhatsApp() {
  $$('[data-wa="general"]').forEach((a) => {
    a.href = waLink(WHATSAPP.generalMessage);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
  $$("[data-disclaimer]").forEach((el) => (el.textContent = DISCLAIMER));
}

/* Gallery behaviour (event delegation: works for cards and the modal) */
function setSlide(root, index) {
  const count = Number(root.dataset.count);
  const i = (index + count) % count;
  root.dataset.index = i;
  $$(".gallery__img", root).forEach((img, n) => img.classList.toggle("is-active", n === i));
  $$(".gallery__thumb", root).forEach((t, n) => {
    t.classList.toggle("is-active", n === i);
    t.setAttribute("aria-current", n === i);
  });
  $(".gallery__count", root).textContent = `${i + 1}/${count}`;
}

function initGalleries() {
  const go = (el, delta) => {
    const root = el.closest("[data-gallery]");
    setSlide(root, Number(root.dataset.index) + delta);
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-gallery-thumb]");
    if (t) return setSlide(t.closest("[data-gallery]"), Number(t.dataset.galleryThumb));
    const prev = e.target.closest("[data-gallery-prev]");
    if (prev) return go(prev, -1);
    const next = e.target.closest("[data-gallery-next]");
    if (next) return go(next, 1);
    // Click on the photo itself → open the full-screen viewer (never the detail modal)
    const stage = e.target.closest(".gallery__stage");
    if (stage) openViewer(stage.closest("[data-gallery]"), stage);
  });
  document.addEventListener("keydown", (e) => {
    const stage = e.target.closest && e.target.closest(".gallery__stage");
    if (!stage || e.target !== stage) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(stage, -1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(stage, 1); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openViewer(stage.closest("[data-gallery]"), stage); }
  });
  // Touch swipe
  let startX = null;
  document.addEventListener("touchstart", (e) => {
    startX = e.target.closest(".gallery__stage") ? e.touches[0].clientX : null;
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    const stage = e.target.closest(".gallery__stage");
    if (stage && Math.abs(dx) > 40) go(stage, dx < 0 ? 1 : -1);
    startX = null;
  }, { passive: true });
}

/* Scroll lock shared by stacked dialogs: keep locked while any dialog is open */
const syncScrollLock = () => document.body.classList.toggle("no-scroll", !!$("dialog[open]") || $("#nav").classList.contains("is-open"));

/* Full-screen image viewer (dialog #2, stacks above the detail modal) */
const viewer = { product: null, index: 0, zoomed: false, source: null, opener: null };

function viewerShow(i) {
  const count = viewer.product.images.length;
  viewer.index = (i + count) % count;
  setZoom(false);
  $$(".viewer__img").forEach((img, n) => img.classList.toggle("is-active", n === viewer.index));
  $$(".viewer__thumb").forEach((t, n) => {
    t.classList.toggle("is-active", n === viewer.index);
    t.setAttribute("aria-current", n === viewer.index);
  });
  $("#viewerCount").textContent = `${viewer.index + 1}/${count}`;
}

function setZoom(on, ev) {
  viewer.zoomed = on;
  const stage = $("#viewerStage");
  stage.classList.toggle("is-zoomed", on);
  if (on && ev) moveZoom(ev);
  if (!on) stage.style.removeProperty("--ox"), stage.style.removeProperty("--oy");
}

function moveZoom(ev) {
  const r = $("#viewerStage").getBoundingClientRect();
  const stage = $("#viewerStage");
  stage.style.setProperty("--ox", ((ev.clientX - r.left) / r.width) * 100 + "%");
  stage.style.setProperty("--oy", ((ev.clientY - r.top) / r.height) * 100 + "%");
}

function openViewer(galleryRoot, opener) {
  const p = PRODUCTS.find((x) => x.id === galleryRoot.dataset.product);
  if (!p) return;
  const dlg = $("#viewer");
  viewer.product = p;
  viewer.source = galleryRoot;
  viewer.opener = opener;
  const n = p.images.length;
  $("#viewerTitle").textContent = p.name;
  // Remove previous images, keep the nav buttons
  $$(".viewer__img", $("#viewerStage")).forEach((el) => el.remove());
  $("#viewerStage").insertAdjacentHTML(
    "afterbegin",
    p.images.map((src, i) => `<img class="viewer__img" src="${esc(src)}" alt="${esc(p.name)} — foto ilustrasi ${i + 1} dari ${n}" draggable="false">`).join("")
  );
  $("#viewerThumbs").innerHTML = p.images
    .map((src, i) => `<button type="button" class="viewer__thumb" data-viewer-thumb="${i}" aria-label="Tampilkan foto ${i + 1} dari ${n}"><img src="${esc(src)}" alt="" draggable="false"></button>`)
    .join("");
  $$("img", dlg).forEach(attachFallback);
  viewerShow(Number(galleryRoot.dataset.index) || 0);
  dlg.showModal();
  document.body.classList.add("no-scroll");
  refreshIcons();
  $("#viewerStage").focus({ preventScroll: true });
}

function initViewer() {
  const dlg = $("#viewer");
  const stage = $("#viewerStage");
  const step = (d) => viewerShow(viewer.index + d);

  // Cleanup is idempotent: runs from the close button directly and from the native close event (Escape)
  const afterClose = () => {
    setZoom(false);
    // Keep the originating gallery in sync with the last viewed photo
    if (viewer.source && document.contains(viewer.source)) setSlide(viewer.source, viewer.index);
    syncScrollLock();
    if (viewer.opener && document.contains(viewer.opener)) viewer.opener.focus({ preventScroll: true });
  };
  $("#viewerClose").addEventListener("click", () => { dlg.close(); afterClose(); });
  $("#viewerPrev").addEventListener("click", (e) => { e.stopPropagation(); step(-1); });
  $("#viewerNext").addEventListener("click", (e) => { e.stopPropagation(); step(1); });
  $("#viewerThumbs").addEventListener("click", (e) => {
    const t = e.target.closest("[data-viewer-thumb]");
    if (t) viewerShow(Number(t.dataset.viewerThumb));
  });

  // Keyboard: arrows navigate (Escape is handled natively by <dialog>)
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });

  // Pointer: tap/click = toggle zoom, horizontal drag = swipe, pan while zoomed
  let down = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    down = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    try { stage.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ }
  });
  stage.addEventListener("pointermove", (e) => {
    if (viewer.zoomed && (e.pointerType === "mouse" || down)) moveZoom(e);
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) down.moved = true;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    const wasMoved = down.moved;
    down = null;
    if (!wasMoved) return setZoom(!viewer.zoomed, e);
    if (!viewer.zoomed && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener("pointercancel", () => { down = null; });
  stage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setZoom(!viewer.zoomed); }
  });

  dlg.addEventListener("close", afterClose);
}

/* Filters */
function resetChips(activeBrand) {
  $$(".chip").forEach((c) => {
    const on = c.dataset.brand === activeBrand;
    c.classList.toggle("is-active", on);
    c.setAttribute("aria-pressed", on);
  });
}

function initFilters() {
  // Sorting is available when numeric prices exist
  if (PRODUCTS.some(hasPrice)) $("#sortWrap").hidden = false;

  $("#searchInput").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderProducts();
  });
  $$(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      state.brand = chip.dataset.brand;
      resetChips(state.brand);
      renderProducts();
    })
  );
  $("#sortSelect").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderProducts();
  });
  $("#resetFilters").addEventListener("click", () => {
    state.query = "";
    state.brand = "all";
    state.sort = "default";
    $("#searchInput").value = "";
    $("#sortSelect").value = "default";
    resetChips("all");
    renderProducts();
  });
}

/* Product detail modal (native <dialog>: focus trap + Esc handled by the browser) */
function specRows(p) {
  const known = [
    ["Merek", p.brand],
    ["Produk", p.name],
    ["Prosesor", p.processor],
    ["RAM", p.ram],
    ["Penyimpanan", p.storage],
  ];
  const unknown = ["Ukuran layar", "Resolusi layar", "Kondisi baterai", "Sistem operasi", "Dimensi fisik"];
  return (
    known.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join("") +
    `<tr><th scope="row">Ketersediaan</th><td>${esc(p.stockStatus)}</td></tr>` +
    unknown.map((k) => `<tr><th scope="row">${k}</th><td class="is-pending">${TO_CONFIRM}</td></tr>`).join("")
  );
}

function modalHTML(p) {
  return `
    <div class="modal__media">${galleryHTML(p, { eager: true })}</div>
    <div class="modal__body">
      <div class="modal__scroll">
        <span class="eyebrow">${esc(p.brand)}</span>
        <h2 id="modalTitle">${esc(p.name)}</h2>
        <p class="modal__sub">${esc(p.processor)} · RAM ${esc(p.ram)} · ${esc(p.storage)}</p>

        <div class="modal__price">
          ${priceBlock(p, true)}
        </div>
        <p class="disclaimer disclaimer--sm" role="note"><i data-lucide="info"></i><span>${esc(DISCLAIMER)}</span></p>

        <h3 class="modal__h">Spesifikasi</h3>
        <table class="spec-table"><tbody>${specRows(p)}</tbody></table>

        <h3 class="modal__h">Kondisi Produk</h3>
        <p class="modal__text">Kondisi dan kelengkapan unit dapat dikonfirmasi langsung kepada penjual.</p>

        <h3 class="modal__h">Bonus Pembelian</h3>
        <ul class="modal__bonus">
          ${p.bonus.map((b) => { const info = bonusInfo(b); return `<li><i data-lucide="${info.icon}"></i><span>${esc(info.title)}</span></li>`; }).join("")}
        </ul>

        <h3 class="modal__h">Garansi</h3>
        <p class="modal__text">Informasi garansi dapat dikonfirmasi kepada penjual.</p>
        <p class="note note--left">Gambar hanya ilustrasi, bukan foto unit yang sebenarnya.</p>
      </div>
      <div class="modal__cta">
        <a class="btn btn--wa btn--block btn--lg" href="${waLink(WHATSAPP.productMessage(p))}" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle"></i>Tanyakan Produk via WhatsApp</a>
      </div>
    </div>`;
}

function initModal() {
  const modal = $("#productModal");
  const content = $("#modalContent");
  let opener = null;

  function open(id, trigger) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    opener = trigger;
    content.innerHTML = modalHTML(p);
    $$("img", content).forEach(attachFallback);
    refreshIcons();
    modal.showModal();
    document.body.classList.add("no-scroll");
    $(".modal__body", content).scrollTop = 0;
    modal.scrollTop = 0;
  }

  $("#productGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-details]");
    if (btn) open(btn.dataset.details, btn);
  });
  const afterClose = () => {
    syncScrollLock();
    if (opener && document.contains(opener)) opener.focus();
  };
  $("#modalClose").addEventListener("click", () => { modal.close(); afterClose(); });
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close(); // backdrop click
  });
  modal.addEventListener("close", afterClose);
}

/* Theme switcher (light default). The saved choice is applied before first paint by an inline script in <head>. */
const THEME_KEY = "nexora-theme";
const THEME_COLORS = { light: "#F4F6F9", dark: "#10151D" };

function applyTheme(theme, { animate = false } = {}) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-anim");
    setTimeout(() => root.classList.remove("theme-anim"), 400);
  }
  root.dataset.theme = theme;
  const dark = theme === "dark";
  const btn = $("#themeToggle");
  const label = dark ? "Beralih ke mode terang" : "Beralih ke mode gelap";
  btn.setAttribute("aria-pressed", dark);
  btn.setAttribute("aria-label", label);
  btn.title = label;
  $('meta[name="theme-color"]').setAttribute("content", THEME_COLORS[theme]);
}

function initTheme() {
  let saved = "light";
  try { saved = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch (_) { /* storage unavailable */ }
  applyTheme(saved);
  $("#themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next, { animate: true });
    try { localStorage.setItem(THEME_KEY, next); } catch (_) { /* ignore */ }
  });
}

/* FAQ accordion */
function initFaq() {
  $$(".faq__q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", !open);
      btn.closest(".faq__item").classList.toggle("is-open", !open);
    });
  });
}

/* Navbar: sticky shadow, mobile menu, active link, scroll-to-top */
function initNav() {
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const bar = $("#navbar");

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    document.body.classList.toggle("no-scroll", open);
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => window.innerWidth > 860 && setOpen(false));

  const links = $$(".nav__link");
  const sections = links.map((l) => $(l.getAttribute("href")));
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => s && spy.observe(s));

  const onScroll = () => {
    bar.classList.toggle("is-scrolled", window.scrollY > 8);
    $("#toTop").hidden = window.scrollY < 600;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  $("#toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* Reveal on scroll */
let revealObserver;
function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
    return;
  }
  revealObserver = revealObserver || new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("is-visible");
        revealObserver.unobserve(en.target);
      }
    }),
    { threshold: 0.12 }
  );
  $$(".reveal:not(.is-visible)").forEach((el) => revealObserver.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  $$("img[data-fallback]").forEach(attachFallback);
  initWhatsApp();
  initTheme();
  initGalleries();
  initViewer();
  initFilters();
  initModal();
  initFaq();
  initNav();
  renderBonuses();
  renderProducts();
  observeReveals();
  refreshIcons();
});
// Lucide is loaded with `defer`: run once more after everything has loaded
window.addEventListener("load", refreshIcons);
