/**
 * STOREFRONT, TRACKER & PARTNER ADMIN ENGINE
 * Zero external dependencies | Pure Vanilla JS
 */

(function () {
  "use strict";

  const CFG = window.ACTUS_CONFIG;

  const STATE = {
    brand: { ...CFG.BRAND },
    catalog: [...CFG.DEFAULT_CATALOG],
    batches: { ...CFG.DEFAULT_BATCHES },
    bag: loadBag(),
    operator: {
      key: sessionStorage.getItem("brand_op_key") || "",
      partnerName: sessionStorage.getItem("brand_op_name") || "",
      role: sessionStorage.getItem("brand_op_role") || "",
      orders: []
    }
  };

  function formatINR(val) {
    return CFG.OPERATIONS.CURRENCY + Number(val || 0).toLocaleString("en-IN");
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isBackendLive() {
    const url = CFG.OPERATIONS.APPS_SCRIPT_URL;
    return url && !url.includes("YOUR_DEPLOYMENT_ID");
  }

  /* Apply Brand Name & Notice Text dynamically across every page */
  function applyBrandIdentity() {
    document.querySelectorAll("[data-brand-name]").forEach((el) => {
      el.textContent = STATE.brand.NAME;
    });
    document.querySelectorAll("[data-notice-text]").forEach((el) => {
      el.textContent = STATE.brand.NOTICE_TEXT;
    });
    if (document.title.includes("Storefront")) {
      document.title = `${STATE.brand.NAME} | Official Storefront`;
    } else if (document.title.includes("Track")) {
      document.title = `${STATE.brand.NAME} | Track Order`;
    } else if (document.title.includes("Admin")) {
      document.title = `${STATE.brand.NAME} | Admin Portal`;
    }
  }

  function setupImageFallbacks() {
    document.querySelectorAll("img").forEach((img) => {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = "true";
      img.addEventListener("error", function () {
        if (img.classList.contains("brand-mark__logo") || img.classList.contains("notice-sticker-thumb")) {
          img.style.display = "none";
          return;
        }
        const label = img.dataset.fallbackLabel || `${STATE.brand.NAME} // DARK VESSEL`;
        const box = document.createElement("div");
        box.className = "asset-fallback-box";
        box.innerHTML = `<span>${esc(label)}</span>`;
        if (img.parentNode) img.parentNode.replaceChild(box, img);
      });
    });
  }

  /* Sync live Brand + Product Catalog from Google Sheets */
  async function syncLiveCatalog() {
    if (!isBackendLive()) return;
    try {
      const res = await fetch(`${CFG.OPERATIONS.APPS_SCRIPT_URL}?action=catalog`);
      const data = await res.json();
      if (data && data.ok) {
        if (data.brand && data.brand.NAME) {
          STATE.brand = { ...STATE.brand, ...data.brand };
          applyBrandIdentity();
        }
        if (Array.isArray(data.catalog) && data.catalog.length > 0) {
          STATE.catalog = data.catalog.filter((item) => item.active !== false);
          renderVesselGrid();
        }
        if (data.batches) {
          STATE.batches = { ...STATE.batches, ...data.batches };
        }
      }
    } catch (e) {
      // Fallback to config.js seamlessly
    }
  }

  /* ========================================================================
     WARM BRONZE HEAT SIMULATOR (24°C -> 37°C)
     ======================================================================== */
  function initHeatSimulator() {
    const canvas = document.getElementById("radiatorCanvas");
    const slider = document.getElementById("thermalSlider");
    if (!canvas || !slider) return;

    const ctx = canvas.getContext("2d");
    const tempDisplay = document.getElementById("simTempDisplay");
    const tempBadge = document.getElementById("simTempBadge");
    const stateChip = document.getElementById("simStateChip");
    const radiusVal = document.getElementById("simRadiusVal");
    const volatilityVal = document.getElementById("simVolatilityVal");
    const bondVal = document.getElementById("simBondVal");

    let currentTemp = 24.0;
    const particles = Array.from({ length: 65 }, (_, i) => ({
      x: (i % 13) / 13,
      y: Math.floor(i / 13) / 5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8
    }));

    function updateReadout(temp) {
      const ratio = (temp - 24) / 13;
      const radius = (0.15 + ratio * 1.7).toFixed(2);
      tempDisplay.textContent = `${temp.toFixed(1)}°C`;

      if (temp < 28) {
        tempBadge.textContent = `TEMP: ${temp.toFixed(1)}°C — AMBIENT CLOSET`;
        stateChip.textContent = "D5 MATRIX: CLOSET DORMANCY";
        radiusVal.textContent = `${radius} METERS (CLOSET CONTAINED)`;
        volatilityVal.textContent = "STABLE D5-SILICONE LATTICE";
        bondVal.textContent = "ANCHORED — ZERO OXIDATION";
      } else if (temp < 33.5) {
        tempBadge.textContent = `TEMP: ${temp.toFixed(1)}°C — WARMING WEAVE`;
        stateChip.textContent = "D5 MATRIX: PRIMING DIFFUSION";
        radiusVal.textContent = `${radius} METERS (PERSONAL AURA)`;
        volatilityVal.textContent = "CONTROLLED MICRO-VAPOR RELEASE";
        bondVal.textContent = "ACTIVE — FIBER EXPANSION";
      } else {
        tempBadge.textContent = `TEMP: ${temp.toFixed(1)}°C — BODY HEAT ACTIVATION`;
        stateChip.textContent = "D5 MATRIX: FULL THERMAL PROJECTION";
        radiusVal.textContent = `${radius} METERS (KINETIC PROJECTION)`;
        volatilityVal.textContent = "PEAK DIFFUSION (72HR RESERVE)";
        bondVal.textContent = "LOCKED TO TEXTILE WEAVE";
      }
    }

    slider.addEventListener("input", (e) => {
      currentTemp = parseFloat(e.target.value);
      updateReadout(currentTemp);
    });

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);
    updateReadout(currentTemp);

    let tick = 0;
    function draw() {
      tick += 0.025;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      const ratio = (currentTemp - 24) / 13;

      ctx.clearRect(0, 0, w, h);

      // Subtle architectural weave grid
      ctx.strokeStyle = `rgba(20, 20, 22, ${0.06 + ratio * 0.06})`;
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Bronze thermal diffusion particles
      particles.forEach((p) => {
        const bx = (p.x + 0.04) * w;
        const by = (p.y + 0.1) * h;
        const amp = 3 + ratio * 24;
        const px = bx + Math.cos(tick * p.speed + p.phase) * amp;
        const py = by + Math.sin(tick * p.speed * 1.2 + p.phase) * amp - ratio * 10;

        if (ratio > 0.15) {
          ctx.beginPath();
          ctx.arc(px, py, 5 + ratio * 14, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(154, 123, 79, ${ratio * 0.22})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(px, py, 2 + ratio * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = ratio > 0.5 ? "#9A7B4F" : "#141416";
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    draw();
  }

  /* ========================================================================
     VESSEL COLLECTION & PRODUCT DETAIL DRAWER
     ======================================================================== */
  function renderVesselGrid() {
    const grid = document.getElementById("vesselGrid");
    if (!grid) return;

    grid.innerHTML = STATE.catalog
      .map(
        (sku) => `
      <article class="vessel-card">
        <div class="vessel-card__media" data-open-pdp="${esc(sku.id)}">
          <img src="${esc(sku.image)}" alt="${esc(sku.name)}" data-fallback-label="${esc(sku.skuCode)} // ${esc(sku.name.toUpperCase())}" />
          ${sku.badge ? `<span class="sku-badge">${esc(sku.badge)}</span>` : ""}
        </div>

        <div class="vessel-card__body">
          <div>
            <div class="vessel-card__top">
              <h3 class="vessel-card__title" data-open-pdp="${esc(sku.id)}">${esc(sku.name)}</h3>
              <span class="vessel-card__price">${formatINR(sku.price)}</span>
            </div>
            <p class="vessel-card__vol">${esc(sku.volume)} • ${esc(sku.refreshes || "")}</p>
          </div>

          <div class="vessel-card__profile">
            <span class="mono-label">AROMATIC FIBER PROFILE</span>
            ${esc(sku.profile)}
          </div>

          <div class="vessel-card__warn">▲ ${esc(STATE.brand.NOTICE_TEXT)}</div>

          <div class="vessel-card__actions">
            <button type="button" class="btn btn--ghost" data-open-pdp="${esc(sku.id)}">DETAILS</button>
            <button type="button" class="btn btn--primary" data-add-sku="${esc(sku.id)}">ADD TO BAG</button>
          </div>
        </div>
      </article>
    `
      )
      .join("");

    setupImageFallbacks();
  }

  function openProductDrawer(skuId) {
    const sku = STATE.catalog.find((s) => s.id === skuId);
    if (!sku) return;

    document.getElementById("pdpSkuCode").textContent = `${sku.skuCode} // HSN 3307`;
    document.getElementById("pdpTitle").textContent = sku.name;
    document.getElementById("pdpPrice").textContent = formatINR(sku.price);
    document.getElementById("pdpVolume").textContent = sku.volume;
    document.getElementById("pdpSummary").textContent = sku.summary || "";
    document.getElementById("pdpProfile").textContent = sku.profile;

    document.getElementById("pdpVisualWrap").innerHTML = `
      <img src="${esc(sku.image)}" alt="${esc(sku.name)}" data-fallback-label="${esc(sku.skuCode)} // ${esc(sku.name.toUpperCase())}" />
      ${sku.badge ? `<span class="sku-badge">${esc(sku.badge)}</span>` : ""}
    `;
    setupImageFallbacks();

    document.getElementById("pdpCompatibility").innerHTML = (sku.compatibility || [])
      .map((c) => `<span class="compat-tag">${esc(c)}</span>`)
      .join("");

    const addBtn = document.getElementById("pdpAddToBagBtn");
    addBtn.textContent = `ADD TO BAG — ${formatINR(sku.price)}`;
    addBtn.onclick = () => {
      addToBag(sku.id);
      closeAllDrawers();
      openBagDrawer();
    };

    showDrawer("pdpDrawer");
  }

  /* ========================================================================
     BAG & CHECKOUT
     ======================================================================== */
  function loadBag() {
    try {
      const arr = JSON.parse(localStorage.getItem("brand_bag") || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    localStorage.setItem("brand_bag", JSON.stringify(STATE.bag));
    const countEl = document.getElementById("headerBagCount");
    if (countEl) {
      countEl.textContent = String(STATE.bag.reduce((s, i) => s + i.qty, 0));
    }
  }

  function addToBag(skuId) {
    const found = STATE.bag.find((i) => i.id === skuId);
    if (found) found.qty += 1;
    else STATE.bag.push({ id: skuId, qty: 1 });
    saveBag();
    renderBag();
  }

  function updateQty(skuId, delta) {
    const idx = STATE.bag.findIndex((i) => i.id === skuId);
    if (idx === -1) return;
    STATE.bag[idx].qty += delta;
    if (STATE.bag[idx].qty <= 0) STATE.bag.splice(idx, 1);
    saveBag();
    renderBag();
  }

  function getBagTotals() {
    let subtotal = 0;
    const items = [];
    STATE.bag.forEach((entry) => {
      const sku = STATE.catalog.find((s) => s.id === entry.id);
      if (sku) {
        subtotal += sku.price * entry.qty;
        items.push({ ...sku, qty: entry.qty });
      }
    });
    const modeEl = document.querySelector('input[name="paymentMode"]:checked');
    const paymentMode = modeEl ? modeEl.value : "UPI_PREPAID";
    const discount =
      subtotal >= CFG.OPERATIONS.MIN_ORDER_VALUE && paymentMode === "UPI_PREPAID"
        ? CFG.OPERATIONS.UPI_PREPAID_DISCOUNT
        : 0;
    return {
      items,
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount),
      paymentMode,
      meetsMov: subtotal >= CFG.OPERATIONS.MIN_ORDER_VALUE
    };
  }

  function renderBag() {
    const container = document.getElementById("bagItemsContainer");
    const checkoutSection = document.getElementById("checkoutSection");
    const movAlert = document.getElementById("movAlert");
    if (!container) return;

    const summary = getBagTotals();

    if (summary.items.length === 0) {
      container.innerHTML = `<p style="padding:28px 0; text-align:center; color:var(--text-muted); font-family:var(--font-mono); font-size:0.8rem;">YOUR BAG IS EMPTY.</p>`;
      if (checkoutSection) checkoutSection.hidden = true;
      if (movAlert) movAlert.hidden = true;
      return;
    }

    container.innerHTML = summary.items
      .map(
        (item) => `
      <div class="bag-item">
        <div>
          <strong>${esc(item.name)}</strong>
          <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-muted);">${esc(item.volume)} • ${formatINR(item.price)}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-qty-delta="-1" data-sku-id="${esc(item.id)}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-delta="1" data-sku-id="${esc(item.id)}">+</button>
        </div>
      </div>
    `
      )
      .join("");

    if (!summary.meetsMov) {
      movAlert.hidden = false;
      checkoutSection.hidden = true;
      return;
    }

    movAlert.hidden = true;
    checkoutSection.hidden = false;

    document.getElementById("bagSubtotal").textContent = formatINR(summary.subtotal);
    document.getElementById("bagDiscount").textContent = `-${formatINR(summary.discount)}`;
    document.getElementById("bagTotal").textContent = formatINR(summary.total);
    document.getElementById("discountRow").style.display = summary.paymentMode === "UPI_PREPAID" ? "flex" : "none";

    document.getElementById("displayUpiId").textContent = CFG.OPERATIONS.UPI_ID;
    document.getElementById("upiNetAmount").textContent = formatINR(summary.total);
    document.getElementById("upiDeepLinkBtn").href = `upi://pay?pa=${encodeURIComponent(CFG.OPERATIONS.UPI_ID)}&pn=${encodeURIComponent(
      STATE.brand.NAME
    )}&am=${summary.total}&cu=INR`;
  }

  function showDrawer(id) {
    closeAllDrawers();
    const drawer = document.getElementById(id);
    const backdrop = document.getElementById("drawerBackdrop");
    if (!drawer || !backdrop) return;
    backdrop.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => drawer.classList.add("is-open"));
  }

  function closeAllDrawers() {
    document.querySelectorAll(".drawer").forEach((d) => {
      d.classList.remove("is-open");
      d.setAttribute("aria-hidden", "true");
    });
    const backdrop = document.getElementById("drawerBackdrop");
    if (backdrop) backdrop.hidden = true;
  }

  function openBagDrawer() {
    const confirmedPanel = document.getElementById("orderConfirmedPanel");
    if (confirmedPanel && STATE.bag.length > 0) confirmedPanel.hidden = true;
    renderBag();
    showDrawer("bagDrawer");
  }

  function initCheckout() {
    const form = document.getElementById("checkoutForm");
    if (!form) return;

    document.querySelectorAll('input[name="paymentMode"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const isUpi = radio.value === "UPI_PREPAID";
        document.getElementById("payOptionUpi").classList.toggle("is-selected", isUpi);
        document.getElementById("payOptionCod").classList.toggle("is-selected", !isUpi);
        document.getElementById("upiPaymentPanel").hidden = !isUpi;
        document.getElementById("codNoticePanel").hidden = isUpi;
        renderBag();
      });
    });

    const copyBtn = document.getElementById("copyUpiBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(CFG.OPERATIONS.UPI_ID);
          copyBtn.textContent = "COPIED";
        } catch {}
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("checkoutError");
      const btn = document.getElementById("submitOrderBtn");
      errBox.hidden = true;

      const summary = getBagTotals();
      const name = document.getElementById("custName").value.trim();
      const phone = document.getElementById("custPhone").value.trim().replace(/\D/g, "");
      const pincode = document.getElementById("custPincode").value.trim().replace(/\D/g, "");
      const address = document.getElementById("custAddress").value.trim();
      const utr = document.getElementById("upiUtrInput").value.trim();

      if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || !/^\d{6}$/.test(pincode) || address.length < 6) {
        errBox.textContent = "Please fill in valid Name, 10-digit WhatsApp Number, 6-digit Pincode, and Address.";
        errBox.hidden = false;
        return;
      }
      if (summary.paymentMode === "UPI_PREPAID" && utr.length < 8) {
        errBox.textContent = "Please enter your 12-digit UPI UTR / Transaction Reference ID.";
        errBox.hidden = false;
        return;
      }

      const orderId = "ORD-" + Math.floor(1000 + Math.random() * 9000);
      const itemsText = summary.items.map((i) => `${i.name} x${i.qty}`).join(", ");
      const orderPayload = {
        action: "createOrder",
        orderId,
        customerName: name,
        phone,
        pincode,
        address,
        items: itemsText,
        subtotal: summary.subtotal,
        discount: summary.discount,
        totalAmount: summary.total,
        paymentMode: summary.paymentMode,
        utrNumber: summary.paymentMode === "UPI_PREPAID" ? utr : "COD_PENDING",
        stage: CFG.ORDER_STAGES[0],
        batchNumber: "BATCH 01",
        verificationStatus: "UNVERIFIED",
        courierName: "",
        awbUrl: "",
        updatedAt: new Date().toISOString()
      };

      btn.disabled = true;
      btn.textContent = "SUBMITTING ORDER...";

      try {
        const local = JSON.parse(localStorage.getItem("brand_local_orders") || "{}");
        local[orderId] = orderPayload;
        localStorage.setItem("brand_local_orders", JSON.stringify(local));
      } catch {}

      if (isBackendLive()) {
        try {
          await fetch(CFG.OPERATIONS.APPS_SCRIPT_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(orderPayload)
          });
        } catch {}
      }

      STATE.bag = [];
      saveBag();
      document.getElementById("bagItemsContainer").innerHTML = "";
      document.getElementById("checkoutSection").hidden = true;
      document.getElementById("orderConfirmedPanel").hidden = false;
      document.getElementById("confirmedOrderId").textContent = orderId;
      document.getElementById("confirmedTrackLink").href = `track.html?orderId=${encodeURIComponent(orderId)}`;

      const waMsg = `Hello ${STATE.brand.NAME},\nOrder ID: *${orderId}*\nItems: ${itemsText}\nTotal: ${formatINR(
        summary.total
      )}\nPayment: ${summary.paymentMode} (${orderPayload.utrNumber})\nAddress: ${address} (${pincode})`;
      document.getElementById("confirmWhatsappBtn").href = `https://wa.me/${CFG.OPERATIONS.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        waMsg
      )}`;

      btn.disabled = false;
      btn.textContent = "PLACE ORDER NOW";
    });
  }

  function initBatchVerifier() {
    const form = document.getElementById("batchVerifyForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = document.getElementById("batchCodeInput").value.trim().toUpperCase();
      const card = document.getElementById("batchResultCard");
      const batch = STATE.batches[code];
      card.hidden = false;

      if (!batch) {
        card.innerHTML = `<span style="color:var(--accent-hazard);">Batch "${esc(code)}" not found. Try "BATCH 01".</span>`;
        return;
      }

      card.innerHTML = `
        <strong>CERTIFICATE: ${esc(batch.batchCode)} — ${esc(batch.status)}</strong><br/>
        <span>MATRIX: ${esc(batch.formulation)}</span><br/>
        <span>BATCH SIZE: ${esc(batch.batchSize)} | QC: ${esc(batch.flashDryTest)}</span>
      `;
    });

    const waLink = document.getElementById("footerWhatsappLink");
    if (waLink) {
      waLink.href = `https://wa.me/${CFG.OPERATIONS.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hello ${STATE.brand.NAME} — I have a question about your Garment Care Utility vessels.`
      )}`;
    }
  }

  /* ========================================================================
     INTERFACE 2: ORDER TRACKER (track.html)
     ======================================================================== */
  function initTrackingPage() {
    const form = document.getElementById("trackOrderForm");
    if (!form) return;

    const input = document.getElementById("trackOrderInput");
    const prefill = new URLSearchParams(window.location.search).get("orderId");
    if (prefill) {
      input.value = prefill.toUpperCase();
      lookupOrder(prefill.toUpperCase());
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = input.value.trim().toUpperCase();
      if (id) lookupOrder(id);
    });
  }

  async function lookupOrder(orderId) {
    const errBox = document.getElementById("trackError");
    const section = document.getElementById("trackResultSection");
    errBox.hidden = true;

    let order = null;
    if (isBackendLive()) {
      try {
        const res = await fetch(`${CFG.OPERATIONS.APPS_SCRIPT_URL}?action=track&orderId=${encodeURIComponent(orderId)}`);
        const data = await res.json();
        if (data && data.ok && data.order) order = data.order;
      } catch {}
    }

    if (!order) {
      try {
        const local = JSON.parse(localStorage.getItem("brand_local_orders") || "{}");
        if (local[orderId]) order = local[orderId];
      } catch {}
    }

    if (!order) {
      section.hidden = true;
      errBox.textContent = `No order found for "${orderId}".`;
      errBox.hidden = false;
      return;
    }

    section.hidden = false;
    document.getElementById("trkOrderId").textContent = order.orderId;
    document.getElementById("trkBatch").textContent = order.batchNumber || "BATCH 01";
    document.getElementById("trkPaymentStatus").textContent = `${order.paymentMode} // ${order.verificationStatus}`;
    document.getElementById("trkUpdated").textContent = order.updatedAt
      ? new Date(order.updatedAt).toLocaleString("en-IN")
      : "JUST NOW";

    const courierBox = document.getElementById("trkCourierBox");
    if (order.courierName || order.awbUrl) {
      courierBox.hidden = false;
      document.getElementById("trkCourierName").textContent = order.courierName || "ASSIGNED COURIER";
      const link = document.getElementById("trkAwbLink");
      link.href = order.awbUrl || "#";
      link.style.display = order.awbUrl ? "inline-flex" : "none";
    } else {
      courierBox.hidden = true;
    }

    const idx = Math.max(0, CFG.ORDER_STAGES.indexOf(order.stage));
    document.querySelectorAll("#stageTimeline .stage-item").forEach((el, i) => {
      el.classList.toggle("is-completed", i < idx);
      el.classList.toggle("is-current", i === idx);
    });
  }

  /* ========================================================================
     INTERFACE 3: PARTNER ADMIN PORTAL (admin.html)
     ======================================================================== */
  function initAdminPage() {
    const form = document.getElementById("operatorLoginForm");
    if (!form) return;

    if (STATE.operator.key) {
      authenticateOperator(STATE.operator.key);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const key = document.getElementById("operatorKeyInput").value.trim();
      if (key) authenticateOperator(key);
    });

    document.getElementById("operatorLogoutBtn").addEventListener("click", () => {
      sessionStorage.removeItem("brand_op_key");
      window.location.reload();
    });

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const tab = btn.dataset.adminTab;
        document.getElementById("adminTabOrders").hidden = tab !== "orders";
        document.getElementById("adminTabCatalog").hidden = tab !== "catalog";
      });
    });

    document.getElementById("refreshOrdersBtn").addEventListener("click", () => {
      authenticateOperator(STATE.operator.key);
    });

    document.getElementById("addNewSkuBtn").addEventListener("click", () => {
      STATE.catalog.push({
        id: "SKU-" + Date.now().toString().slice(-4),
        skuCode: "V-0" + (STATE.catalog.length + 1),
        name: "New Product Vessel",
        volume: "100ml Vessel",
        price: 1299,
        badge: "NEW",
        active: true,
        image: "./assets/sku-kit-1399.webp",
        refreshes: "200+ applications",
        profile: "Smoked Vetiver & Mineral Amber",
        compatibility: ["Raw Silk", "Bespoke Wool"],
        summary: "D5-Silicone Garment Care Utility vessel."
      });
      renderAdminCatalog();
    });

    document.getElementById("saveCatalogBtn").addEventListener("click", saveAdminCatalog);
  }

  async function postAdmin(payload) {
    const res = await fetch(CFG.OPERATIONS.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, operatorKey: STATE.operator.key })
    });
    return res.json();
  }

  async function authenticateOperator(key) {
    const errBox = document.getElementById("operatorAuthError");
    errBox.hidden = true;
    STATE.operator.key = key;

    let result = null;
    if (isBackendLive()) {
      try {
        result = await postAdmin({ action: "operatorDashboard" });
      } catch {
        result = { ok: false, error: "Could not reach Google Apps Script." };
      }
    } else {
      const localOrders = Object.values(JSON.parse(localStorage.getItem("brand_local_orders") || "{}"));
      result = {
        ok: true,
        partnerName: "MASTER PARTNER",
        role: "MASTER",
        orders: localOrders,
        catalog: STATE.catalog,
        brand: STATE.brand
      };
    }

    if (!result || !result.ok) {
      errBox.textContent = (result && result.error) || "Invalid Partner Key.";
      errBox.hidden = false;
      return;
    }

    STATE.operator.partnerName = result.partnerName || "PARTNER";
    STATE.operator.role = result.role || "MASTER";
    STATE.operator.orders = result.orders || [];
    if (Array.isArray(result.catalog) && result.catalog.length > 0) STATE.catalog = result.catalog;
    if (result.brand && result.brand.NAME) {
      STATE.brand = { ...STATE.brand, ...result.brand };
      applyBrandIdentity();
    }

    sessionStorage.setItem("brand_op_key", key);
    document.getElementById("operatorGate").hidden = true;
    document.getElementById("operatorWorkspace").hidden = false;
    document.getElementById("operatorLogoutBtn").hidden = false;
    document.getElementById("operatorIdentityBadge").textContent = `VERIFIED // ${STATE.operator.partnerName} (${STATE.operator.role})`;

    renderAdminOrders();
    renderAdminCatalog();
  }

  function showToast(msg) {
    const el = document.getElementById("adminToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    setTimeout(() => (el.hidden = true), 4000);
  }

  function renderAdminOrders() {
    const list = document.getElementById("adminOrdersList");
    document.getElementById("adminOrderCount").textContent = String(STATE.operator.orders.length);

    if (STATE.operator.orders.length === 0) {
      list.innerHTML = `<div class="order-admin-card"><p style="color:var(--text-muted);">No orders recorded yet.</p></div>`;
      return;
    }

    list.innerHTML = STATE.operator.orders
      .map((o) => {
        const stages = CFG.ORDER_STAGES.map(
          (st) => `<option value="${esc(st)}" ${o.stage === st ? "selected" : ""}>${esc(st)}</option>`
        ).join("");
        const waMsg = `Hello ${o.customerName}, update for Order *${o.orderId}* from ${STATE.brand.NAME}:\nStatus: *${o.stage}*\n${
          o.awbUrl ? `Track Courier: ${o.awbUrl}` : ""
        }`;

        return `
        <article class="order-admin-card" data-order-card="${esc(o.orderId)}">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:12px; border-bottom:1px solid var(--border-hairline);">
            <strong>${esc(o.orderId)} — ${esc(o.paymentMode)} (${esc(o.verificationStatus)})</strong>
            <strong style="font-family:var(--font-mono);">${formatINR(o.totalAmount)}</strong>
          </div>

          <div class="order-admin-card__grid">
            <div style="font-size:0.86rem; display:flex; flex-direction:column; gap:6px;">
              <div><strong>CUSTOMER:</strong> ${esc(o.customerName)} (+91 ${esc(o.phone)})</div>
              <div><strong>ADDRESS:</strong> ${esc(o.address)} (${esc(o.pincode)})</div>
              <div><strong>ITEMS:</strong> ${esc(o.items)}</div>
              <div><strong>UTR / REF:</strong> <code>${esc(o.utrNumber || "—")}</code></div>
              <a href="https://wa.me/91${esc(o.phone)}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener" class="btn btn--ghost" style="margin-top:8px;">
                WHATSAPP CUSTOMER ↗
              </a>
            </div>

            <div style="display:flex; flex-direction:column; gap:10px;">
              <div class="form-row--split">
                <div>
                  <label class="field-label">PAYMENT STATUS</label>
                  <select class="text-input" data-field="verificationStatus">
                    <option value="UNVERIFIED" ${o.verificationStatus !== "VERIFIED" ? "selected" : ""}>UNVERIFIED</option>
                    <option value="VERIFIED" ${o.verificationStatus === "VERIFIED" ? "selected" : ""}>VERIFIED ✓</option>
                  </select>
                </div>
                <div>
                  <label class="field-label">DELIVERY STAGE</label>
                  <select class="text-input" data-field="stage">${stages}</select>
                </div>
              </div>

              <div class="form-row--split">
                <div>
                  <label class="field-label">COURIER NAME</label>
                  <input type="text" class="text-input" data-field="courierName" value="${esc(o.courierName || "")}" placeholder="BlueDart / Delhivery" />
                </div>
                <div>
                  <label class="field-label">AWB TRACKING URL</label>
                  <input type="url" class="text-input" data-field="awbUrl" value="${esc(o.awbUrl || "")}" placeholder="https://..." />
                </div>
              </div>

              <button type="button" class="btn btn--primary btn--full" data-save-order="${esc(o.orderId)}">
                SAVE &amp; UPDATE TRACKER
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    list.querySelectorAll("[data-save-order]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const orderId = btn.dataset.saveOrder;
        const card = list.querySelector(`[data-order-card="${orderId}"]`);
        const updates = {
          orderId,
          verificationStatus: card.querySelector('[data-field="verificationStatus"]').value,
          stage: card.querySelector('[data-field="stage"]').value,
          batchNumber: "BATCH 01",
          courierName: card.querySelector('[data-field="courierName"]').value.trim(),
          awbUrl: card.querySelector('[data-field="awbUrl"]').value.trim()
        };

        if (isBackendLive()) {
          await postAdmin({ action: "updateOrder", updates });
        }
        showToast(`Order ${orderId} updated to "${updates.stage}".`);
      });
    });
  }

  function renderAdminCatalog() {
    document.getElementById("adminBrandNameInput").value = STATE.brand.NAME;
    document.getElementById("adminNoticeTextInput").value = STATE.brand.NOTICE_TEXT;

    const editor = document.getElementById("adminCatalogEditor");
    editor.innerHTML = STATE.catalog
      .map(
        (sku, idx) => `
      <div class="catalog-edit-card" data-sku-idx="${idx}">
        <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
          <span class="mono-kicker" style="margin:0;">${esc(sku.id)}</span>
          <label style="font-family:var(--font-mono); font-size:0.74rem;">
            <input type="checkbox" data-cat="active" ${sku.active !== false ? "checked" : ""} /> VISIBLE
          </label>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">PRODUCT NAME</label>
            <input type="text" class="text-input" data-cat="name" value="${esc(sku.name)}" />
          </div>
          <div>
            <label class="field-label">PRICE (₹)</label>
            <input type="number" class="text-input" data-cat="price" value="${Number(sku.price)}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VOLUME / SIZE</label>
            <input type="text" class="text-input" data-cat="volume" value="${esc(sku.volume)}" />
          </div>
          <div>
            <label class="field-label">BADGE TAG</label>
            <input type="text" class="text-input" data-cat="badge" value="${esc(sku.badge || "")}" />
          </div>
        </div>

        <div class="form-row">
          <label class="field-label">IMAGE PATH (./assets/...)</label>
          <input type="text" class="text-input" data-cat="image" value="${esc(sku.image)}" />
        </div>
      </div>
    `
      )
      .join("");
  }

  async function saveAdminCatalog() {
    const newBrandName = document.getElementById("adminBrandNameInput").value.trim() || STATE.brand.NAME;
    const newNoticeText = document.getElementById("adminNoticeTextInput").value.trim() || STATE.brand.NOTICE_TEXT;
    STATE.brand.NAME = newBrandName;
    STATE.brand.NOTICE_TEXT = newNoticeText;
    applyBrandIdentity();

    const updated = [];
    document.querySelectorAll("#adminCatalogEditor .catalog-edit-card").forEach((card, idx) => {
      const base = STATE.catalog[idx];
      updated.push({
        ...base,
        active: card.querySelector('[data-cat="active"]').checked,
        name: card.querySelector('[data-cat="name"]').value.trim(),
        price: Number(card.querySelector('[data-cat="price"]').value) || base.price,
        volume: card.querySelector('[data-cat="volume"]').value.trim(),
        badge: card.querySelector('[data-cat="badge"]').value.trim(),
        image: card.querySelector('[data-cat="image"]').value.trim()
      });
    });
    STATE.catalog = updated;

    if (isBackendLive()) {
      const res = await postAdmin({
        action: "saveCatalog",
        catalog: updated,
        brand: { NAME: newBrandName, NOTICE_TEXT: newNoticeText }
      });
      if (!res.ok) {
        showToast(res.error || "MASTER key required.");
        return;
      }
    }
    showToast("Brand name, notice & product prices published live!");
  }

  /* ========================================================================
     GLOBAL EVENTS & INITIALIZATION
     ======================================================================== */
  document.addEventListener("click", (e) => {
    const pdp = e.target.closest("[data-open-pdp]");
    if (pdp) return openProductDrawer(pdp.dataset.openPdp);

    const add = e.target.closest("[data-add-sku]");
    if (add) {
      addToBag(add.dataset.addSku);
      return openBagDrawer();
    }

    const qty = e.target.closest("[data-qty-delta]");
    if (qty) return updateQty(qty.dataset.skuId, parseInt(qty.dataset.qtyDelta, 10));

    if (e.target.closest("[data-close-drawer]") || e.target.id === "drawerBackdrop") {
      closeAllDrawers();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyBrandIdentity();
    setupImageFallbacks();

    const openBagBtn = document.getElementById("openBagBtn");
    if (openBagBtn) openBagBtn.addEventListener("click", openBagDrawer);
    saveBag();

    const page = document.body.dataset.page;
    if (page === "storefront") {
      renderVesselGrid();
      initHeatSimulator();
      initCheckout();
      initBatchVerifier();
      syncLiveCatalog();
    } else if (page === "track") {
      initTrackingPage();
    } else if (page === "admin") {
      initAdminPage();
    }
  });
})();
