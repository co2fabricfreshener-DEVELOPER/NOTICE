/**
 * NOTICE — LUXURY STOREFRONT, TRACKER & FULL-CONTROL ADMIN ENGINE
 * Zero external dependencies | Pure Vanilla JS
 */

(function () {
  "use strict";

  const CFG = window.NOTICE_CONFIG;

  const STATE = {
    brand: { ...CFG.BRAND },
    ops: { ...CFG.OPERATIONS },
    flavours: [...CFG.DEFAULT_FLAVOURS],
    catalog: [...CFG.DEFAULT_CATALOG],
    batches: { ...CFG.DEFAULT_BATCHES },
    activeFlavourIdx: 0,
    repoImages: [],
    bag: loadBag(),
    operator: {
      key: sessionStorage.getItem("notice_op_key") || "",
      partnerName: sessionStorage.getItem("notice_op_name") || "",
      role: sessionStorage.getItem("notice_op_role") || "",
      orders: []
    }
  };

  function formatINR(val) {
    return STATE.ops.CURRENCY + Number(val || 0).toLocaleString("en-IN");
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isBackendLive() {
    const url = STATE.ops.APPS_SCRIPT_URL;
    return url && !url.includes("YOUR_DEPLOYMENT_ID");
  }

  /* Studio-Rendered Luxury Flacon SVG (Fallback if photo not yet assigned) */
  function createLuxuryFlaconHTML(label, accentHex) {
    const jewel = accentHex || "#152645";
    return `
      <div class="studio-vessel-pedestal">
        <svg viewBox="0 0 120 190" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="46" y="10" width="28" height="24" rx="2" fill="#232329"/>
          <rect x="43" y="34" width="34" height="8" fill="#C8A96A"/>
          <rect x="24" y="42" width="72" height="132" rx="5" fill="#121216" stroke="#2D2D35" stroke-width="1.5"/>
          <rect x="33" y="68" width="54" height="76" fill="${esc(jewel)}" stroke="#C8A96A" stroke-width="1.4"/>
          <line x1="41" y1="84" x2="79" y2="84" stroke="#F4EFE6" stroke-width="1.6"/>
          <line x1="45" y1="96" x2="75" y2="96" stroke="#C8A96A" stroke-width="1.2"/>
          <line x1="41" y1="128" x2="79" y2="128" stroke="#D9383A" stroke-width="1.6"/>
        </svg>
        <span>${esc(label)}</span>
      </div>
    `;
  }

  /* Smart Multi-Extension Image Loader */
  function loadSmartImage(imgEl, primaryUrl, onAllFailed) {
    if (!imgEl) return;
    const candidates = [];
    if (primaryUrl) {
      candidates.push(primaryUrl);
      const clean = primaryUrl.replace(/^\.?\//, "");
      const baseName = clean.replace(/^assets\//, "").replace(/\.[^.]+$/, "");
      ["webp", "png", "jpg", "jpeg"].forEach((ext) => {
        candidates.push(`./assets/${baseName}.${ext}`);
        candidates.push(`./${baseName}.${ext}`);
      });
    }

    const unique = [...new Set(candidates)];
    let idx = 0;

    function tryNext() {
      if (idx >= unique.length) {
        if (typeof onAllFailed === "function") onAllFailed();
        return;
      }
      const src = unique[idx++];
      imgEl.onload = function () {
        imgEl.style.display = "block";
      };
      imgEl.onerror = tryNext;
      imgEl.src = src;
    }

    tryNext();
  }

  /* Auto-Discover Uploaded Images in GitHub Repo */
  async function discoverGitHubRepoImages() {
    const host = window.location.hostname;
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    let owner = "";
    let repo = "";

    if (host.endsWith(".github.io")) {
      owner = host.replace(".github.io", "");
      repo = pathParts[0] || `${owner}.github.io`;
    }

    if (!owner || !repo) return [];

    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`);
      if (!res.ok) return [];
      const data = await res.json();
      const imageFiles = (data.tree || [])
        .filter((node) => node.type === "blob" && /\.(png|jpe?g|webp|gif|svg)$/i.test(node.path))
        .map((node) => "./" + node.path);

      STATE.repoImages = imageFiles;

      const findMatch = (keywords) =>
        imageFiles.find((p) => keywords.some((kw) => p.toLowerCase().includes(kw)));

      const stickerMatch = findMatch(["notice", "sticker", "warning", "label", "protocol"]);
      if (stickerMatch && STATE.brand.NOTICE_STICKER_IMAGE === "./assets/notice-sticker.png") {
        STATE.brand.NOTICE_STICKER_IMAGE = stickerMatch;
      }

      const logoMatch = findMatch(["logo", "brand", "emblem"]);
      if (logoMatch && STATE.brand.LOGO_IMAGE === "./assets/brand-logo.png") {
        STATE.brand.LOGO_IMAGE = logoMatch;
      }

      const heroMatch = findMatch(["hero", "velours", "main"]);
      if (heroMatch && STATE.brand.HERO_IMAGE === "./assets/hero-vessel.webp") {
        STATE.brand.HERO_IMAGE = heroMatch;
      }

      // Auto-assign uploaded bottle photos across 10ml, 30ml, 250ml, 1L if defaults are missing
      const bottleImages = imageFiles.filter(
        (p) => p !== stickerMatch && p !== logoMatch && !p.toLowerCase().includes("qr")
      );
      if (bottleImages.length > 0) {
        STATE.catalog.forEach((sku, i) => {
          if (sku.image.startsWith("./assets/sku-") && bottleImages[i]) {
            sku.image = bottleImages[i];
          }
        });
      }

      return imageFiles;
    } catch {
      return [];
    }
  }

  function applyBrandAndSegments() {
    document.querySelectorAll("[data-brand-name]").forEach((el) => {
      el.textContent = "NOTICE";
    });
    document.querySelectorAll("[data-notice-text]").forEach((el) => {
      el.textContent = STATE.brand.NOTICE_TEXT;
    });

    const heroTitle = document.getElementById("heroTitle");
    if (heroTitle) heroTitle.textContent = STATE.brand.HERO_TITLE;
    const heroSub = document.getElementById("heroSubtitle");
    if (heroSub) heroSub.textContent = STATE.brand.HERO_SUBTITLE;
    const heroKicker = document.getElementById("heroKicker");
    if (heroKicker) heroKicker.textContent = STATE.brand.HERO_KICKER;
    const batchBanner = document.getElementById("heroBatchBanner");
    if (batchBanner) batchBanner.textContent = STATE.brand.BATCH_BANNER;

    // Marquee
    const marquee = document.getElementById("editorialMarquee");
    if (marquee) {
      const items = STATE.brand.MARQUEE_ITEMS || CFG.BRAND.MARQUEE_ITEMS;
      const repeated = [...items, ...items, ...items];
      marquee.innerHTML = repeated.map((t) => `<span>✦ ${esc(t)}</span>`).join("");
    }

    // Protocol Rules
    const protoGrid = document.getElementById("protocolGrid");
    if (protoGrid) {
      const rules = STATE.brand.PROTOCOL_RULES || CFG.BRAND.PROTOCOL_RULES;
      protoGrid.innerHTML = rules
        .map(
          (r) => `
        <article class="protocol-step">
          <span class="protocol-step__num">${esc(r.code)}</span>
          <h3>${esc(r.title)}</h3>
          <p>${esc(r.desc)}</p>
        </article>
      `
        )
        .join("");
    }

    document.querySelectorAll("[data-brand-logo]").forEach((img) => {
      loadSmartImage(img, STATE.brand.LOGO_IMAGE, () => {
        img.style.display = "none";
      });
    });

    document.querySelectorAll("[data-notice-sticker]").forEach((img) => {
      loadSmartImage(img, STATE.brand.NOTICE_STICKER_IMAGE, () => {
        img.style.display = "none";
      });
    });

    const heroImg = document.getElementById("heroVesselImg");
    if (heroImg) {
      loadSmartImage(heroImg, STATE.brand.HERO_IMAGE, () => {
        const stage = document.getElementById("heroVesselStage");
        if (stage) stage.innerHTML = createLuxuryFlaconHTML("NOTICE // CLEAR PERFUME-GRADE SOLVENT", "#152645");
      });
    }

    const qrImg = document.getElementById("upiQrImg");
    if (qrImg) {
      loadSmartImage(qrImg, STATE.ops.UPI_QR_IMAGE, () => {
        qrImg.parentElement.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.65rem;text-align:center;">PAY UPI:<br/>${esc(
          STATE.ops.UPI_ID
        )}</span>`;
      });
    }
  }

  /* Sync Live Storefront State from Google Sheets */
  async function syncLiveStorefront() {
    if (!isBackendLive()) return;
    try {
      const res = await fetch(`${STATE.ops.APPS_SCRIPT_URL}?action=catalog`);
      const data = await res.json();
      if (data && data.ok) {
        if (data.brand) {
          STATE.brand = { ...STATE.brand, ...data.brand };
          if (data.brand.UPI_ID) STATE.ops.UPI_ID = data.brand.UPI_ID;
          if (data.brand.WHATSAPP_NUMBER) STATE.ops.WHATSAPP_NUMBER = data.brand.WHATSAPP_NUMBER;
          if (data.brand.UPI_QR_IMAGE) STATE.ops.UPI_QR_IMAGE = data.brand.UPI_QR_IMAGE;
          if (typeof data.brand.MARQUEE_ITEMS === "string") {
            STATE.brand.MARQUEE_ITEMS = data.brand.MARQUEE_ITEMS.split(",").map((s) => s.trim()).filter(Boolean);
          }
          applyBrandAndSegments();
        }
        if (Array.isArray(data.flavours) && data.flavours.length > 0) {
          STATE.flavours = data.flavours;
          renderFlavourAtelier();
        }
        if (Array.isArray(data.catalog) && data.catalog.length > 0) {
          STATE.catalog = data.catalog.filter((item) => item.active !== false);
          renderVesselGrid();
          updateEconomicsCalculator();
        }
        if (data.batches) {
          STATE.batches = { ...STATE.batches, ...data.batches };
        }
      }
    } catch {}
  }

  /* ========================================================================
     INTERACTIVE GOLD MICRO-MIST & SILK SHADER CANVAS (HERO BACKGROUND)
     ======================================================================== */
  function initHeroMistCanvas() {
    const canvas = document.getElementById("heroMistCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let mouseX = -999;
    let mouseY = -999;
    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });

    const motes = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.0005,
      vy: -0.0002 - Math.random() * 0.0006,
      alpha: 0.15 + Math.random() * 0.55
    }));

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    function render() {
      t += 0.012;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;

      ctx.clearRect(0, 0, w, h);

      // Subtle golden silk wave contours
      ctx.strokeStyle = "rgba(200, 169, 106, 0.07)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 40) {
          const y = h * (0.25 + i * 0.14) + Math.sin(x * 0.003 + t + i) * 28;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Floating gold atomized mist motes
      motes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < 0) m.y = 1;
        if (m.x < 0) m.x = 1;
        if (m.x > 1) m.x = 0;

        let px = m.x * w;
        let py = m.y * h;

        const dx = px - mouseX;
        const dy = py - mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 0) {
          px += (dx / dist) * (140 - dist) * 0.18;
          py += (dy / dist) * (140 - dist) * 0.18;
        }

        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 199, 139, ${m.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(render);
    }

    render();
  }

  /* ========================================================================
     INTERACTIVE 4-FLAVOUR OLFACTORY ATELIER
     ======================================================================== */
  function renderFlavourAtelier() {
    const tabsList = document.getElementById("flavourTabsList");
    if (!tabsList || STATE.flavours.length === 0) return;

    if (STATE.activeFlavourIdx >= STATE.flavours.length) STATE.activeFlavourIdx = 0;

    tabsList.innerHTML = STATE.flavours
      .map(
        (flv, idx) => `
      <button type="button" class="flavour-tab-btn ${idx === STATE.activeFlavourIdx ? "is-active" : ""}" data-flavour-idx="${idx}">
        <div>
          <span class="mono-label" style="margin-bottom:2px; color:var(--gold-foil);">${esc(flv.code)}</span>
          <strong style="font-family:var(--font-serif); font-size:1.45rem;">${esc(flv.name)}</strong>
        </div>
        <span class="flavour-swatch" style="background-color:${esc(flv.jewelHex)};"></span>
      </button>
    `
      )
      .join("");

    tabsList.querySelectorAll("[data-flavour-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        STATE.activeFlavourIdx = parseInt(btn.dataset.flavourIdx, 10);
        renderFlavourAtelier();
      });
    });

    const active = STATE.flavours[STATE.activeFlavourIdx];
    const stage = document.getElementById("flavourPreviewStage");
    stage.style.setProperty("--active-jewel", active.jewelHex || "#152645");

    document.getElementById("flvCodeLabel").textContent = `${active.code} // SIGNATURE EDITION`;
    document.getElementById("flvTitle").textContent = active.name;
    document.getElementById("flvTopNotes").textContent = active.topNotes;
    document.getElementById("flvHeartNotes").textContent = active.heartNotes;
    document.getElementById("flvBaseNotes").textContent = active.baseNotes;
    document.getElementById("flvIdealFor").textContent = active.idealFor;

    const stickerEl = document.getElementById("flvStickerImg");
    if (stickerEl) {
      loadSmartImage(stickerEl, active.stickerImage, () => {
        stickerEl.style.display = "none";
      });
    }
  }

  /* ========================================================================
     SEPARATE VESSEL COLLECTION (10ML | 30ML | 250ML | 1 LITRE)
     ======================================================================== */
  function renderVesselGrid() {
    const grid = document.getElementById("vesselGrid");
    if (!grid) return;

    grid.innerHTML = STATE.catalog
      .map((sku) => {
        const flavourObj = STATE.flavours.find((f) => f.name.toLowerCase() === String(sku.flavour || "").toLowerCase());
        const jewelHex = flavourObj ? flavourObj.jewelHex : "#152645";

        return `
        <article class="vessel-card reveal-up is-visible">
          <div class="vessel-card__media" data-open-pdp="${esc(sku.id)}">
            ${sku.badge ? `<span class="sku-badge">${esc(sku.badge)}</span>` : ""}
            <img data-sku-img="${esc(sku.id)}" alt="${esc(sku.name)}" style="display:none;" />
            <div class="sku-sticker-badge" title="Dedicated Vessel Sticker">
              <img data-sku-sticker="${esc(sku.id)}" alt="${esc(sku.flavour)} Sticker" style="display:none;" />
            </div>
          </div>

          <div class="vessel-card__body">
            <div>
              <div class="vessel-card__top">
                <h3 class="vessel-card__title" data-open-pdp="${esc(sku.id)}">${esc(sku.name)}</h3>
                <span class="vessel-card__price">${formatINR(sku.price)}</span>
              </div>
              <p class="vessel-card__vol">${esc(sku.sizeLabel || "")} • ${esc(sku.volume)} • ${esc(sku.refreshes || "")}</p>
            </div>

            <div class="vessel-card__profile" style="border-left-color:${esc(jewelHex)};">
              <span class="mono-label">SIGNATURE FLAVOUR &amp; SOLVENT</span>
              <strong>${esc(sku.flavour)}</strong> — ${esc(sku.profile)}
            </div>

            <div class="vessel-card__warn">▲ ${esc(STATE.brand.NOTICE_TEXT)}</div>

            <div class="vessel-card__actions">
              <button type="button" class="btn btn--ghost" data-open-pdp="${esc(sku.id)}">DETAILS &amp; FLAVOUR</button>
              <button type="button" class="btn btn--gold" data-add-sku="${esc(sku.id)}">ADD TO BAG</button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    STATE.catalog.forEach((sku) => {
      const flavourObj = STATE.flavours.find((f) => f.name.toLowerCase() === String(sku.flavour || "").toLowerCase());
      const jewelHex = flavourObj ? flavourObj.jewelHex : "#152645";

      const img = grid.querySelector(`[data-sku-img="${sku.id}"]`);
      loadSmartImage(img, sku.image, () => {
        const media = img.parentElement;
        img.remove();
        media.insertAdjacentHTML("afterbegin", createLuxuryFlaconHTML(`${sku.sizeLabel || sku.skuCode} // ${sku.flavour}`, jewelHex));
      });

      const stickerImg = grid.querySelector(`[data-sku-sticker="${sku.id}"]`);
      loadSmartImage(stickerImg, sku.stickerImage || STATE.brand.NOTICE_STICKER_IMAGE, () => {
        if (stickerImg && stickerImg.parentElement) stickerImg.parentElement.style.display = "none";
      });
    });
  }

  function openProductDrawer(skuId) {
    const sku = STATE.catalog.find((s) => s.id === skuId);
    if (!sku) return;

    document.getElementById("pdpSkuCode").textContent = `${sku.sizeLabel || sku.skuCode} // HSN 3307`;
    document.getElementById("pdpTitle").textContent = sku.name;
    document.getElementById("pdpPrice").textContent = formatINR(sku.price);
    document.getElementById("pdpVolume").textContent = `${sku.volume} • ${sku.refreshes || ""}`;
    document.getElementById("pdpSummary").textContent = sku.summary || "";

    const visualWrap = document.getElementById("pdpVisualWrap");
    visualWrap.innerHTML = `
      ${sku.badge ? `<span class="sku-badge">${esc(sku.badge)}</span>` : ""}
      <img id="pdpMainImg" alt="${esc(sku.name)}" style="display:none;" />
    `;
    const pdpImg = document.getElementById("pdpMainImg");
    loadSmartImage(pdpImg, sku.image, () => {
      pdpImg.remove();
      visualWrap.insertAdjacentHTML("beforeend", createLuxuryFlaconHTML(`${sku.sizeLabel || sku.skuCode} // ${sku.name}`, "#152645"));
    });

    const flavSelect = document.getElementById("pdpFlavourSelect");
    flavSelect.innerHTML = STATE.flavours
      .map((f) => `<option value="${esc(f.name)}" ${f.name === sku.flavour ? "selected" : ""}>${esc(f.code)} — ${esc(f.name)} (${esc(f.heartNotes)})</option>`)
      .join("");

    document.getElementById("pdpCompatibility").innerHTML = (sku.compatibility || [])
      .map((c) => `<span class="compat-tag">${esc(c)}</span>`)
      .join("");

    applyBrandAndSegments();

    const addBtn = document.getElementById("pdpAddToBagBtn");
    addBtn.textContent = `ADD TO BAG — ${formatINR(sku.price)}`;
    addBtn.onclick = () => {
      addToBag(sku.id, flavSelect.value);
      closeAllDrawers();
      openBagDrawer();
    };

    showDrawer("pdpDrawer");
  }

  /* ========================================================================
     WARDROBE ECONOMICS CALCULATOR
     ======================================================================== */
  function initEconomicsCalculator() {
    const gSlider = document.getElementById("calcGarmentsSlider");
    const cSlider = document.getElementById("calcCostSlider");
    if (!gSlider || !cSlider) return;

    gSlider.addEventListener("input", updateEconomicsCalculator);
    cSlider.addEventListener("input", updateEconomicsCalculator);

    const claimBtn = document.getElementById("claimDecanterBtn");
    if (claimBtn) {
      claimBtn.addEventListener("click", () => {
        const decanter = STATE.catalog.find((s) => s.id === "NTC-250ML") || STATE.catalog[0];
        if (decanter) {
          addToBag(decanter.id, decanter.flavour);
          openBagDrawer();
        }
      });
    }

    updateEconomicsCalculator();
  }

  function updateEconomicsCalculator() {
    const gSlider = document.getElementById("calcGarmentsSlider");
    const cSlider = document.getElementById("calcCostSlider");
    if (!gSlider || !cSlider) return;

    const garments = parseInt(gSlider.value, 10);
    const cost = parseInt(cSlider.value, 10);
    const annualBurn = garments * cost * 12;

    const decanter = STATE.catalog.find((s) => s.id === "NTC-250ML") || STATE.catalog[0];
    const decanterPrice = decanter ? decanter.price : 2299;
    const netSavings = Math.max(0, annualBurn - decanterPrice);

    document.getElementById("calcGarmentsVal").textContent = `${garments} GARMENT${garments > 1 ? "S" : ""}`;
    document.getElementById("calcCostVal").textContent = formatINR(cost);
    document.getElementById("calcAnnualBurn").textContent = formatINR(annualBurn);
    document.getElementById("calcDecanterCost").textContent = formatINR(decanterPrice);
    document.getElementById("calcNetSavings").textContent = `${formatINR(netSavings)} / YR`;
  }

  /* ========================================================================
     BAG & DIRECT UPI / COD CHECKOUT
     ======================================================================== */
  function loadBag() {
    try {
      const arr = JSON.parse(localStorage.getItem("notice_bag") || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveBag() {
    localStorage.setItem("notice_bag", JSON.stringify(STATE.bag));
    const countEl = document.getElementById("headerBagCount");
    if (countEl) {
      countEl.textContent = String(STATE.bag.reduce((s, i) => s + i.qty, 0));
    }
  }

  function addToBag(skuId, chosenFlavour) {
    const sku = STATE.catalog.find((s) => s.id === skuId);
    if (!sku) return;
    const flavour = chosenFlavour || sku.flavour || "Velours Noir";
    const key = `${skuId}::${flavour}`;

    const found = STATE.bag.find((i) => i.key === key);
    if (found) found.qty += 1;
    else STATE.bag.push({ key, id: skuId, flavour, qty: 1 });
    saveBag();
    renderBag();
  }

  function updateQty(bagKey, delta) {
    const idx = STATE.bag.findIndex((i) => i.key === bagKey);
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
        items.push({ ...sku, bagKey: entry.key, selectedFlavour: entry.flavour, qty: entry.qty });
      }
    });
    const modeEl = document.querySelector('input[name="paymentMode"]:checked');
    const paymentMode = modeEl ? modeEl.value : "UPI_PREPAID";
    const discount =
      subtotal >= STATE.ops.MIN_ORDER_VALUE && paymentMode === "UPI_PREPAID"
        ? STATE.ops.UPI_PREPAID_DISCOUNT
        : 0;
    return {
      items,
      subtotal,
      discount,
      total: Math.max(0, subtotal - discount),
      paymentMode,
      meetsMov: subtotal >= STATE.ops.MIN_ORDER_VALUE
    };
  }

  function renderBag() {
    const container = document.getElementById("bagItemsContainer");
    const checkoutSection = document.getElementById("checkoutSection");
    const movAlert = document.getElementById("movAlert");
    if (!container) return;

    const summary = getBagTotals();

    if (summary.items.length === 0) {
      container.innerHTML = `<p style="padding:28px 0; text-align:center; color:var(--text-muted); font-family:var(--font-mono); font-size:0.8rem;">YOUR DISPATCH BAG IS EMPTY.</p>`;
      if (checkoutSection) checkoutSection.hidden = true;
      if (movAlert) movAlert.hidden = true;
      return;
    }

    container.innerHTML = summary.items
      .map(
        (item) => `
      <div class="bag-item">
        <div>
          <strong>${esc(item.name)} (${esc(item.sizeLabel || "")})</strong>
          <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--gold-foil);">Flavour: ${esc(item.selectedFlavour)}</div>
          <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted);">${formatINR(item.price)} each</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-qty-delta="-1" data-bag-key="${esc(item.bagKey)}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-delta="1" data-bag-key="${esc(item.bagKey)}">+</button>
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

    document.getElementById("displayUpiId").textContent = STATE.ops.UPI_ID;
    document.getElementById("upiNetAmount").textContent = formatINR(summary.total);
    document.getElementById("upiDeepLinkBtn").href = `upi://pay?pa=${encodeURIComponent(STATE.ops.UPI_ID)}&pn=${encodeURIComponent(
      "NOTICE Textile Care"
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
          await navigator.clipboard.writeText(STATE.ops.UPI_ID);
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

      const orderId = "NTC-" + Math.floor(1000 + Math.random() * 9000);
      const itemsText = summary.items.map((i) => `${i.name} [${i.sizeLabel} • ${i.selectedFlavour}] x${i.qty}`).join(", ");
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
        batchNumber: "BATCH 04",
        verificationStatus: "UNVERIFIED",
        courierName: "",
        awbUrl: "",
        updatedAt: new Date().toISOString()
      };

      btn.disabled = true;
      btn.textContent = "REGISTERING WITH NOTICE...";

      try {
        const local = JSON.parse(localStorage.getItem("notice_local_orders") || "{}");
        local[orderId] = orderPayload;
        localStorage.setItem("notice_local_orders", JSON.stringify(local));
      } catch {}

      if (isBackendLive()) {
        try {
          await fetch(STATE.ops.APPS_SCRIPT_URL, {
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

      const waMsg = `Hello NOTICE Atelier,\nOrder ID: *${orderId}*\nItems: ${itemsText}\nTotal: ${formatINR(
        summary.total
      )}\nPayment: ${summary.paymentMode} (${orderPayload.utrNumber})\nAddress: ${address} (${pincode})`;
      document.getElementById("confirmWhatsappBtn").href = `https://wa.me/${STATE.ops.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        waMsg
      )}`;

      btn.disabled = false;
      btn.textContent = "REGISTER ORDER WITH NOTICE";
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
        card.innerHTML = `<span style="color:#FF8A8C;">Batch "${esc(code)}" not found. Try "BATCH 01" or "BATCH 04".</span>`;
        return;
      }

      card.innerHTML = `
        <strong style="color:var(--gold-foil);">CERTIFICATE: ${esc(batch.batchCode)} — ${esc(batch.status)}</strong><br/>
        <span>FORMULA: ${esc(batch.formulation)}</span><br/>
        <span>BATCH VOLUME: ${esc(batch.batchSize)} | LAB QC: ${esc(batch.flashDryTest)}</span>
      `;
    });

    const waLink = document.getElementById("footerWhatsappLink");
    if (waLink) {
      waLink.href = `https://wa.me/${STATE.ops.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Hello NOTICE Concierge — I need assistance with your Textile & Wardrobe Spray vessels."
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
        const res = await fetch(`${STATE.ops.APPS_SCRIPT_URL}?action=track&orderId=${encodeURIComponent(orderId)}`);
        const data = await res.json();
        if (data && data.ok && data.order) order = data.order;
      } catch {}
    }

    if (!order) {
      try {
        const local = JSON.parse(localStorage.getItem("notice_local_orders") || "{}");
        if (local[orderId]) order = local[orderId];
      } catch {}
    }

    if (!order) {
      section.hidden = true;
      errBox.textContent = `No NOTICE dispatch found matching "${orderId}".`;
      errBox.hidden = false;
      return;
    }

    section.hidden = false;
    document.getElementById("trkOrderId").textContent = order.orderId;
    document.getElementById("trkBatch").textContent = order.batchNumber || "BATCH 04";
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
     INTERFACE 3: FULL-CONTROL PARTNER ADMIN CONSOLE (admin.html)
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
      sessionStorage.removeItem("notice_op_key");
      window.location.reload();
    });

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const tab = btn.dataset.adminTab;
        document.getElementById("adminTabOrders").hidden = tab !== "orders";
        document.getElementById("adminTabCatalog").hidden = tab !== "catalog";
        document.getElementById("adminTabFlavours").hidden = tab !== "flavours";
        document.getElementById("adminTabSegments").hidden = tab !== "segments";
      });
    });

    document.getElementById("refreshOrdersBtn").addEventListener("click", () => {
      authenticateOperator(STATE.operator.key);
    });

    document.getElementById("scanGithubAssetsBtn").addEventListener("click", async () => {
      await discoverGitHubRepoImages();
      renderGitHubMediaBrowser();
      showToast(`Scanned GitHub repo: found ${STATE.repoImages.length} image(s).`);
    });

    // Add New Vessel SKU
    document.getElementById("addNewSkuBtn").addEventListener("click", () => {
      STATE.catalog.push({
        id: "NTC-" + Date.now().toString().slice(-4),
        skuCode: "V-" + (STATE.catalog.length + 1),
        sizeLabel: "50 ML",
        name: "New Custom Vessel",
        volume: "50ml Matte Glass Vessel",
        flavour: STATE.flavours[0] ? STATE.flavours[0].name : "Velours Noir",
        price: 1199,
        badge: "NEW RELEASE",
        active: true,
        image: "./assets/sku-30ml.webp",
        stickerImage: "./assets/notice-sticker.png",
        refreshes: "220+ calibrated passes",
        profile: "Clear Perfume-Grade Solvent Matrix",
        compatibility: ["Dark Silk", "Bespoke Wool"],
        summary: "Calibrated Clear Perfume-Grade Solvent Garment Care vessel."
      });
      renderAdminCatalog();
      showToast("New vessel added. Edit its fields and click PUBLISH ALL CHANGES LIVE.");
    });

    // Add New Flavour
    document.getElementById("addNewFlavourBtn").addEventListener("click", () => {
      const num = STATE.flavours.length + 1;
      STATE.flavours.push({
        id: "flavour-" + num,
        code: `NO. 0${num}`,
        name: `Edition No. 0${num}`,
        jewelHex: "#1E293B",
        topNotes: "Bergamot, Spiced Pepper",
        heartNotes: "Cedarwood, Vetiver",
        baseNotes: "Amber Resin, Musk",
        idealFor: "Dark Couture & Structured Tailoring",
        stickerImage: "./assets/notice-sticker.png"
      });
      renderAdminFlavours();
      showToast("New flavour added. Edit its notes & color, then click PUBLISH ALL CHANGES LIVE.");
    });

    // Master Save Listeners
    document.getElementById("saveAllMasterBtn").addEventListener("click", saveAllMasterChanges);
    document.querySelectorAll("[data-trigger-master-save]").forEach((b) => {
      b.addEventListener("click", saveAllMasterChanges);
    });
  }

  async function postAdmin(payload) {
    const res = await fetch(STATE.ops.APPS_SCRIPT_URL, {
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
      const localOrders = Object.values(JSON.parse(localStorage.getItem("notice_local_orders") || "{}"));
      result = {
        ok: true,
        partnerName: "FOUNDER MASTER",
        role: "MASTER",
        orders: localOrders,
        catalog: STATE.catalog,
        flavours: STATE.flavours,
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
    if (Array.isArray(result.flavours) && result.flavours.length > 0) STATE.flavours = result.flavours;
    if (result.brand) {
      STATE.brand = { ...STATE.brand, ...result.brand };
      if (result.brand.UPI_ID) STATE.ops.UPI_ID = result.brand.UPI_ID;
      if (result.brand.WHATSAPP_NUMBER) STATE.ops.WHATSAPP_NUMBER = result.brand.WHATSAPP_NUMBER;
      if (result.brand.UPI_QR_IMAGE) STATE.ops.UPI_QR_IMAGE = result.brand.UPI_QR_IMAGE;
    }

    sessionStorage.setItem("notice_op_key", key);
    document.getElementById("operatorGate").hidden = true;
    document.getElementById("operatorWorkspace").hidden = false;
    document.getElementById("operatorLogoutBtn").hidden = false;
    document.getElementById("operatorIdentityBadge").textContent = `VERIFIED // ${STATE.operator.partnerName} (${STATE.operator.role})`;

    renderAdminOrders();
    renderAdminCatalog();
    renderAdminFlavours();
    renderAdminSegments();
    renderGitHubMediaBrowser();
  }

  function showToast(msg) {
    const el = document.getElementById("adminToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    setTimeout(() => (el.hidden = true), 4500);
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
        const waMsg = `Hello ${o.customerName}, update for your NOTICE Order *${o.orderId}*:\nStatus: *${o.stage}*\n${
          o.awbUrl ? `Track Courier: ${o.awbUrl}` : ""
        }`;

        return `
        <article class="order-admin-card" data-order-card="${esc(o.orderId)}">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:12px; border-bottom:1px solid var(--border-hairline);">
            <strong>${esc(o.orderId)} — ${esc(o.paymentMode)} (${esc(o.verificationStatus)})</strong>
            <strong style="font-family:var(--font-mono); color:var(--gold-foil);">${formatINR(o.totalAmount)}</strong>
          </div>

          <div class="order-admin-card__grid">
            <div style="font-size:0.86rem; display:flex; flex-direction:column; gap:6px;">
              <div><strong>CUSTOMER:</strong> ${esc(o.customerName)} (+91 ${esc(o.phone)})</div>
              <div><strong>ADDRESS:</strong> ${esc(o.address)} (${esc(o.pincode)})</div>
              <div><strong>VESSELS:</strong> ${esc(o.items)}</div>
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

              <button type="button" class="btn btn--gold btn--full" data-save-order="${esc(o.orderId)}">
                SAVE &amp; UPDATE LIVE TRACKER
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
          batchNumber: "BATCH 04",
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
    const editor = document.getElementById("adminCatalogEditor");
    editor.innerHTML = STATE.catalog
      .map(
        (sku, idx) => `
      <div class="catalog-edit-card" data-sku-idx="${idx}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <span class="gold-kicker" style="margin:0;">${esc(sku.id)}</span>
          <div style="display:flex; align-items:center; gap:10px;">
            <label style="font-family:var(--font-mono); font-size:0.7rem;">
              <input type="checkbox" data-cat="active" ${sku.active !== false ? "checked" : ""} /> ACTIVE
            </label>
            <button type="button" class="btn btn--danger" style="padding:5px 10px; font-size:0.64rem;" data-delete-sku="${idx}">DELETE</button>
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VESSEL NAME</label>
            <input type="text" class="text-input" data-cat="name" value="${esc(sku.name)}" />
          </div>
          <div>
            <label class="field-label">SIZE LABEL (e.g., 10 ML / 30 ML / 250 ML / 1 LITRE)</label>
            <input type="text" class="text-input" data-cat="sizeLabel" value="${esc(sku.sizeLabel || "")}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">PRICE (₹)</label>
            <input type="number" class="text-input" data-cat="price" value="${Number(sku.price)}" />
          </div>
          <div>
            <label class="field-label">ASSIGNED FLAVOUR</label>
            <select class="text-input" data-cat="flavour">
              ${STATE.flavours
                .map((f) => `<option value="${esc(f.name)}" ${f.name === sku.flavour ? "selected" : ""}>${esc(f.name)}</option>`)
                .join("")}
            </select>
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VOLUME DESCRIPTION</label>
            <input type="text" class="text-input" data-cat="volume" value="${esc(sku.volume)}" />
          </div>
          <div>
            <label class="field-label">BADGE TAG</label>
            <input type="text" class="text-input" data-cat="badge" value="${esc(sku.badge || "")}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VESSEL IMAGE PATH</label>
            <input type="text" class="text-input" data-cat="image" value="${esc(sku.image)}" />
          </div>
          <div>
            <label class="field-label">DEDICATED STICKER IMAGE PATH</label>
            <input type="text" class="text-input" data-cat="stickerImage" value="${esc(sku.stickerImage || "")}" />
          </div>
        </div>

        <div class="form-row" style="margin-bottom:0;">
          <label class="field-label">DESCRIPTION / SOLVENT SUMMARY</label>
          <input type="text" class="text-input" data-cat="summary" value="${esc(sku.summary || "")}" />
        </div>
      </div>
    `
      )
      .join("");

    editor.querySelectorAll("[data-delete-sku]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.deleteSku, 10);
        STATE.catalog.splice(idx, 1);
        renderAdminCatalog();
        showToast("Vessel removed from list. Click PUBLISH ALL CHANGES LIVE to save.");
      });
    });
  }

  function renderAdminFlavours() {
    const editor = document.getElementById("adminFlavoursEditor");
    editor.innerHTML = STATE.flavours
      .map(
        (flv, idx) => `
      <div class="catalog-edit-card" data-flv-idx="${idx}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <span class="gold-kicker" style="margin:0;">${esc(flv.code)}</span>
          <button type="button" class="btn btn--danger" style="padding:5px 10px; font-size:0.64rem;" data-delete-flv="${idx}">DELETE</button>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">FLAVOUR NAME</label>
            <input type="text" class="text-input" data-flv="name" value="${esc(flv.name)}" />
          </div>
          <div>
            <label class="field-label">JEWEL LABEL COLOR (HEX)</label>
            <input type="color" class="text-input" style="height:44px; padding:4px;" data-flv="jewelHex" value="${esc(flv.jewelHex || "#152645")}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">TOP NOTES</label>
            <input type="text" class="text-input" data-flv="topNotes" value="${esc(flv.topNotes)}" />
          </div>
          <div>
            <label class="field-label">HEART NOTES</label>
            <input type="text" class="text-input" data-flv="heartNotes" value="${esc(flv.heartNotes)}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">BASE FIBER BOND</label>
            <input type="text" class="text-input" data-flv="baseNotes" value="${esc(flv.baseNotes)}" />
          </div>
          <div>
            <label class="field-label">STICKER IMAGE PATH</label>
            <input type="text" class="text-input" data-flv="stickerImage" value="${esc(flv.stickerImage || "")}" />
          </div>
        </div>

        <div class="form-row" style="margin-bottom:0;">
          <label class="field-label">RECOMMENDED TEXTILE PAIRING</label>
          <input type="text" class="text-input" data-flv="idealFor" value="${esc(flv.idealFor)}" />
        </div>
      </div>
    `
      )
      .join("");

    editor.querySelectorAll("[data-delete-flv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.deleteFlv, 10);
        STATE.flavours.splice(idx, 1);
        renderAdminFlavours();
        renderAdminCatalog();
      });
    });
  }

  function renderAdminSegments() {
    document.getElementById("segHeroTitle").value = STATE.brand.HERO_TITLE || "";
    document.getElementById("segBatchBanner").value = STATE.brand.BATCH_BANNER || "";
    document.getElementById("segHeroSubtitle").value = STATE.brand.HERO_SUBTITLE || "";
    document.getElementById("segNoticeText").value = STATE.brand.NOTICE_TEXT || "";
    document.getElementById("segMarqueeText").value = (STATE.brand.MARQUEE_ITEMS || []).join(", ");
    document.getElementById("segHeroImg").value = STATE.brand.HERO_IMAGE || "";
    document.getElementById("segStickerImg").value = STATE.brand.NOTICE_STICKER_IMAGE || "";
    document.getElementById("segLogoImg").value = STATE.brand.LOGO_IMAGE || "";
    document.getElementById("segUpiQrImg").value = STATE.ops.UPI_QR_IMAGE || "";
    document.getElementById("segUpiId").value = STATE.ops.UPI_ID || "";
    document.getElementById("segWhatsapp").value = STATE.ops.WHATSAPP_NUMBER || "";
  }

  function renderGitHubMediaBrowser() {
    const grid = document.getElementById("githubRepoAssetsGrid");
    if (!grid) return;

    if (STATE.repoImages.length === 0) {
      grid.innerHTML = `<p style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-muted);">No images auto-detected yet, or click Scan GitHub Images on your live github.io URL.</p>`;
      return;
    }

    grid.innerHTML = STATE.repoImages
      .map(
        (path) => `
      <div class="repo-asset-card">
        <img src="${esc(path)}" alt="${esc(path)}" />
        <code style="font-size:0.64rem; word-break:break-all; color:var(--gold-foil);">${esc(path)}</code>
        <select class="text-input" style="padding:6px; font-size:0.68rem;" data-assign-path="${esc(path)}">
          <option value="">ASSIGN IMAGE TO...</option>
          <option value="HERO">HERO VESSEL</option>
          <option value="STICKER">GLOBAL NOTICE STICKER</option>
          <option value="LOGO">BRAND LOGO</option>
          <option value="UPI_QR">UPI QR CODE</option>
          ${STATE.catalog.map((s, i) => `<option value="SKU_IMG_${i}">VESSEL PHOTO: ${esc(s.sizeLabel)} (${esc(s.name)})</option>`).join("")}
          ${STATE.catalog.map((s, i) => `<option value="SKU_STK_${i}">VESSEL STICKER: ${esc(s.sizeLabel)}</option>`).join("")}
          ${STATE.flavours.map((f, i) => `<option value="FLV_STK_${i}">FLAVOUR STICKER: ${esc(f.name)}</option>`).join("")}
        </select>
      </div>
    `
      )
      .join("");

    grid.querySelectorAll("[data-assign-path]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const path = sel.dataset.assignPath;
        const target = sel.value;
        if (!target) return;

        if (target === "HERO") document.getElementById("segHeroImg").value = path;
        else if (target === "STICKER") document.getElementById("segStickerImg").value = path;
        else if (target === "LOGO") document.getElementById("segLogoImg").value = path;
        else if (target === "UPI_QR") document.getElementById("segUpiQrImg").value = path;
        else if (target.startsWith("SKU_IMG_")) {
          const i = parseInt(target.replace("SKU_IMG_", ""), 10);
          const card = document.querySelector(`#adminCatalogEditor [data-sku-idx="${i}"]`);
          if (card) card.querySelector('[data-cat="image"]').value = path;
        } else if (target.startsWith("SKU_STK_")) {
          const i = parseInt(target.replace("SKU_STK_", ""), 10);
          const card = document.querySelector(`#adminCatalogEditor [data-sku-idx="${i}"]`);
          if (card) card.querySelector('[data-cat="stickerImage"]').value = path;
        } else if (target.startsWith("FLV_STK_")) {
          const i = parseInt(target.replace("FLV_STK_", ""), 10);
          const card = document.querySelector(`#adminFlavoursEditor [data-flv-idx="${i}"]`);
          if (card) card.querySelector('[data-flv="stickerImage"]').value = path;
        }
        showToast(`Mapped ${path} -> ${target}. Click PUBLISH ALL CHANGES LIVE to deploy.`);
      });
    });
  }

  async function saveAllMasterChanges() {
    // Collect Catalog
    const updatedCatalog = [];
    document.querySelectorAll("#adminCatalogEditor .catalog-edit-card").forEach((card, idx) => {
      const base = STATE.catalog[idx];
      const flavName = card.querySelector('[data-cat="flavour"]').value;
      updatedCatalog.push({
        ...base,
        active: card.querySelector('[data-cat="active"]').checked,
        name: card.querySelector('[data-cat="name"]').value.trim(),
        sizeLabel: card.querySelector('[data-cat="sizeLabel"]').value.trim(),
        price: Number(card.querySelector('[data-cat="price"]').value) || base.price,
        flavour: flavName,
        profile: `${flavName} — Clear Perfume-Grade Solvent Matrix`,
        volume: card.querySelector('[data-cat="volume"]').value.trim(),
        badge: card.querySelector('[data-cat="badge"]').value.trim(),
        image: card.querySelector('[data-cat="image"]').value.trim(),
        stickerImage: card.querySelector('[data-cat="stickerImage"]').value.trim(),
        summary: card.querySelector('[data-cat="summary"]').value.trim()
      });
    });
    STATE.catalog = updatedCatalog;

    // Collect Flavours
    const updatedFlavours = [];
    document.querySelectorAll("#adminFlavoursEditor .catalog-edit-card").forEach((card, idx) => {
      const base = STATE.flavours[idx];
      updatedFlavours.push({
        ...base,
        code: `NO. 0${idx + 1}`,
        name: card.querySelector('[data-flv="name"]').value.trim(),
        jewelHex: card.querySelector('[data-flv="jewelHex"]').value,
        topNotes: card.querySelector('[data-flv="topNotes"]').value.trim(),
        heartNotes: card.querySelector('[data-flv="heartNotes"]').value.trim(),
        baseNotes: card.querySelector('[data-flv="baseNotes"]').value.trim(),
        stickerImage: card.querySelector('[data-flv="stickerImage"]').value.trim(),
        idealFor: card.querySelector('[data-flv="idealFor"]').value.trim()
      });
    });
    STATE.flavours = updatedFlavours;

    // Collect Segments
    const brandUpdates = {
      NAME: "NOTICE",
      HERO_TITLE: document.getElementById("segHeroTitle").value.trim(),
      BATCH_BANNER: document.getElementById("segBatchBanner").value.trim(),
      HERO_SUBTITLE: document.getElementById("segHeroSubtitle").value.trim(),
      NOTICE_TEXT: document.getElementById("segNoticeText").value.trim(),
      MARQUEE_ITEMS: document.getElementById("segMarqueeText").value.trim(),
      HERO_IMAGE: document.getElementById("segHeroImg").value.trim(),
      NOTICE_STICKER_IMAGE: document.getElementById("segStickerImg").value.trim(),
      LOGO_IMAGE: document.getElementById("segLogoImg").value.trim(),
      UPI_QR_IMAGE: document.getElementById("segUpiQrImg").value.trim(),
      UPI_ID: document.getElementById("segUpiId").value.trim(),
      WHATSAPP_NUMBER: document.getElementById("segWhatsapp").value.trim()
    };

    if (isBackendLive()) {
      const res = await postAdmin({
        action: "saveMasterState",
        catalog: updatedCatalog,
        flavours: updatedFlavours,
        brand: brandUpdates
      });
      if (!res.ok) {
        showToast(res.error || "MASTER key required to publish changes.");
        return;
      }
    }

    showToast("All Vessels, Flavours, Stickers & Storefront Segments published live!");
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
    if (qty) return updateQty(qty.dataset.bagKey, parseInt(qty.dataset.qtyDelta, 10));

    if (e.target.closest("[data-close-drawer]") || e.target.id === "drawerBackdrop") {
      closeAllDrawers();
    }
  });

  document.addEventListener("DOMContentLoaded", async () => {
    const openBagBtn = document.getElementById("openBagBtn");
    if (openBagBtn) openBagBtn.addEventListener("click", openBagDrawer);
    saveBag();

    await discoverGitHubRepoImages();
    applyBrandAndSegments();

    // Scroll Reveal Observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal-up").forEach((el) => observer.observe(el));

    const page = document.body.dataset.page;
    if (page === "storefront") {
      initHeroMistCanvas();
      renderFlavourAtelier();
      renderVesselGrid();
      initEconomicsCalculator();
      initCheckout();
      initBatchVerifier();
      syncLiveStorefront();
    } else if (page === "track") {
      initTrackingPage();
    } else if (page === "admin") {
      initAdminPage();
    }
  });
})();
