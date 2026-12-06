/**
 * ACTUS-X TEXTILE LABS — CORE FRONTEND & OPERATOR ENGINE
 * Pure Vanilla JS | Zero Dependencies | GitHub Pages + Google Apps Script
 */

(function () {
  "use strict";

  if (!window.ACTUS_CONFIG) {
    window.ACTUS_CONFIG = {
      BRAND: { DOMAIN: window.location.origin },
      OPERATIONS: { WHATSAPP_NUMBER: "919876543210", UPI_ID: "actusx@upi", UPI_PAYEE_NAME: "ACTUS-X", UPI_PREPAID_DISCOUNT: 100, MIN_ORDER_VALUE: 749, CURRENCY: "₹", APPS_SCRIPT_URL: "" },
      DEFAULT_CATALOG: [],
      DEFAULT_BATCHES: {},
      ORDER_STAGES: ["ORDER REGISTERED", "ATELIER QUALITY CHECK & SEALING", "DISPATCHED VIA COURIER", "IN TRANSIT", "DELIVERED — BEGIN NIGHT-BEFORE PROTOCOL"]
    };
  }

  const STATE = {
    catalog: [...(ACTUS_CONFIG.DEFAULT_CATALOG || [])],
    batches: { ...(ACTUS_CONFIG.DEFAULT_BATCHES || {}) },
    bag: loadBagFromStorage(),
    activePdpSku: null,
    diagnostic: {
      garment: "Raw Silk",
      threat: "Cupboard Humidity",
      duration: "4 Hrs"
    },
    operator: {
      key: sessionStorage.getItem("actusx_operator_key") || "",
      partnerName: sessionStorage.getItem("actusx_operator_name") || "",
      role: sessionStorage.getItem("actusx_operator_role") || "",
      orders: [],
      filter: "ALL"
    }
  };

  /* ========================================================================
     0. UTILITIES & GRACEFUL ASSET FALLBACKS
     ======================================================================== */
  function formatINR(amount) {
    return ACTUS_CONFIG.OPERATIONS.CURRENCY + Number(amount || 0).toLocaleString("en-IN");
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isAppsScriptConfigured() {
    const url = ACTUS_CONFIG.OPERATIONS.APPS_SCRIPT_URL;
    return url && !url.includes("YOUR_DEPLOYMENT_ID");
  }

  function setupAssetFallbacks() {
    document.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", function handleImgError() {
        const currentSrc = img.getAttribute("src") || "";
        // First retry relative ./assets/ in case site is hosted on a GitHub Pages subpath
        if (currentSrc.startsWith("/assets/") && !img.dataset.retriedRelative) {
          img.dataset.retriedRelative = "true";
          img.src = "." + currentSrc;
          return;
        }
        // Replace with clean matte architectural placeholder
        const label = img.dataset.fallbackLabel || "ACTUS-X // D5 TEXTILE VESSEL";
        const box = document.createElement("div");
        box.className = "asset-fallback-box";
        box.innerHTML = `<span>${escapeHTML(label)}</span>`;
        if (img.parentNode) {
          img.parentNode.replaceChild(box, img);
        }
      });
    });
  }

  /* ========================================================================
     1. ENTRY RITUAL: WARDROBE PRE-LOADER (ONCE PER SESSION)
     ======================================================================== */
  function initPreloader() {
    const preloader = document.getElementById("wardrobePreloader");
    if (!preloader) return;

    if (sessionStorage.getItem("actusx_intro_seen") === "1") {
      preloader.remove();
      return;
    }

    const dismiss = () => {
      sessionStorage.setItem("actusx_intro_seen", "1");
      preloader.classList.add("is-hidden");
      setTimeout(() => preloader.remove(), 600);
    };

    const skipBtn = document.getElementById("skipIntroBtn");
    if (skipBtn) skipBtn.addEventListener("click", dismiss);

    const video = document.getElementById("preloaderVideo");
    if (video) {
      video.addEventListener("error", () => {
        video.style.display = "none";
      });
    }

    // Auto-complete entry ritual at 3.3 seconds
    setTimeout(dismiss, 3300);
  }

  /* ========================================================================
     2. LIVE CATALOG & BATCH HYDRATION (GOOGLE SHEETS SYNC)
     ======================================================================== */
  async function syncLiveCatalog() {
    const statusText = document.getElementById("catalogSyncText");
    if (!isAppsScriptConfigured()) {
      if (statusText) statusText.textContent = "ATELIER CATALOG LOADED // READY";
      return;
    }

    try {
      const res = await fetch(`${ACTUS_CONFIG.OPERATIONS.APPS_SCRIPT_URL}?action=catalog`, {
        method: "GET"
      });
      const data = await res.json();

      if (data && data.ok && Array.isArray(data.catalog) && data.catalog.length > 0) {
        STATE.catalog = data.catalog.filter((item) => item.active !== false);
        if (data.batches && typeof data.batches === "object") {
          STATE.batches = { ...STATE.batches, ...data.batches };
        }
        renderVesselGrid();
        updateDiagnosticDossier();
        updateBurnCalculator();
        if (statusText) statusText.textContent = "LIVE ATELIER INVENTORY SYNCED";
      }
    } catch (err) {
      if (statusText) statusText.textContent = "ATELIER CATALOG ACTIVE";
    }
  }

  /* ========================================================================
     3. RADIATOR EFFECT HEAT SIMULATOR (24°C → 37°C)
     ======================================================================== */
  function initRadiatorSimulator() {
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
    const particles = Array.from({ length: 75 }, (_, i) => ({
      x: (i % 15) / 15,
      y: Math.floor(i / 15) / 5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8
    }));

    function updateTelemetry(temp) {
      const ratio = (temp - 24) / 13; // 0.0 at 24°C, 1.0 at 37°C
      const radius = (0.15 + ratio * 1.7).toFixed(2);

      tempDisplay.textContent = `${temp.toFixed(1)}°C`;

      if (temp < 28) {
        tempBadge.textContent = `TEMP: ${temp.toFixed(1)}°C — AMBIENT CLOSET`;
        stateChip.textContent = "D5 MATRIX: CLOSET DORMANCY";
        radiusVal.textContent = `${radius} METERS (CLOSET CONTAINED)`;
        volatilityVal.textContent = "STABLE LIQUID-SILICONE LATTICE";
        bondVal.textContent = "ANCHORED — ZERO OXIDATION";
      } else if (temp < 33.5) {
        tempBadge.textContent = `TEMP: ${temp.toFixed(1)}°C — TRANSITIONAL WARMTH`;
        stateChip.textContent = "D5 MATRIX: PRIMING DIFFUSION";
        radiusVal.textContent = `${radius} METERS (PERSONAL AURA)`;
        volatilityVal.textContent = "CONTROLLED MICRO-VAPOR RELEASE";
        bondVal.textContent = "ACTIVE — WEAVE EXPANSION";
      } else {
        tempBadge.textContent = `TEMP: ${temp.toFixed(1)}°C — BODY HEAT ACTIVATION`;
        stateChip.textContent = "D5 MATRIX: FULL RADIATOR PROJECTION";
        radiusVal.textContent = `${radius} METERS (KINETIC PROJECTION)`;
        volatilityVal.textContent = "PEAK THERMAL DIFFUSION (72HR RESERVE)";
        bondVal.textContent = "LOCKED TO FIBER — ZERO FADE";
      }
    }

    slider.addEventListener("input", (e) => {
      currentTemp = parseFloat(e.target.value);
      updateTelemetry(currentTemp);
    });

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    updateTelemetry(currentTemp);

    let tick = 0;
    function renderFrame() {
      tick += 0.025;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      const heatRatio = (currentTemp - 24) / 13;

      ctx.clearRect(0, 0, w, h);

      // Draw fine woven textile grid
      ctx.strokeStyle = `rgba(244, 241, 234, ${0.05 + heatRatio * 0.07})`;
      ctx.lineWidth = 1;
      const step = 28;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Draw kinetic D5 micro-particles
      particles.forEach((p) => {
        const baseX = (p.x + 0.03) * w;
        const baseY = (p.y + 0.1) * h;
        const amplitude = 3 + heatRatio * 26;
        const px = baseX + Math.cos(tick * p.speed + p.phase) * amplitude;
        const py = baseY + Math.sin(tick * p.speed * 1.2 + p.phase) * amplitude - heatRatio * 12;

        // Thermal halo
        if (heatRatio > 0.15) {
          ctx.beginPath();
          ctx.arc(px, py, 4 + heatRatio * 14, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 224, 178, ${heatRatio * 0.12})`;
          ctx.fill();
        }

        // Core D5 capsule
        ctx.beginPath();
        ctx.arc(px, py, 1.8 + heatRatio * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = heatRatio > 0.55 ? "#F4F1EA" : "#8A8A8E";
        ctx.fill();
      });

      requestAnimationFrame(renderFrame);
    }

    renderFrame();
  }

  /* ========================================================================
     4. VESSEL COLLECTION GRID & SLIDE-OVER DETAIL DRAWER
     ======================================================================== */
  function renderVesselGrid() {
    const grid = document.getElementById("vesselGrid");
    if (!grid) return;

    grid.innerHTML = STATE.catalog
      .map((sku) => {
        return `
        <article class="vessel-card">
          <div class="vessel-card__media" data-open-pdp="${escapeHTML(sku.id)}">
            <img
              src="${escapeHTML(sku.image)}"
              alt="${escapeHTML(sku.name)} — ${escapeHTML(sku.volume)}"
              data-fallback-label="${escapeHTML(sku.skuCode)} // ${escapeHTML(sku.name.toUpperCase())}"
            />
            ${sku.badge ? `<span class="sku-badge">${escapeHTML(sku.badge)}</span>` : ""}
          </div>

          <div class="vessel-card__body">
            <div>
              <div class="vessel-card__top">
                <h3 class="vessel-card__title" data-open-pdp="${escapeHTML(sku.id)}">${escapeHTML(sku.name)}</h3>
                <span class="vessel-card__price">${formatINR(sku.price)}</span>
              </div>
              <p class="vessel-card__vol">${escapeHTML(sku.volume)} • ${escapeHTML(sku.refreshes || "")}</p>
            </div>

            <div class="vessel-card__profile">
              <span class="mono-label">AROMATIC FIBER PROFILE</span>
              ${escapeHTML(sku.profile)}
            </div>

            <div class="vessel-card__warn">
              ▲ INDUSTRIAL TEXTILE STRENGTH. FOR TEXTILES ONLY — KEEP OFF SKIN.
            </div>

            <div class="vessel-card__actions">
              <button type="button" class="btn btn--ghost" data-open-pdp="${escapeHTML(sku.id)}">SPECIFICATIONS</button>
              <button type="button" class="btn btn--primary" data-add-sku="${escapeHTML(sku.id)}">ADD TO BAG</button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    setupAssetFallbacks();
  }

  function openProductDrawer(skuId) {
    const sku = STATE.catalog.find((item) => item.id === skuId);
    if (!sku) return;
    STATE.activePdpSku = sku;

    document.getElementById("pdpSkuCode").textContent = `${sku.skuCode} // HSN 3307`;
    document.getElementById("pdpTitle").textContent = sku.name;
    document.getElementById("pdpPrice").textContent = formatINR(sku.price);
    document.getElementById("pdpVolume").textContent = sku.volume;
    document.getElementById("pdpSummary").textContent = sku.summary;
    document.getElementById("pdpProfile").textContent = sku.profile;

    const arch = sku.architecture || {};
    document.getElementById("pdpFlashDry").textContent = arch.flashDry || "Evaporates within 60 seconds with zero moisture residue.";
    document.getElementById("pdpDormancy").textContent = arch.dormancy || "Inert inside cool closed closets at 24°C.";
    document.getElementById("pdpThermal").textContent = arch.thermalRelease || "Activates at 37°C body heat for 72-Hour Fiber Bond.";

    const badgeEl = document.getElementById("pdpBadge");
    if (sku.badge) {
      badgeEl.textContent = sku.badge;
      badgeEl.hidden = false;
    } else {
      badgeEl.hidden = true;
    }

    const visualWrap = document.querySelector(".pdp-visual");
    visualWrap.innerHTML = `
      <img id="pdpImage" src="${escapeHTML(sku.image)}" alt="${escapeHTML(sku.name)}" data-fallback-label="${escapeHTML(sku.skuCode)} // ${escapeHTML(sku.name.toUpperCase())}" />
      ${sku.badge ? `<span class="sku-badge">${escapeHTML(sku.badge)}</span>` : ""}
    `;
    setupAssetFallbacks();

    const compatContainer = document.getElementById("pdpCompatibility");
    compatContainer.innerHTML = (sku.compatibility || [])
      .map((c) => `<span class="compat-tag">${escapeHTML(c)}</span>`)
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
     5. SLIDE-OUT BAG & MOV ENFORCEMENT
     ======================================================================== */
  function loadBagFromStorage() {
    try {
      const parsed = JSON.parse(localStorage.getItem("actusx_bag") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveBagToStorage() {
    localStorage.setItem("actusx_bag", JSON.stringify(STATE.bag));
    updateHeaderBagCount();
  }

  function updateHeaderBagCount() {
    const countEl = document.getElementById("headerBagCount");
    if (!countEl) return;
    const totalQty = STATE.bag.reduce((sum, item) => sum + item.qty, 0);
    countEl.textContent = String(totalQty);
  }

  function addToBag(skuId) {
    const sku = STATE.catalog.find((item) => item.id === skuId);
    if (!sku) return;

    const existing = STATE.bag.find((item) => item.id === skuId);
    if (existing) {
      existing.qty += 1;
    } else {
      STATE.bag.push({ id: sku.id, qty: 1 });
    }
    saveBagToStorage();
    renderBag();
  }

  function updateBagQty(skuId, delta) {
    const idx = STATE.bag.findIndex((item) => item.id === skuId);
    if (idx === -1) return;

    STATE.bag[idx].qty += delta;
    if (STATE.bag[idx].qty <= 0) {
      STATE.bag.splice(idx, 1);
    }
    saveBagToStorage();
    renderBag();
  }

  function getBagSummary() {
    let subtotal = 0;
    const detailedItems = [];

    STATE.bag.forEach((entry) => {
      const sku = STATE.catalog.find((s) => s.id === entry.id);
      if (sku) {
        const lineTotal = sku.price * entry.qty;
        subtotal += lineTotal;
        detailedItems.push({ ...sku, qty: entry.qty, lineTotal });
      }
    });

    const paymentModeInput = document.querySelector('input[name="paymentMode"]:checked');
    const paymentMode = paymentModeInput ? paymentModeInput.value : "UPI_PREPAID";
    const discount =
      subtotal >= ACTUS_CONFIG.OPERATIONS.MIN_ORDER_VALUE && paymentMode === "UPI_PREPAID"
        ? ACTUS_CONFIG.OPERATIONS.UPI_PREPAID_DISCOUNT
        : 0;

    const total = Math.max(0, subtotal - discount);

    return {
      items: detailedItems,
      subtotal,
      discount,
      total,
      paymentMode,
      meetsMov: subtotal >= ACTUS_CONFIG.OPERATIONS.MIN_ORDER_VALUE
    };
  }

  function renderBag() {
    const container = document.getElementById("bagItemsContainer");
    const checkoutSection = document.getElementById("checkoutSection");
    const movAlert = document.getElementById("movAlert");
    const confirmedPanel = document.getElementById("orderConfirmedPanel");
    if (!container) return;

    if (confirmedPanel && !confirmedPanel.hidden) {
      // Keep confirmed state visible until user explicitly resets
    }

    const summary = getBagSummary();

    if (summary.items.length === 0) {
      container.innerHTML = `
        <div style="padding: 32px 0; text-align: center; color: var(--text-muted);">
          <p style="font-family: var(--font-mono); font-size: 0.8rem;">YOUR DISPATCH BAG IS EMPTY.</p>
          <button type="button" class="btn btn--ghost" style="margin-top: 16px;" data-add-sku="ACTX-KIT-1399">
            ADD FLAGSHIP WARDROBE ARMOR KIT (₹1,399)
          </button>
        </div>
      `;
      if (checkoutSection) checkoutSection.hidden = true;
      if (movAlert) movAlert.hidden = true;
      return;
    }

    container.innerHTML = summary.items
      .map(
        (item) => `
      <div class="bag-item">
        <div>
          <div class="bag-item__title">${escapeHTML(item.name)}</div>
          <div class="bag-item__sub">${escapeHTML(item.volume)} • ${formatINR(item.price)}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-qty-delta="-1" data-sku-id="${escapeHTML(item.id)}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-delta="1" data-sku-id="${escapeHTML(item.id)}">+</button>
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

    const discountRow = document.getElementById("discountRow");
    discountRow.style.display = summary.paymentMode === "UPI_PREPAID" ? "flex" : "none";

    // Update UPI Deep Link & Net Payable
    document.getElementById("displayUpiId").textContent = ACTUS_CONFIG.OPERATIONS.UPI_ID;
    document.getElementById("upiNetAmount").textContent = formatINR(summary.total);

    const upiUri = `upi://pay?pa=${encodeURIComponent(ACTUS_CONFIG.OPERATIONS.UPI_ID)}&pn=${encodeURIComponent(
      ACTUS_CONFIG.OPERATIONS.UPI_PAYEE_NAME
    )}&am=${summary.total}&cu=INR&tn=${encodeURIComponent("ACTUS-X Garment Care Order")}`;
    document.getElementById("upiDeepLinkBtn").href = upiUri;
  }

  function showDrawer(drawerId) {
    closeAllDrawers();
    const drawer = document.getElementById(drawerId);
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
    if (confirmedPanel && STATE.bag.length > 0) {
      confirmedPanel.hidden = true;
    }
    renderBag();
    showDrawer("bagDrawer");
  }

  /* ========================================================================
     6. TABBED UTILITY TOOLS (PRESCRIPTION DIAGNOSTIC + BURN CALCULATOR)
     ======================================================================== */
  function initUtilityTabs() {
    const btnDiag = document.getElementById("tabBtnDiagnostic");
    const btnCalc = document.getElementById("tabBtnCalculator");
    const panelDiag = document.getElementById("panelDiagnostic");
    const panelCalc = document.getElementById("panelCalculator");
    if (!btnDiag || !btnCalc) return;

    btnDiag.addEventListener("click", () => {
      btnDiag.classList.add("is-active");
      btnDiag.setAttribute("aria-selected", "true");
      btnCalc.classList.remove("is-active");
      btnCalc.setAttribute("aria-selected", "false");
      panelDiag.hidden = false;
      panelCalc.hidden = true;
    });

    btnCalc.addEventListener("click", () => {
      btnCalc.classList.add("is-active");
      btnCalc.setAttribute("aria-selected", "true");
      btnDiag.classList.remove("is-active");
      btnDiag.setAttribute("aria-selected", "false");
      panelCalc.hidden = false;
      panelDiag.hidden = true;
    });

    // Diagnostic Pill Selection
    document.querySelectorAll(".pill-row[data-diag-group]").forEach((row) => {
      const group = row.dataset.diagGroup;
      row.querySelectorAll(".diag-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          row.querySelectorAll(".diag-pill").forEach((p) => p.classList.remove("is-selected"));
          pill.classList.add("is-selected");
          STATE.diagnostic[group] = pill.dataset.value;
          updateDiagnosticDossier();
        });
      });
    });

    updateDiagnosticDossier();
    initBurnCalculator();
  }

  function updateDiagnosticDossier() {
    const { garment, threat, duration } = STATE.diagnostic;
    const headlineEl = document.getElementById("dossierHeadline");
    if (!headlineEl) return;

    const distanceMap = {
      "Raw Silk": "25 CM",
      "Zardozi Bridal": "30 CM",
      "Bespoke Wool": "20 CM",
      "Heavy Linen": "20 CM"
    };

    const pumpMap = {
      "4 Hrs": "3 PUMPS",
      "Full Wedding": "5 PUMPS",
      "Multi-Day Travel": "6 PUMPS"
    };

    const recommendedSkuId =
      garment === "Zardozi Bridal" || duration === "Multi-Day Travel"
        ? "ACTX-DEC-2299"
        : "ACTX-KIT-1399";

    const recSku = STATE.catalog.find((s) => s.id === recommendedSkuId) || STATE.catalog[0];

    const code = `RX-${garment.slice(0, 4).toUpperCase().replace(/\s/g, "")}-${duration === "4 Hrs" ? "04" : "72"}`;
    document.getElementById("dossierCode").textContent = code;
    headlineEl.textContent = `${garment.toUpperCase()} — ${threat.toUpperCase()} PROTOCOL`;
    document.getElementById("dossierDistance").textContent = distanceMap[garment] || "25 CM";
    document.getElementById("dossierPumps").textContent = pumpMap[duration] || "4 PUMPS";
    document.getElementById("dossierCure").textContent = "60s FLASH-DRY";

    const noteText = `Suspend ${garment} garment 12 hours before wear. Apply ${pumpMap[duration]} at ${distanceMap[garment]} across inner collar, cuffs, and underarm lining to neutralize ${threat.toLowerCase()} with 0% water and 0% zari tarnish.`;
    document.getElementById("dossierNotes").textContent = noteText;

    document.getElementById("dossierKitName").textContent = `${recSku.name} (${recSku.volume}) — ${formatINR(recSku.price)}`;

    const addBtn = document.getElementById("addPrescribedKitBtn");
    addBtn.onclick = () => {
      addToBag(recSku.id);
      openBagDrawer();
    };

    const waMsg = `ACTUS-X GARMENT CARE DOSSIER (${code})\n• Textile: ${garment}\n• Threat: ${threat}\n• Duration: ${duration}\n• Protocol: ${pumpMap[duration]} @ ${distanceMap[garment]} (60s Flash-Dry)\n• Recommended System: ${recSku.name} (${formatINR(recSku.price)})`;
    document.getElementById("sharePrescriptionWa").href = `https://wa.me/?text=${encodeURIComponent(waMsg)}`;
  }

  function initBurnCalculator() {
    const countSlider = document.getElementById("garmentsPerMonth");
    const costSlider = document.getElementById("avgCostPerGarment");
    if (!countSlider || !costSlider) return;

    countSlider.addEventListener("input", updateBurnCalculator);
    costSlider.addEventListener("input", updateBurnCalculator);

    const claimBtn = document.getElementById("claimKitCalcBtn");
    if (claimBtn) {
      claimBtn.addEventListener("click", () => {
        addToBag("ACTX-KIT-1399");
        openBagDrawer();
      });
    }

    updateBurnCalculator();
  }

  function updateBurnCalculator() {
    const countSlider = document.getElementById("garmentsPerMonth");
    const costSlider = document.getElementById("avgCostPerGarment");
    if (!countSlider || !costSlider) return;

    const garments = parseInt(countSlider.value, 10);
    const avgCost = parseInt(costSlider.value, 10);
    const annualBurn = garments * avgCost * 12;
    const annualCycles = garments * 12;

    const flagship = STATE.catalog.find((s) => s.id === "ACTX-KIT-1399") || STATE.catalog[0];
    const kitPrice = flagship ? flagship.price : 1399;
    const netSavings = Math.max(0, annualBurn - kitPrice);

    document.getElementById("garmentsPerMonthVal").textContent = `${garments} GARMENT${garments > 1 ? "S" : ""}`;
    document.getElementById("avgCostPerGarmentVal").textContent = formatINR(avgCost);
    document.getElementById("annualBurnVal").textContent = formatINR(annualBurn);
    document.getElementById("solventDegradationVal").textContent =
      annualCycles >= 48
        ? `SEVERE SOLVENT FIBER FATIGUE (${annualCycles} CYCLES/YR)`
        : `MODERATE SOLVENT EXPOSURE (${annualCycles} CYCLES/YR)`;
    document.getElementById("kitComparisonPrice").textContent = formatINR(kitPrice);
    document.getElementById("netSavingsVal").textContent = `${formatINR(netSavings)} / YEAR`;
  }

  /* ========================================================================
     7. CHECKOUT SUBMISSION (UNREGISTERED UPI / COD → GOOGLE APPS SCRIPT)
     ======================================================================== */
  function initCheckout() {
    const form = document.getElementById("checkoutForm");
    if (!form) return;

    // Payment Mode Toggle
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

    // Copy UPI ID
    const copyBtn = document.getElementById("copyUpiBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(ACTUS_CONFIG.OPERATIONS.UPI_ID);
          copyBtn.textContent = "COPIED ✓";
          setTimeout(() => (copyBtn.textContent = "COPY UPI ID"), 2000);
        } catch {
          copyBtn.textContent = ACTUS_CONFIG.OPERATIONS.UPI_ID;
        }
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errorBox = document.getElementById("checkoutError");
      const submitBtn = document.getElementById("submitOrderBtn");
      errorBox.hidden = true;

      const summary = getBagSummary();
      if (!summary.meetsMov) {
        errorBox.textContent = `Minimum order value is ${formatINR(ACTUS_CONFIG.OPERATIONS.MIN_ORDER_VALUE)}.`;
        errorBox.hidden = false;
        return;
      }

      const name = document.getElementById("custName").value.trim();
      const phone = document.getElementById("custPhone").value.trim().replace(/\D/g, "");
      const pincode = document.getElementById("custPincode").value.trim().replace(/\D/g, "");
      const address = document.getElementById("custAddress").value.trim();
      const utr = document.getElementById("upiUtrInput").value.trim();

      if (name.length < 2) {
        errorBox.textContent = "Please enter your full name.";
        errorBox.hidden = false;
        return;
      }
      if (!/^[6-9]\d{9}$/.test(phone)) {
        errorBox.textContent = "Please enter a valid 10-digit Indian WhatsApp mobile number.";
        errorBox.hidden = false;
        return;
      }
      if (!/^\d{6}$/.test(pincode)) {
        errorBox.textContent = "Please enter a valid 6-digit Indian pincode.";
        errorBox.hidden = false;
        return;
      }
      if (address.length < 8) {
        errorBox.textContent = "Please enter your complete delivery address.";
        errorBox.hidden = false;
        return;
      }
      if (summary.paymentMode === "UPI_PREPAID" && utr.length < 8) {
        errorBox.textContent = "Please enter your 12-digit UPI UTR / Transaction Reference ID after completing UPI payment.";
        errorBox.hidden = false;
        return;
      }

      const orderId = "ACTX-" + Math.floor(1000 + Math.random() * 9000);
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
        utrNumber: summary.paymentMode === "UPI_PREPAID" ? utr : "COD_PENDING_WA",
        stage: ACTUS_CONFIG.ORDER_STAGES[0],
        batchNumber: "BATCH 01",
        verificationStatus: "UNVERIFIED",
        courierName: "",
        awbUrl: "",
        updatedAt: new Date().toISOString()
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "TRANSMITTING TO ATELIER...";

      // Save local cache so tracking works immediately even before backend sync
      cacheOrderLocally(orderPayload);

      if (isAppsScriptConfigured()) {
        try {
          await fetch(ACTUS_CONFIG.OPERATIONS.APPS_SCRIPT_URL, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(orderPayload)
          });
        } catch (err) {
          console.warn("Apps Script sync deferred:", err);
        }
      }

      // Clear bag & display Order Confirmed screen
      STATE.bag = [];
      saveBagToStorage();

      document.getElementById("bagItemsContainer").innerHTML = "";
      document.getElementById("checkoutSection").hidden = true;
      const confirmedPanel = document.getElementById("orderConfirmedPanel");
      confirmedPanel.hidden = false;

      document.getElementById("confirmedOrderId").textContent = orderId;
      document.getElementById("confirmedTrackLink").href = `track.html?orderId=${encodeURIComponent(orderId)}`;

      const waText =
        summary.paymentMode === "UPI_PREPAID"
          ? `Hello ACTUS-X Atelier,\nI have placed Prepaid UPI Order *${orderId}*.\n• Items: ${itemsText}\n• Paid: ${formatINR(summary.total)}\n• UPI UTR: ${utr}\n• Pincode: ${pincode}\nPlease verify and share my batch & AWB tracking.`
          : `Hello ACTUS-X Atelier,\nPlease confirm my Cash on Delivery (COD) Order *${orderId}*.\n• Items: ${itemsText}\n• Payable on Delivery: ${formatINR(summary.total)}\n• Address: ${address} (${pincode})\nI confirm readiness to receive this dispatch.`;

      document.getElementById("confirmWhatsappBtn").href = `https://wa.me/${ACTUS_CONFIG.OPERATIONS.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        waText
      )}`;

      submitBtn.disabled = false;
      submitBtn.textContent = "REGISTER ORDER WITH ATELIER";
    });
  }

  function cacheOrderLocally(order) {
    try {
      const existing = JSON.parse(localStorage.getItem("actusx_local_orders") || "{}");
      existing[order.orderId] = order;
      localStorage.setItem("actusx_local_orders", JSON.stringify(existing));
    } catch {}
  }

  /* ========================================================================
     8. BATCH VERIFICATION & FOOTER MODALS
     ======================================================================== */
  function initBatchVerifier() {
    const form = document.getElementById("batchVerifyForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = document.getElementById("batchCodeInput").value.trim().toUpperCase();
      const card = document.getElementById("batchResultCard");
      const batch = STATE.batches[raw];

      card.hidden = false;
      if (!batch) {
        card.innerHTML = `<span style="color:#FF6B6B;">UNRECOGNIZED BATCH CODE "${escapeHTML(raw)}". CHECK LASER ETCHING ON VESSEL BASE OR TRY "BATCH 01".</span>`;
        return;
      }

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <strong>CERTIFICATE: ${escapeHTML(batch.batchCode)}</strong>
          <span style="color:#6EE7B7;">● ${escapeHTML(batch.status || "VERIFIED")}</span>
        </div>
        <div style="display:grid; gap:6px; color:var(--text-muted);">
          <div><strong style="color:var(--text-primary);">MATRIX:</strong> ${escapeHTML(batch.formulation)}</div>
          <div><strong style="color:var(--text-primary);">BATCH VOLUME:</strong> ${escapeHTML(batch.batchSize)}</div>
          <div><strong style="color:var(--text-primary);">LAB QC:</strong> ${escapeHTML(batch.flashDryTest)}</div>
          <div><strong style="color:var(--text-primary);">ORIGIN:</strong> ${escapeHTML(batch.origin)}</div>
        </div>
      `;
    });

    // Footer WhatsApp & Terms Modal
    const waLink = document.getElementById("footerWhatsappLink");
    if (waLink) {
      waLink.href = `https://wa.me/${ACTUS_CONFIG.OPERATIONS.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Hello ACTUS-X Textile Labs — I need assistance with garment compatibility / vessel selection."
      )}`;
    }

    const termsModal = document.getElementById("termsModal");
    const openTerms = document.getElementById("openTermsBtn");
    const closeTerms = document.getElementById("closeTermsBtn");
    if (openTerms && termsModal) {
      openTerms.addEventListener("click", () => (termsModal.hidden = false));
      closeTerms.addEventListener("click", () => (termsModal.hidden = true));
      termsModal.addEventListener("click", (e) => {
        if (e.target === termsModal) termsModal.hidden = true;
      });
    }
  }

  /* ========================================================================
     9. LIVE ORDER TRACKING PORTAL (track.html)
     ======================================================================== */
  function initTrackingPage() {
    const form = document.getElementById("trackOrderForm");
    if (!form) return;

    const input = document.getElementById("trackOrderInput");
    const params = new URLSearchParams(window.location.search);
    const prefillId = params.get("orderId");
    if (prefillId) {
      input.value = prefillId.toUpperCase();
      lookupOrder(prefillId.toUpperCase());
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const orderId = input.value.trim().toUpperCase();
      if (orderId) lookupOrder(orderId);
    });
  }

  async function lookupOrder(orderId) {
    const errorBox = document.getElementById("trackError");
    const resultSection = document.getElementById("trackResultSection");
    const btn = document.getElementById("trackSubmitBtn");

    errorBox.hidden = true;
    btn.disabled = true;
    btn.textContent = "QUERYING TELEMETRY...";

    let orderData = null;

    if (isAppsScriptConfigured()) {
      try {
        const res = await fetch(
          `${ACTUS_CONFIG.OPERATIONS.APPS_SCRIPT_URL}?action=track&orderId=${encodeURIComponent(orderId)}`
        );
        const json = await res.json();
        if (json && json.ok && json.order) {
          orderData = json.order;
        }
      } catch (err) {
        console.warn("Remote track fallback:", err);
      }
    }

    // Fallback to local browser order cache if offline or unconfigured
    if (!orderData) {
      try {
        const local = JSON.parse(localStorage.getItem("actusx_local_orders") || "{}");
        if (local[orderId]) orderData = local[orderId];
      } catch {}
    }

    btn.disabled = false;
    btn.textContent = "LOCATE DISPATCH";

    if (!orderData) {
      resultSection.hidden = true;
      errorBox.textContent = `No order found matching "${orderId}". Verify your ACTX-XXXX reference ID from your WhatsApp confirmation.`;
      errorBox.hidden = false;
      return;
    }

    resultSection.hidden = false;
    document.getElementById("trkOrderId").textContent = orderData.orderId;
    document.getElementById("trkBatch").textContent = orderData.batchNumber || "BATCH 01";
    document.getElementById("trkPaymentStatus").textContent = `${orderData.paymentMode || "UPI"} // ${
      orderData.verificationStatus || "UNVERIFIED"
    }`;
    document.getElementById("trkUpdated").textContent = orderData.updatedAt
      ? new Date(orderData.updatedAt).toLocaleString("en-IN")
      : "JUST NOW";

    const courierBox = document.getElementById("trkCourierBox");
    if (orderData.courierName || orderData.awbUrl) {
      courierBox.hidden = false;
      document.getElementById("trkCourierName").textContent = orderData.courierName || "ASSIGNED COURIER";
      const awbLink = document.getElementById("trkAwbLink");
      awbLink.href = orderData.awbUrl || "#";
      awbLink.style.display = orderData.awbUrl ? "inline-flex" : "none";
    } else {
      courierBox.hidden = true;
    }

    const stageIndex = ACTUS_CONFIG.ORDER_STAGES.indexOf(orderData.stage);
    const activeIdx = stageIndex >= 0 ? stageIndex : 0;

    document.querySelectorAll("#stageTimeline .stage-item").forEach((el, idx) => {
      el.classList.toggle("is-completed", idx < activeIdx);
      el.classList.toggle("is-current", idx === activeIdx);
    });
  }

  /* ========================================================================
     10. PARTNER OPERATOR CONSOLE (admin.html — KEY AUTHENTICATED)
     ======================================================================== */
  function initAdminPage() {
    const loginForm = document.getElementById("operatorLoginForm");
    if (!loginForm) return;

    if (STATE.operator.key) {
      authenticateOperator(STATE.operator.key, true);
    }

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const key = document.getElementById("operatorKeyInput").value.trim();
      if (key) authenticateOperator(key, false);
    });

    document.getElementById("operatorLogoutBtn").addEventListener("click", () => {
      sessionStorage.removeItem("actusx_operator_key");
      sessionStorage.removeItem("actusx_operator_name");
      sessionStorage.removeItem("actusx_operator_role");
      window.location.reload();
    });

    // Admin Sub-tabs
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const target = btn.dataset.adminTab;
        document.getElementById("adminTabOrders").hidden = target !== "orders";
        document.getElementById("adminTabCatalog").hidden = target !== "catalog";
        document.getElementById("adminTabBatches").hidden = target !== "batches";
      });
    });

    // Order Filters
    document.querySelectorAll("#orderFilterPills .diag-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll("#orderFilterPills .diag-pill").forEach((p) => p.classList.remove("is-selected"));
        pill.classList.add("is-selected");
        STATE.operator.filter = pill.dataset.filter;
        renderAdminOrders();
      });
    });

    document.getElementById("refreshOrdersBtn").addEventListener("click", () => {
      authenticateOperator(STATE.operator.key, false);
    });

    // Add New SKU button
    document.getElementById("addNewSkuBtn").addEventListener("click", () => {
      const nextNum = STATE.catalog.length + 1;
      STATE.catalog.push({
        id: `ACTX-SKU-${Date.now().toString().slice(-4)}`,
        skuCode: `AX-0${nextNum}`,
        name: "New Garment Care Vessel",
        volume: "100ml Vessel",
        price: 1299,
        badge: "NEW RELEASE",
        active: true,
        image: "/assets/sku-kit-1399.webp",
        refreshes: "200+ applications",
        profile: "Smoked Vetiver & Mineral Amber",
        compatibility: ["Raw Silk", "Bespoke Wool"],
        summary: "Calibrated D5-Silicone Garment Care Utility vessel."
      });
      renderAdminCatalogEditor();
    });

    // Save Catalog Changes
    document.getElementById("saveCatalogBtn").addEventListener("click", saveCatalogFromAdmin);

    // Register New Batch
    document.getElementById("adminBatchForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const batch = {
        batchCode: document.getElementById("newBatchCode").value.trim().toUpperCase(),
        formulation: document.getElementById("newBatchFormulation").value.trim(),
        batchSize: document.getElementById("newBatchSize").value.trim(),
        origin: document.getElementById("newBatchOrigin").value.trim(),
        flashDryTest: document.getElementById("newBatchFlashTest").value.trim(),
        zariTarnishTest: "0.00% Metallic Oxidation — PASS",
        status: "RELEASED — QUALITY VERIFIED"
      };

      STATE.batches[batch.batchCode] = batch;
      renderAdminBatches();

      if (isAppsScriptConfigured()) {
        await postOperatorAction({ action: "saveBatch", batch });
      }
      showAdminToast(`Batch ${batch.batchCode} published to live storefront verifier.`);
      e.target.reset();
    });
  }

  async function postOperatorAction(payload) {
    const res = await fetch(ACTUS_CONFIG.OPERATIONS.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        ...payload,
        operatorKey: STATE.operator.key
      })
    });
    return res.json();
  }

  async function authenticateOperator(key, silent) {
    const errBox = document.getElementById("operatorAuthError");
    const loginBtn = document.getElementById("operatorLoginBtn");
    errBox.hidden = true;
    if (!silent) {
      loginBtn.disabled = true;
      loginBtn.textContent = "VERIFYING PARTNER KEY...";
    }

    let authResult = null;

    if (isAppsScriptConfigured()) {
      try {
        STATE.operator.key = key;
        authResult = await postOperatorAction({ action: "operatorDashboard" });
      } catch (err) {
        authResult = { ok: false, error: "Network error reaching Google Apps Script." };
      }
    } else {
      // Local demo mode fallback before Apps Script URL is connected
      const localOrders = Object.values(JSON.parse(localStorage.getItem("actusx_local_orders") || "{}"));
      authResult = {
        ok: true,
        partnerName: "LOCAL PREVIEW PARTNER",
        role: "MASTER",
        orders: localOrders,
        catalog: STATE.catalog,
        batches: STATE.batches
      };
    }

    loginBtn.disabled = false;
    loginBtn.textContent = "AUTHENTICATE KEY →";

    if (!authResult || !authResult.ok) {
      STATE.operator.key = "";
      sessionStorage.removeItem("actusx_operator_key");
      errBox.textContent = (authResult && authResult.error) || "Invalid Partner Operator Key.";
      errBox.hidden = false;
      return;
    }

    STATE.operator.key = key;
    STATE.operator.partnerName = authResult.partnerName || "PARTNER";
    STATE.operator.role = authResult.role || "MASTER";
    STATE.operator.orders = Array.isArray(authResult.orders) ? authResult.orders : [];
    if (Array.isArray(authResult.catalog) && authResult.catalog.length > 0) {
      STATE.catalog = authResult.catalog;
    }
    if (authResult.batches && Object.keys(authResult.batches).length > 0) {
      STATE.batches = { ...STATE.batches, ...authResult.batches };
    }

    sessionStorage.setItem("actusx_operator_key", key);
    sessionStorage.setItem("actusx_operator_name", STATE.operator.partnerName);
    sessionStorage.setItem("actusx_operator_role", STATE.operator.role);

    document.getElementById("operatorGate").hidden = true;
    document.getElementById("operatorWorkspace").hidden = false;
    document.getElementById("operatorLogoutBtn").hidden = false;
    document.getElementById("operatorIdentityBadge").textContent =
      `KEY VERIFIED // ${STATE.operator.partnerName} (${STATE.operator.role})`;

    renderAdminOrders();
    renderAdminCatalogEditor();
    renderAdminBatches();
  }

  function showAdminToast(msg) {
    const toast = document.getElementById("adminToast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    setTimeout(() => (toast.hidden = true), 4500);
  }

  function renderAdminOrders() {
    const list = document.getElementById("adminOrdersList");
    const countEl = document.getElementById("adminOrderCount");
    if (!list) return;

    const orders = STATE.operator.orders;
    countEl.textContent = String(orders.length);

    const filtered = orders.filter((o) => {
      if (STATE.operator.filter === "UNVERIFIED") return o.verificationStatus !== "VERIFIED";
      if (STATE.operator.filter === "ACTIVE") return o.stage !== ACTUS_CONFIG.ORDER_STAGES[4];
      if (STATE.operator.filter === "DELIVERED") return o.stage === ACTUS_CONFIG.ORDER_STAGES[4];
      return true;
    });

    if (filtered.length === 0) {
      list.innerHTML = `<div class="dossier-card"><p style="color:var(--text-muted);">No orders in this filter view.</p></div>`;
      return;
    }

    list.innerHTML = filtered
      .map((order) => {
        const stageOptions = ACTUS_CONFIG.ORDER_STAGES.map(
          (st) => `<option value="${escapeHTML(st)}" ${order.stage === st ? "selected" : ""}>${escapeHTML(st)}</option>`
        ).join("");

        const waCustomerMsg = `ACTUS-X Textile Labs Update — Order *${order.orderId}*\n• Status: *${order.stage}*\n• Batch: ${
          order.batchNumber || "BATCH 01"
        }${order.courierName ? `\n• Courier: ${order.courierName}` : ""}${
          order.awbUrl ? `\n• Track AWB: ${order.awbUrl}` : ""
        }\nLive Portal: ${ACTUS_CONFIG.BRAND.DOMAIN}/track.html?orderId=${order.orderId}`;

        return `
        <article class="order-admin-card" data-order-card="${escapeHTML(order.orderId)}">
          <div class="order-admin-card__head">
            <div>
              <strong style="font-family:var(--font-mono); font-size:1.1rem;">${escapeHTML(order.orderId)}</strong>
              <span class="mono-pill" style="margin-left:8px;">${escapeHTML(order.paymentMode)}</span>
              <span class="mono-pill" style="margin-left:6px; color:${
                order.verificationStatus === "VERIFIED" ? "#6EE7B7" : "#FF6B6B"
              };">${escapeHTML(order.verificationStatus || "UNVERIFIED")}</span>
            </div>
            <div style="font-family:var(--font-mono); font-size:1.05rem; font-weight:600;">
              ${formatINR(order.totalAmount)}
            </div>
          </div>

          <div class="order-admin-card__grid">
            <div style="font-size:0.86rem; display:flex; flex-direction:column; gap:6px;">
              <div><strong>CUSTOMER:</strong> ${escapeHTML(order.customerName)} (+91 ${escapeHTML(order.phone)})</div>
              <div><strong>ADDRESS:</strong> ${escapeHTML(order.address)} — <strong>${escapeHTML(order.pincode)}</strong></div>
              <div><strong>VESSELS:</strong> ${escapeHTML(order.items)}</div>
              <div><strong>UTR / REF:</strong> <code>${escapeHTML(order.utrNumber || "—")}</code></div>
              <div style="margin-top:8px;">
                <a href="https://wa.me/91${escapeHTML(order.phone)}?text=${encodeURIComponent(
          waCustomerMsg
        )}" target="_blank" rel="noopener" class="btn btn--ghost">
                  NOTIFY CUSTOMER ON WHATSAPP ↗
                </a>
              </div>
            </div>

            <div>
              <div class="admin-controls-grid">
                <div>
                  <label class="field-label">SETTLEMENT VERIFICATION</label>
                  <select class="text-input" data-field="verificationStatus">
                    <option value="UNVERIFIED" ${order.verificationStatus !== "VERIFIED" ? "selected" : ""}>UNVERIFIED</option>
                    <option value="VERIFIED" ${order.verificationStatus === "VERIFIED" ? "selected" : ""}>VERIFIED ✓</option>
                    <option value="REJECTED" ${order.verificationStatus === "REJECTED" ? "selected" : ""}>UTR INVALID / HOLD</option>
                  </select>
                </div>

                <div>
                  <label class="field-label">5-STAGE DELIVERY PIPELINE</label>
                  <select class="text-input" data-field="stage">${stageOptions}</select>
                </div>

                <div>
                  <label class="field-label">BATCH CODE</label>
                  <input type="text" class="text-input" data-field="batchNumber" value="${escapeHTML(
                    order.batchNumber || "BATCH 01"
                  )}" />
                </div>

                <div>
                  <label class="field-label">COURIER NAME</label>
                  <input type="text" class="text-input" data-field="courierName" placeholder="e.g., BlueDart / Delhivery" value="${escapeHTML(
                    order.courierName || ""
                  )}" />
                </div>
              </div>

              <div class="form-row" style="margin-top:10px;">
                <label class="field-label">AWB TRACKING URL</label>
                <input type="url" class="text-input" data-field="awbUrl" placeholder="https://..." value="${escapeHTML(
                  order.awbUrl || ""
                )}" />
              </div>

              <button type="button" class="btn btn--primary btn--full" data-save-order="${escapeHTML(order.orderId)}">
                SAVE &amp; PUSH LIVE TRACKING UPDATE
              </button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");

    // Bind Save Order Handlers
    list.querySelectorAll("[data-save-order]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const orderId = btn.dataset.saveOrder;
        const card = list.querySelector(`[data-order-card="${orderId}"]`);
        const updates = {
          orderId,
          verificationStatus: card.querySelector('[data-field="verificationStatus"]').value,
          stage: card.querySelector('[data-field="stage"]').value,
          batchNumber: card.querySelector('[data-field="batchNumber"]').value.trim().toUpperCase(),
          courierName: card.querySelector('[data-field="courierName"]').value.trim(),
          awbUrl: card.querySelector('[data-field="awbUrl"]').value.trim(),
          updatedAt: new Date().toISOString()
        };

        btn.disabled = true;
        btn.textContent = "UPDATING...";

        const idx = STATE.operator.orders.findIndex((o) => o.orderId === orderId);
        if (idx >= 0) {
          STATE.operator.orders[idx] = { ...STATE.operator.orders[idx], ...updates };
          cacheOrderLocally(STATE.operator.orders[idx]);
        }

        if (isAppsScriptConfigured()) {
          await postOperatorAction({ action: "updateOrder", updates });
        }

        btn.disabled = false;
        btn.textContent = "SAVE & PUSH LIVE TRACKING UPDATE";
        showAdminToast(`Order ${orderId} updated to "${updates.stage}" by ${STATE.operator.partnerName}.`);
        renderAdminOrders();
      });
    });
  }

  function renderAdminCatalogEditor() {
    const container = document.getElementById("adminCatalogEditor");
    if (!container) return;

    container.innerHTML = STATE.catalog
      .map(
        (sku, idx) => `
      <div class="catalog-edit-card" data-sku-idx="${idx}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <span class="mono-kicker" style="margin:0;">${escapeHTML(sku.id)}</span>
          <label style="font-family:var(--font-mono); font-size:0.74rem; display:flex; align-items:center; gap:6px;">
            <input type="checkbox" data-cat="active" ${sku.active !== false ? "checked" : ""} /> ACTIVE ON STOREFRONT
          </label>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VESSEL NAME</label>
            <input type="text" class="text-input" data-cat="name" value="${escapeHTML(sku.name)}" />
          </div>
          <div>
            <label class="field-label">PRICE (₹ INR)</label>
            <input type="number" class="text-input" data-cat="price" value="${Number(sku.price)}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VOLUME SPECIFICATION</label>
            <input type="text" class="text-input" data-cat="volume" value="${escapeHTML(sku.volume)}" />
          </div>
          <div>
            <label class="field-label">TAG BADGE</label>
            <input type="text" class="text-input" data-cat="badge" value="${escapeHTML(sku.badge || "")}" />
          </div>
        </div>

        <div class="form-row">
          <label class="field-label">AROMATIC FIBER PROFILE</label>
          <input type="text" class="text-input" data-cat="profile" value="${escapeHTML(sku.profile)}" />
        </div>

        <div class="form-row">
          <label class="field-label">IMAGE ASSET PATH</label>
          <input type="text" class="text-input" data-cat="image" value="${escapeHTML(sku.image)}" />
        </div>
      </div>
    `
      )
      .join("");
  }

  async function saveCatalogFromAdmin() {
    const cards = document.querySelectorAll("#adminCatalogEditor .catalog-edit-card");
    const updatedCatalog = [];

    cards.forEach((card, idx) => {
      const base = STATE.catalog[idx];
      updatedCatalog.push({
        ...base,
        active: card.querySelector('[data-cat="active"]').checked,
        name: card.querySelector('[data-cat="name"]').value.trim(),
        price: Number(card.querySelector('[data-cat="price"]').value) || base.price,
        volume: card.querySelector('[data-cat="volume"]').value.trim(),
        badge: card.querySelector('[data-cat="badge"]').value.trim(),
        profile: card.querySelector('[data-cat="profile"]').value.trim(),
        image: card.querySelector('[data-cat="image"]').value.trim()
      });
    });

    STATE.catalog = updatedCatalog;
    const btn = document.getElementById("saveCatalogBtn");
    btn.disabled = true;
    btn.textContent = "DEPLOYING TO SHEETS...";

    if (isAppsScriptConfigured()) {
      const res = await postOperatorAction({
        action: "saveCatalog",
        catalog: updatedCatalog
      });
      if (!res.ok) {
        showAdminToast(res.error || "Permission denied: MASTER key required to edit catalog.");
        btn.disabled = false;
        btn.textContent = "DEPLOY CATALOG CHANGES";
        return;
      }
    }

    btn.disabled = false;
    btn.textContent = "DEPLOY CATALOG CHANGES";
    showAdminToast(`Live catalog & prices updated by ${STATE.operator.partnerName}.`);
  }

  function renderAdminBatches() {
    const list = document.getElementById("adminBatchesList");
    if (!list) return;
    list.innerHTML = Object.values(STATE.batches)
      .map(
        (b) => `
      <div class="batch-mini-item">
        <strong>${escapeHTML(b.batchCode)}</strong> — ${escapeHTML(b.batchSize)}<br/>
        <span style="color:var(--text-muted);">${escapeHTML(b.formulation)}</span>
      </div>
    `
      )
      .join("");
  }

  /* ========================================================================
     11. GLOBAL DELEGATED EVENT LISTENERS & BOOTSTRAP
     ======================================================================== */
  document.addEventListener("click", (e) => {
    const pdpTrigger = e.target.closest("[data-open-pdp]");
    if (pdpTrigger) {
      openProductDrawer(pdpTrigger.dataset.openPdp);
      return;
    }

    const addTrigger = e.target.closest("[data-add-sku]");
    if (addTrigger) {
      addToBag(addTrigger.dataset.addSku);
      openBagDrawer();
      return;
    }

    const qtyBtn = e.target.closest("[data-qty-delta]");
    if (qtyBtn) {
      updateBagQty(qtyBtn.dataset.skuId, parseInt(qtyBtn.dataset.qtyDelta, 10));
      return;
    }

    if (e.target.closest("[data-close-drawer]") || e.target.id === "drawerBackdrop") {
      closeAllDrawers();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDrawers();
  });

  document.addEventListener("DOMContentLoaded", () => {
    const openBagBtn = document.getElementById("openBagBtn");
    if (openBagBtn) openBagBtn.addEventListener("click", openBagDrawer);

    updateHeaderBagCount();
    setupAssetFallbacks();

    const page = document.body.dataset.page;
    if (page === "storefront") {
      initPreloader();
      renderVesselGrid();
      initRadiatorSimulator();
      initUtilityTabs();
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
