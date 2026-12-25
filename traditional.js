/* =========================================================
   Ruchira Fashions — Traditional Wear Interactive Renderer
   Supports:
   - Supabase-ready Sarees & Ethnic Dresses catalog
   - Unaltered original photography + clearly labelled AI Model Preview gallery
   - Interactive hover & click-to-zoom image viewer
   - Size selection (M, L, XL, XXL), availability badge & Shopping Cart (localStorage)
   - Pre-filled WhatsApp Enquiry & Cart Checkout to Kavitha
   ========================================================= */

(function () {
  const WA_NUMBER = "17732635732";
  const CART_KEY = "ruchira_fashions_cart_v1";

  const tabsEl = document.getElementById("traditionalTabs");
  const subfiltersEl = document.getElementById("traditionalSubfilters");
  const containerEl = document.getElementById("traditionalCatalog");

  const modal = document.getElementById("traditionalModal");
  const modalClose = document.getElementById("tradModalClose");
  const galleryStage = document.getElementById("tradGalleryStage");
  const galleryThumbs = document.getElementById("tradGalleryThumbs");
  const modalEyebrow = document.getElementById("tradModalEyebrow");
  const modalStock = document.getElementById("tradModalStock");
  const modalTitle = document.getElementById("tradModalTitle");
  const modalPrice = document.getElementById("tradModalPrice");
  const modalDesc = document.getElementById("tradModalDesc");
  const sizeGroup = document.getElementById("tradSizeGroup");
  const sizeGrid = document.getElementById("tradSizeGrid");
  const sizeSelectedLabel = document.getElementById("tradSizeSelected");
  const modalMeta = document.getElementById("tradModalMeta");
  const addToCartBtn = document.getElementById("tradAddToCart");
  const modalWhatsapp = document.getElementById("tradModalWhatsapp");
  const modalNote = document.getElementById("tradModalNote");

  const bagBtn = document.getElementById("floatingBag");
  const bagCountEl = document.getElementById("bagCount");
  const cartBackdrop = document.getElementById("tradCartBackdrop");
  const cartDrawer = document.getElementById("tradCartDrawer");
  const cartClose = document.getElementById("tradCartClose");
  const cartItemsEl = document.getElementById("tradCartItems");
  const cartSubtotalEl = document.getElementById("tradCartSubtotal");
  const cartCheckoutBtn = document.getElementById("tradCartWhatsapp");

  if (!tabsEl || !subfiltersEl || !containerEl) return;

  const categories = window.RUCHIRA_TRADITIONAL_CATEGORIES || [];
  let products = [];
  let activeCategory = "all";
  let activeSubcategory = "all";

  let currentProduct = null;
  let activeImageIdx = 0;
  let selectedSize = "";
  let isZoomed = false;

  /* ---------------- Helpers ---------------- */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showNotice(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(window.__ruchiraToastTimer);
    window.__ruchiraToastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function formatPrice(product) {
    if (product.price === null || product.price === undefined || product.price === "") {
      return { text: "Price on Request", tbd: true, amount: 0 };
    }
    const num = Number(product.price);
    if (Number.isNaN(num)) {
      return { text: String(product.price), tbd: false, amount: 0 };
    }
    try {
      return {
        text: new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: product.currency || "USD",
          maximumFractionDigits: num % 1 === 0 ? 0 : 2
        }).format(num),
        tbd: false,
        amount: num
      };
    } catch {
      return { text: `$${num}`, tbd: false, amount: num };
    }
  }

  function categoryLabel(product) {
    const cat = categories.find((c) => c.id === product.category);
    return cat ? cat.label : product.category || "";
  }

  function displayTag(product) {
    return product.subcategory || categoryLabel(product);
  }

  function productImages(product) {
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images;
    }
    if (product.image_url) {
      return [
        {
          url: product.image_url,
          label: "Original Photo",
          is_ai: false,
          alt: `${product.name} — ${displayTag(product)}`
        }
      ];
    }
    return [];
  }

  function whatsappUrl(product, size) {
    const priceInfo = formatPrice(product);
    const parts = ["Hello Kavitha!"];
    parts.push(`I would like to enquire about "${product.name}"`);
    if (!priceInfo.tbd) parts.push(`(${priceInfo.text})`);
    if (size) parts.push(`in Size ${size}`);
    parts.push(`under ${displayTag(product)} at Ruchira Fashions.`);
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(parts.join(" "))}`;
  }

  function placeholderMarkup(subcategory) {
    return `
      <div class="trad-placeholder">
        <span class="trad-placeholder-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="8.5" cy="10" r="1.5" />
            <path d="M21 15l-5-5L5 19" />
          </svg>
        </span>
        <p class="trad-placeholder-sub">${escapeHtml(subcategory)}</p>
        <p class="trad-placeholder-note">Original Photo Coming Soon</p>
      </div>
    `;
  }

  /* ---------------- Cart (localStorage, Supabase-ready) ---------------- */
  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore storage errors */
    }
  }

  function updateCartUI() {
    const cart = loadCart();
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

    if (bagCountEl) bagCountEl.textContent = String(totalQty);
    if (bagBtn) bagBtn.classList.toggle("hidden", totalQty === 0);

    if (!cartItemsEl || !cartSubtotalEl || !cartCheckoutBtn) return;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<p class="cart-empty">Your shopping bag is currently empty.</p>`;
      cartSubtotalEl.textContent = "$0";
      cartCheckoutBtn.href = `https://wa.me/${WA_NUMBER}`;
      return;
    }

    let subtotal = 0;
    cartItemsEl.innerHTML = cart
      .map((item, idx) => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        return `
          <div class="cart-item">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
            <div>
              <h4 class="cart-item-title">${escapeHtml(item.name)}</h4>
              <p class="cart-item-meta">${
                item.size ? `Size ${escapeHtml(item.size)} · ` : ""
              }$${item.price}</p>
              <div class="cart-item-controls">
                <div class="qty-box">
                  <button type="button" data-cart-dec="${idx}" aria-label="Decrease quantity">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-inc="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="cart-remove" data-cart-rem="${idx}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    cartSubtotalEl.textContent = `$${subtotal}`;

    const summary = cart
      .map(
        (i) =>
          `• ${i.name}${i.size ? ` (Size ${i.size})` : ""} × ${i.qty} — $${i.price * i.qty}`
      )
      .join("\n");
    const msg = `Hello Kavitha! I would like to place an order / confirm availability at Ruchira Fashions:\n\n${summary}\n\nEstimated Total: $${subtotal}`;
    cartCheckoutBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function addToCart(product, size) {
    const priceInfo = formatPrice(product);
    if (priceInfo.tbd) {
      window.open(whatsappUrl(product, size), "_blank", "noopener,noreferrer");
      return;
    }

    const cart = loadCart();
    const existing = cart.find((i) => i.id === product.id && i.size === size);
    if (existing) {
      existing.qty += 1;
    } else {
      const imgs = productImages(product);
      cart.push({
        id: product.id,
        name: product.name,
        price: priceInfo.amount,
        size: size || "",
        qty: 1,
        image: imgs[0]?.url || ""
      });
    }
    saveCart(cart);
    updateCartUI();
    closeProductModal();
    openCartDrawer();
    showNotice(`Added ${product.name}${size ? ` (${size})` : ""} to bag`);
  }

  function openCartDrawer() {
    cartBackdrop?.classList.add("open");
    cartDrawer?.classList.add("open");
    cartDrawer?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    cartBackdrop?.classList.remove("open");
    cartDrawer?.classList.remove("open");
    cartDrawer?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  bagBtn?.addEventListener("click", openCartDrawer);
  cartClose?.addEventListener("click", closeCartDrawer);
  cartBackdrop?.addEventListener("click", closeCartDrawer);

  cartItemsEl?.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-cart-inc]");
    const dec = e.target.closest("[data-cart-dec]");
    const rem = e.target.closest("[data-cart-rem]");
    const cart = loadCart();

    if (inc) {
      cart[Number(inc.dataset.cartInc)].qty += 1;
    } else if (dec) {
      const idx = Number(dec.dataset.cartDec);
      if (cart[idx].qty > 1) cart[idx].qty -= 1;
      else cart.splice(idx, 1);
    } else if (rem) {
      cart.splice(Number(rem.dataset.cartRem), 1);
    } else {
      return;
    }
    saveCart(cart);
    updateCartUI();
  });

  /* ---------------- Catalog Rendering ---------------- */
  function renderTabs() {
    const total = products.length;
    const items = [
      { id: "all", label: "All Collections", count: total },
      ...categories.map((cat) => ({
        id: cat.id,
        label: cat.label,
        count: products.filter((p) => p.category === cat.id).length
      }))
    ];

    tabsEl.innerHTML = items
      .map(
        (item) => `
        <button
          type="button"
          class="trad-tab ${activeCategory === item.id ? "active" : ""}"
          data-trad-tab="${escapeHtml(item.id)}"
          role="tab"
          aria-selected="${activeCategory === item.id}"
        >
          <span>${escapeHtml(item.label)}</span>
          <span class="trad-tab-count">(${item.count})</span>
        </button>
      `
      )
      .join("");
  }

  function renderSubfilters() {
    const relevantCategories =
      activeCategory === "all"
        ? categories
        : categories.filter((c) => c.id === activeCategory);

    const subs = relevantCategories.flatMap((c) => c.subcategories);
    const chips = ["all", ...subs];

    subfiltersEl.innerHTML = chips
      .map(
        (sub) => `
        <button
          type="button"
          class="trad-chip ${activeSubcategory === sub ? "active" : ""}"
          data-trad-sub="${escapeHtml(sub)}"
        >
          ${sub === "all" ? "All Styles" : escapeHtml(sub)}
        </button>
      `
      )
      .join("");
  }

  function cardMarkup(product) {
    const priceInfo = formatPrice(product);
    const imgs = productImages(product);
    const mainImg = imgs[0];
    const hasAiPreview = imgs.some((i) => i.is_ai);
    const inStock = product.stock_status === "In Stock";

    return `
      <article class="trad-card" data-product-id="${escapeHtml(product.id)}">
        <div class="trad-card-media">
          <div class="trad-badge-stack">
            <span class="trad-badge ${product.code ? "trad-badge-code" : ""}">
              ${escapeHtml(product.code || displayTag(product))}
            </span>
            ${
              hasAiPreview
                ? `<span class="trad-badge">2 Views</span>`
                : ""
            }
          </div>
          ${
            mainImg
              ? `
                <img
                  src="${escapeHtml(mainImg.url)}"
                  alt="${escapeHtml(mainImg.alt || product.name)}"
                  class="trad-card-img"
                  loading="lazy"
                  decoding="async"
                />
                <span class="trad-photo-tag">${escapeHtml(mainImg.label || "Original Photo")}</span>
              `
              : placeholderMarkup(displayTag(product))
          }
        </div>
        <div class="trad-card-body">
          <p class="trad-card-sub">${escapeHtml(displayTag(product))}</p>
          <h4 class="trad-card-title">${escapeHtml(product.name)}</h4>
          <div class="trad-card-price-row">
            <p class="trad-card-price ${priceInfo.tbd ? "tbd" : ""}">${escapeHtml(priceInfo.text)}</p>
            <span class="trad-stock-pill ${inStock ? "" : "request"}">
              ${escapeHtml(product.stock_status || (inStock ? "In Stock" : "On Request"))}
            </span>
          </div>
          ${
            product.sizes && product.sizes.length
              ? `<p class="trad-card-sizes"><strong>Sizes</strong>${escapeHtml(
                  product.sizes.join(" · ")
                )}</p>`
              : ""
          }
          <div class="trad-card-actions">
            <button
              type="button"
              class="trad-btn trad-btn-details"
              data-trad-details="${escapeHtml(product.id)}"
            >
              View Details
            </button>
            <a
              href="${whatsappUrl(product, product.sizes?.[0] || "")}"
              target="_blank"
              rel="noopener noreferrer"
              class="trad-btn trad-btn-whatsapp"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderCatalog() {
    const targetCategories =
      activeCategory === "all"
        ? categories
        : categories.filter((c) => c.id === activeCategory);

    const sectionsHtml = targetCategories
      .map((cat) => {
        const filtered = products.filter((p) => {
          if (p.category !== cat.id) return false;
          if (activeSubcategory !== "all" && p.subcategory !== activeSubcategory) return false;
          return true;
        });
        if (filtered.length === 0) return "";

        return `
          <div class="trad-category-block" id="trad-${escapeHtml(cat.id)}">
            <div class="trad-category-header">
              <div>
                <h3 class="trad-cat-title">${escapeHtml(cat.label)}</h3>
              </div>
              <p class="trad-cat-desc">${escapeHtml(cat.description)}</p>
            </div>
            <div class="trad-grid">
              ${filtered.map(cardMarkup).join("")}
            </div>
          </div>
        `;
      })
      .filter(Boolean)
      .join("");

    containerEl.innerHTML =
      sectionsHtml ||
      `<div class="trad-empty-state">No products found in this style yet. Check back soon or enquire on WhatsApp!</div>`;
  }

  /* ---------------- Gallery & Zoom Modal ---------------- */
  function renderGallery() {
    if (!currentProduct || !galleryStage || !galleryThumbs) return;
    const imgs = productImages(currentProduct);
    isZoomed = false;
    galleryStage.classList.remove("zoomed");

    if (imgs.length === 0) {
      galleryStage.classList.add("no-zoom");
      galleryStage.innerHTML = placeholderMarkup(currentProduct.subcategory);
      galleryThumbs.innerHTML = "";
      galleryThumbs.style.display = "none";
      return;
    }

    galleryStage.classList.remove("no-zoom");
    const activeImg = imgs[activeImageIdx] || imgs[0];
    const showOverlayTag = Boolean(activeImg.label && activeImg.show_tag !== false);
    galleryStage.innerHTML = `
      ${
        showOverlayTag
          ? `<span class="trad-photo-tag ${activeImg.is_ai ? "ai" : ""}" style="top: 12px; bottom: auto; left: 12px;">
        ${escapeHtml(activeImg.label)}
      </span>`
          : ""
      }
      <img
        src="${escapeHtml(activeImg.url)}"
        alt="${escapeHtml(activeImg.alt || currentProduct.name)}"
        class="trad-gallery-img"
        id="tradZoomImg"
      />
      <button type="button" class="trad-zoom-btn" id="tradZoomToggle" aria-label="Toggle zoom">
        Zoom
      </button>
    `;

    if (imgs.length > 1) {
      galleryThumbs.style.display = "flex";
      galleryThumbs.innerHTML = imgs
        .map((img, idx) => {
          const thumbText = img.thumb_label ?? img.label ?? "";
          return `
          <button
            type="button"
            class="trad-thumb ${idx === activeImageIdx ? "active" : ""} ${img.is_ai ? "ai" : ""}"
            data-trad-thumb="${idx}"
            aria-label="View ${escapeHtml(thumbText || "product photo")}"
          >
            <img src="${escapeHtml(img.url)}" alt="${escapeHtml(thumbText || currentProduct.name)}" />
            ${thumbText ? `<span class="trad-thumb-label">${escapeHtml(thumbText)}</span>` : ""}
          </button>
        `;
        })
        .join("");
    } else {
      galleryThumbs.innerHTML = "";
      galleryThumbs.style.display = "none";
    }
  }

  function updateModalZoomOrigin(e) {
    if (!isZoomed) return;
    const img = document.getElementById("tradZoomImg");
    if (!img) return;
    const rect = galleryStage.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    img.style.transformOrigin = `${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`;
  }

  galleryStage?.addEventListener("click", (e) => {
    if (galleryStage.classList.contains("no-zoom")) return;
    isZoomed = !isZoomed;
    galleryStage.classList.toggle("zoomed", isZoomed);
    const toggle = document.getElementById("tradZoomToggle");
    if (toggle) toggle.textContent = isZoomed ? "Reset" : "Zoom";
    if (isZoomed) {
      updateModalZoomOrigin(e);
    } else {
      const img = document.getElementById("tradZoomImg");
      if (img) img.style.transformOrigin = "center center";
    }
  });

  galleryStage?.addEventListener("mousemove", updateModalZoomOrigin);

  galleryThumbs?.addEventListener("click", (e) => {
    const thumb = e.target.closest("[data-trad-thumb]");
    if (!thumb) return;
    activeImageIdx = Number(thumb.dataset.tradThumb);
    renderGallery();
  });

  function renderSizeSelector(product) {
    if (!sizeGroup || !sizeGrid || !sizeSelectedLabel) return;
    const sizes = Array.isArray(product.sizes) ? product.sizes : [];
    if (sizes.length === 0) {
      sizeGroup.style.display = "none";
      selectedSize = "";
      return;
    }

    sizeGroup.style.display = "block";
    if (!sizes.includes(selectedSize)) selectedSize = sizes[0];
    sizeSelectedLabel.textContent = `Selected: ${selectedSize}`;
    sizeGrid.innerHTML = sizes
      .map(
        (s) => `
        <button
          type="button"
          class="trad-size-btn ${s === selectedSize ? "active" : ""}"
          data-trad-size="${escapeHtml(s)}"
          aria-pressed="${s === selectedSize}"
        >
          ${escapeHtml(s)}
        </button>
      `
      )
      .join("");
  }

  sizeGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-trad-size]");
    if (!btn || !currentProduct) return;
    selectedSize = btn.dataset.tradSize;
    renderSizeSelector(currentProduct);
    modalWhatsapp.href = whatsappUrl(currentProduct, selectedSize);
  });

  addToCartBtn?.addEventListener("click", () => {
    if (!currentProduct) return;
    addToCart(currentProduct, selectedSize);
  });

  function openProductModal(id) {
    const product = products.find((p) => String(p.id) === String(id));
    if (!product || !modal) return;

    currentProduct = product;
    activeImageIdx = 0; // Always open on the unaltered ORIGINAL PHOTO first
    selectedSize = product.sizes?.[0] || "";

    const cat = categories.find((c) => c.id === product.category);
    const priceInfo = formatPrice(product);
    const inStock = product.stock_status === "In Stock";

    renderGallery();
    renderSizeSelector(product);

    const catText = cat ? cat.label : product.category;
    modalEyebrow.textContent = `${product.code ? `${product.code} · ` : ""}${catText}${
      product.subcategory ? ` · ${product.subcategory}` : ""
    }`;
    if (modalStock) {
      modalStock.textContent = product.stock_status || (inStock ? "In Stock" : "On Request");
      modalStock.className = `trad-stock-pill ${inStock ? "" : "request"}`;
    }
    modalTitle.textContent = product.name;
    modalPrice.textContent = priceInfo.text;
    modalPrice.className = `trad-modal-price-big ${priceInfo.tbd ? "tbd" : ""}`;
    modalDesc.textContent = product.description || "";

    const metaRows = [];
    if (product.fabric) metaRows.push(`<li><strong>Fabric</strong>${escapeHtml(product.fabric)}</li>`);
    if (product.includes) metaRows.push(`<li><strong>Includes</strong>${escapeHtml(product.includes)}</li>`);
    if (product.occasion) metaRows.push(`<li><strong>Occasion</strong>${escapeHtml(product.occasion)}</li>`);
    modalMeta.innerHTML = metaRows.join("");
    modalMeta.style.display = metaRows.length ? "grid" : "none";

    if (addToCartBtn) {
      addToCartBtn.style.display = priceInfo.tbd ? "none" : "inline-flex";
    }
    modalWhatsapp.href = whatsappUrl(product, selectedSize);
    if (modalNote) {
      const imgs = productImages(product);
      const hasLabeledAi = imgs.some((i) => i.is_ai && i.show_tag !== false && i.label);
      const hasMultipleViews = imgs.length > 1;
      if (hasLabeledAi) {
        modalNote.textContent =
          "Note: The original uploaded photograph is shown first unaltered. Click or tap the image to zoom in on embroidery details. The second view is clearly labelled AI MODEL PREVIEW.";
      } else if (hasMultipleViews) {
        modalNote.textContent =
          "Click or tap the image to zoom in on fabric, pleats, and embroidery details.";
      } else {
        modalNote.textContent =
          "Enquire on WhatsApp for original photographs, colour availability, and sizing guidance.";
      }
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    if (!modal) return;
    isZoomed = false;
    galleryStage?.classList.remove("zoomed");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* Event Delegation */
  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-trad-tab]");
    if (!btn) return;
    activeCategory = btn.dataset.tradTab;
    activeSubcategory = "all";
    renderTabs();
    renderSubfilters();
    renderCatalog();
  });

  subfiltersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-trad-sub]");
    if (!btn) return;
    activeSubcategory = btn.dataset.tradSub;
    renderSubfilters();
    renderCatalog();
  });

  containerEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-trad-details]");
    if (!btn) return;
    openProductModal(btn.dataset.tradDetails);
  });

  modalClose?.addEventListener("click", closeProductModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeProductModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (cartDrawer?.classList.contains("open")) closeCartDrawer();
      else if (modal?.classList.contains("open")) closeProductModal();
    }
  });

  /* Initialize */
  async function init() {
    try {
      products =
        typeof window.loadTraditionalProducts === "function"
          ? await window.loadTraditionalProducts()
          : window.RUCHIRA_TRADITIONAL_PRODUCTS || [];
    } catch (err) {
      console.warn("Could not load products from Supabase; using local catalog.", err);
      products = window.RUCHIRA_TRADITIONAL_PRODUCTS || [];
    }
    renderTabs();
    renderSubfilters();
    renderCatalog();
    updateCartUI();
  }

  init();
})();
