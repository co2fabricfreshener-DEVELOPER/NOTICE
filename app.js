/**
 * NOTICE — MULTI-PAGE LUXURY STOREFRONT, MOOD CALIBRATOR, AI CONCIERGE & ADMIN ENGINE
 * Pure Vanilla JS | Zero Dependencies
 */

(function () {
  "use strict";

  const CFG = window.NOTICE_CONFIG;

  const STATE = {
    brand: { ...CFG.BRAND },
    ops: { ...CFG.OPERATIONS },
    sizes: [...CFG.DEFAULT_SIZES],
    creations: [...CFG.DEFAULT_CREATIONS],
    batches: { ...CFG.DEFAULT_BATCHES },
    calibrator: {
      date: 65,
      party: 40,
      mood: 55,
      fabric: "Evening Velvet / Wool",
      matchedCreationId: "velours-noir",
      matchedSizeId: "SIZE-30ML"
    },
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

  function getCreationSizePrice(creation, sizeObj) {
    if (creation && creation.sizeOverrides && creation.sizeOverrides[sizeObj.id] != null) {
      const overrideVal = Number(creation.sizeOverrides[sizeObj.id]);
      if (!Number.isNaN(overrideVal) && overrideVal > 0) return overrideVal;
    }
    return Number(sizeObj.price);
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

      const bottleImages = imageFiles.filter(
        (p) => p !== stickerMatch && p !== logoMatch && !p.toLowerCase().includes("qr")
      );
      if (bottleImages.length > 0) {
        STATE.creations.forEach((cr, i) => {
          if (cr.image.startsWith("./assets/sku-") && bottleImages[i]) {
            cr.image = bottleImages[i];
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

    const marquee = document.getElementById("editorialMarquee");
    if (marquee) {
      const items = STATE.brand.MARQUEE_ITEMS || CFG.BRAND.MARQUEE_ITEMS;
      const repeated = [...items, ...items, ...items];
      marquee.innerHTML = repeated.map((t) => `<span>✦ ${esc(t)}</span>`).join("");
    }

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
        if (stage) {
          heroImg.remove();
          stage.insertAdjacentHTML("afterbegin", createLuxuryFlaconHTML("NOTICE // CLEAR PERFUME-GRADE SOLVENT", "#152645"));
        }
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
        if (Array.isArray(data.sizes) && data.sizes.length > 0) {
          STATE.sizes = data.sizes.filter((s) => s.active !== false);
        }
        if (Array.isArray(data.creations) && data.creations.length > 0) {
          STATE.creations = data.creations.filter((c) => c.active !== false);
        }
        if (data.batches) {
          STATE.batches = { ...STATE.batches, ...data.batches };
        }
        if (document.body.dataset.page === "storefront") {
          renderCreationsGrid();
          updateMoodCalibrator();
        } else if (document.body.dataset.page === "product") {
          renderProductPage();
        }
      }
    } catch {}
  }

  /* ========================================================================
     VOLUMETRIC LIGHT RAYS & GOLD MICRO-MIST CANVAS (HERO BACKGROUND)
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

    const motes = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.0005,
      vy: -0.0002 - Math.random() * 0.0006,
      alpha: 0.18 + Math.random() * 0.55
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

      // Volumetric atelier light beams
      const grad = ctx.createLinearGradient(w * 0.65, 0, w * 0.35, h);
      grad.addColorStop(0, "rgba(200, 169, 106, 0.09)");
      grad.addColorStop(1, "rgba(200, 169, 106, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.55, 0);
      ctx.lineTo(w * 0.95, 0);
      ctx.lineTo(w * 0.65, h);
      ctx.lineTo(w * 0.25, h);
      ctx.closePath();
      ctx.fill();

      // Golden silk wave threads
      ctx.strokeStyle = "rgba(200, 169, 106, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 36) {
          const y = h * (0.2 + i * 0.13) + Math.sin(x * 0.003 + t + i) * 32;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Floating atomized gold mist particles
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
        if (dist < 150 && dist > 0) {
          px += (dx / dist) * (150 - dist) * 0.2;
          py += (dy / dist) * (150 - dist) * 0.2;
        }

        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(228, 202, 142, ${m.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(render);
    }

    render();
  }

  /* ========================================================================
     PAGE 1: THE 4 CREATIONS GRID (CLICKS THROUGH TO product.html?id=...)
     ======================================================================== */
  function renderCreationsGrid() {
    const grid = document.getElementById("creationsGrid");
    if (!grid) return;

    const activeSizes = STATE.sizes.filter((s) => s.active !== false);

    grid.innerHTML = STATE.creations
      .map((cr) => {
        const prices = activeSizes.map((s) => getCreationSizePrice(cr, s));
        const minPrice = prices.length ? Math.min(...prices) : 499;
        const sizeLabelsHTML = activeSizes
          .map((s) => `<span class="size-pill-mini">${esc(s.label)}</span>`)
          .join("");

        return `
        <article class="creation-card reveal-up is-visible">
          <a href="product.html?id=${encodeURIComponent(cr.id)}" class="creation-card__media" aria-label="Explore ${esc(cr.name)} sizes">
            ${cr.badge ? `<span class="sku-badge">${esc(cr.badge)}</span>` : ""}
            <img data-cr-img="${esc(cr.id)}" alt="${esc(cr.name)}" style="display:none;" />
            <div class="sku-sticker-badge" title="${esc(cr.name)} Edition Sticker">
              <img data-cr-sticker="${esc(cr.id)}" alt="${esc(cr.name)} Sticker" style="display:none;" />
            </div>
          </a>

          <div class="creation-card__body">
            <div>
              <div class="creation-card__top">
                <div>
                  <span class="mono-label" style="color:var(--gold-foil); margin-bottom:2px;">${esc(cr.code)}</span>
                  <h3 class="creation-card__title">
                    <a href="product.html?id=${encodeURIComponent(cr.id)}">${esc(cr.name)}</a>
                  </h3>
                </div>
                <span class="creation-card__price">FROM ${formatINR(minPrice)}</span>
              </div>
              <p style="font-size:0.86rem; color:var(--text-muted); margin-top:6px;">${esc(cr.subtitle)}</p>
            </div>

            <div class="creation-card__notes" style="border-left-color:${esc(cr.jewelHex || "#C8A96A")};">
              <span class="mono-label">IDEAL TEXTILE PAIRING</span>
              ${esc(cr.idealFor)}
            </div>

            <div>
              <span class="mono-label">AVAILABLE SIZES INSIDE</span>
              <div class="size-pills-preview">${sizeLabelsHTML}</div>
            </div>

            <div class="vessel-card__warn">▲ ${esc(STATE.brand.NOTICE_TEXT)}</div>

            <a href="product.html?id=${encodeURIComponent(cr.id)}" class="btn btn--gold btn--full" style="margin-top:auto;">
              SELECT SIZE (${activeSizes.map((s) => s.label).join(" • ")}) →
            </a>
          </div>
        </article>
      `;
      })
      .join("");

    STATE.creations.forEach((cr) => {
      const img = grid.querySelector(`[data-cr-img="${cr.id}"]`);
      loadSmartImage(img, cr.image, () => {
        const media = img.parentElement;
        img.remove();
        media.insertAdjacentHTML("afterbegin", createLuxuryFlaconHTML(`NOTICE // ${cr.name}`, cr.jewelHex));
      });

      const stk = grid.querySelector(`[data-cr-sticker="${cr.id}"]`);
      loadSmartImage(stk, cr.stickerImage || STATE.brand.NOTICE_STICKER_IMAGE, () => {
        if (stk && stk.parentElement) stk.parentElement.style.display = "none";
      });
    });
  }

  /* ========================================================================
     INTERACTIVE DATE, AFTER-PARTY & MOOD CALIBRATOR
     ======================================================================== */
  function initMoodCalibrator() {
    const dateSlider = document.getElementById("dateMeterSlider");
    const partySlider = document.getElementById("partyMeterSlider");
    const moodSlider = document.getElementById("moodMeterSlider");
    if (!dateSlider || !partySlider || !moodSlider) return;

    dateSlider.addEventListener("input", (e) => {
      STATE.calibrator.date = parseInt(e.target.value, 10);
      updateMoodCalibrator();
    });
    partySlider.addEventListener("input", (e) => {
      STATE.calibrator.party = parseInt(e.target.value, 10);
      updateMoodCalibrator();
    });
    moodSlider.addEventListener("input", (e) => {
      STATE.calibrator.mood = parseInt(e.target.value, 10);
      updateMoodCalibrator();
    });

    document.querySelectorAll("#fabricChipsRow .fabric-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("#fabricChipsRow .fabric-chip").forEach((c) => c.classList.remove("is-selected"));
        chip.classList.add("is-selected");
        STATE.calibrator.fabric = chip.dataset.fabric;
        updateMoodCalibrator();
      });
    });

    const quickAddBtn = document.getElementById("calQuickAddBtn");
    if (quickAddBtn) {
      quickAddBtn.addEventListener("click", () => {
        addToBag(STATE.calibrator.matchedCreationId, STATE.calibrator.matchedSizeId);
        openBagDrawer();
      });
    }

    initAuraPulseCanvas();
    updateMoodCalibrator();
  }

  function updateMoodCalibrator() {
    const { date, party, mood, fabric } = STATE.calibrator;
    const dateValEl = document.getElementById("dateMeterVal");
    if (!dateValEl) return;

    dateValEl.textContent = `${date}% — ${date < 35 ? "DAYTIME" : date < 75 ? "CANDLELIGHT" : "MIDNIGHT"}`;
    document.getElementById("partyMeterVal").textContent = `${party}% — ${party < 35 ? "SOIRÉE" : party < 75 ? "LOUNGE" : "CLUB SHIELD"}`;
    document.getElementById("moodMeterVal").textContent = `${mood}% — ${mood < 35 ? "QUIET" : mood < 75 ? "MAGNETIC" : "COMMANDING"}`;

    // Match creation based on Date, Party, Mood & Fabric
    let targetId = "velours-noir";
    if (party >= 65) {
      targetId = "ambre-rouge";
    } else if (fabric.includes("Heirloom") || mood >= 78) {
      targetId = "bois-fumee";
    } else if (date >= 55) {
      targetId = "velours-noir";
    } else {
      targetId = "soleil-dor";
    }

    const matchedCreation = STATE.creations.find((c) => c.id === targetId) || STATE.creations[0];
    if (!matchedCreation) return;

    // Match ideal size based on intensity
    let idealSizeId = "SIZE-30ML";
    if (party >= 75 || mood >= 80) idealSizeId = "SIZE-250ML";
    else if (date < 30 && party < 30) idealSizeId = "SIZE-10ML";
    const matchedSize = STATE.sizes.find((s) => s.id === idealSizeId) || STATE.sizes[0];

    STATE.calibrator.matchedCreationId = matchedCreation.id;
    STATE.calibrator.matchedSizeId = matchedSize.id;

    const stage = document.getElementById("calibratorOutputStage");
    stage.style.backgroundColor = matchedCreation.jewelHex || "#152645";

    document.getElementById("calMatchBadge").textContent = `${matchedCreation.code} // CALIBRATED MATCH`;
    document.getElementById("calCreationTitle").textContent = matchedCreation.name;
    document.getElementById("calRationale").textContent =
      `Calibrated for ${fabric} at ${date}% Date / ${party}% After-Party intensity. Clear Perfume-Grade Solvent bonds to weave fibers within 60 seconds.`;

    const pumps = Math.max(2, Math.round((mood + party) / 35) + 2);
    document.getElementById("calPumps").textContent = `${pumps} PASSES`;
    document.getElementById("calIdealSize").textContent = matchedSize.label;

    document.getElementById("calOpenCreationLink").href = `product.html?id=${encodeURIComponent(matchedCreation.id)}`;
    document.getElementById("calQuickAddBtn").textContent = `ADD ${matchedSize.label} (${formatINR(
      getCreationSizePrice(matchedCreation, matchedSize)
    )})`;
  }

  function initAuraPulseCanvas() {
    const canvas = document.getElementById("auraPulseCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    let phase = 0;
    function draw() {
      phase += 0.03;
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;
      const intensity = (STATE.calibrator.date + STATE.calibrator.party + STATE.calibrator.mood) / 300;

      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const rings = 4;

      for (let i = 0; i < rings; i++) {
        const radius = 24 + i * 24 + Math.sin(phase + i) * (6 + intensity * 14);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(8, radius), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(228, 202, 142, ${0.18 + intensity * 0.35 - i * 0.05})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ========================================================================
     FLOATING AI TEXTILE CONCIERGE
     ======================================================================== */
  function initAiConcierge() {
    const fab = document.getElementById("aiConciergeFab");
    const panel = document.getElementById("aiConciergePanel");
    const closeBtn = document.getElementById("closeAiChatBtn");
    const form = document.getElementById("aiChatForm");
    const input = document.getElementById("aiChatInput");
    const messagesBox = document.getElementById("aiChatMessages");
    if (!fab || !panel) return;

    fab.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
    });
    closeBtn.addEventListener("click", () => {
      panel.hidden = true;
    });

    function appendMessage(html, isUser) {
      const div = document.createElement("div");
      div.className = "ai-msg" + (isUser ? " ai-msg--user" : "");
      div.innerHTML = html;
      messagesBox.appendChild(div);
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    function respondToQuery(rawQ) {
      const q = rawQ.toLowerCase();
      let reply = "";

      if (q.includes("date")) {
        reply = `For a <strong>Date Night</strong>, select <strong>Velours Noir</strong> (Midnight Cedar, Smoked Vetiver & Black Iris). Apply 3–4 passes at 35 cm onto your jacket or collar 15 minutes before leaving.<br/><a href="product.html?id=velours-noir" style="color:var(--gold-foil); text-decoration:underline; display:inline-block; margin-top:6px;">Open Velours Noir (10ml – 1L) →</a>`;
      } else if (q.includes("party") || q.includes("smoke") || q.includes("club")) {
        reply = `For <strong>After-Party & Smoke Neutralization</strong>, choose <strong>Ambre Rouge</strong> (Kashmiri Saffron & Warm Labdanum). Its Clear Perfume-Grade Solvent lifts lounge odors in 60 seconds with 0% water.<br/><a href="product.html?id=ambre-rouge" style="color:var(--gold-foil); text-decoration:underline; display:inline-block; margin-top:6px;">Open Ambre Rouge (10ml – 1L) →</a>`;
      } else if (q.includes("wedding") || q.includes("zari") || q.includes("silk") || q.includes("sherwani")) {
        reply = `All NOTICE creations contain <strong>0% Water</strong>, ensuring <strong>0% Zari Tarnish</strong> on gold embroidery and raw silk. <strong>Soleil d'Or</strong> or <strong>Bois Fumée</strong> are ideal for ceremonial wear.<br/><a href="product.html?id=soleil-dor" style="color:var(--gold-foil); text-decoration:underline; display:inline-block; margin-top:6px;">Open Soleil d'Or →</a>`;
      } else if (q.includes("size") || q.includes("10ml") || q.includes("30ml") || q.includes("250ml") || q.includes("litre")) {
        reply = `• <strong>10 ML (₹499):</strong> Pocket calibration flacon (45+ passes).<br/>• <strong>30 ML (₹899):</strong> Transit travel vessel (130+ passes).<br/>• <strong>250 ML (₹2,299):</strong> Master Closet Decanter (1,100+ passes).<br/>• <strong>1 LITRE (₹4,999):</strong> Atelier Reserve Refill + spout.`;
      } else {
        reply = `Every NOTICE vessel uses <strong>Clear Perfume-Grade Solvent (HSN 3307)</strong> with 0% water and a 72-Hour Fiber Bond. Try <strong>Velours Noir</strong> for evening wear or <strong>Soleil d'Or</strong> for daily tailoring.<br/><a href="product.html?id=velours-noir" style="color:var(--gold-foil); text-decoration:underline; display:inline-block; margin-top:6px;">Explore Sizes →</a>`;
      }

      appendMessage(reply, false);
    }

    document.querySelectorAll("[data-ai-q]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.dataset.aiQ;
        appendMessage(esc(q), true);
        setTimeout(() => respondToQuery(q), 220);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      appendMessage(esc(q), true);
      input.value = "";
      setTimeout(() => respondToQuery(q), 240);
    });
  }

  /* ========================================================================
     PAGE 2 (product.html) — DEDICATED CREATION & ALL SIZES MATRIX
     ======================================================================== */
  function renderProductPage() {
    const switcher = document.getElementById("pdpCreationSwitcher");
    if (!switcher) return;

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    const creation = STATE.creations.find((c) => c.id === requestedId) || STATE.creations[0];
    if (!creation) return;

    document.title = `NOTICE | ${creation.name} (10ml – 1 Litre)`;

    switcher.innerHTML = STATE.creations
      .map(
        (c) => `
      <a href="product.html?id=${encodeURIComponent(c.id)}" class="pdp-switch-pill ${c.id === creation.id ? "is-active" : ""}">
        ${esc(c.code)} — ${esc(c.name)}
      </a>
    `
      )
      .join("");

    document.getElementById("pdpEditionBadge").textContent = creation.code;
    document.getElementById("pdpCodeKicker").textContent = `${creation.code} // CLEAR PERFUME-GRADE SOLVENT`;
    document.getElementById("pdpCreationName").textContent = creation.name;
    document.getElementById("pdpCreationSubtitle").textContent = creation.subtitle;
    document.getElementById("pdpCreationSummary").textContent = creation.summary;
    document.getElementById("pdpTopNotes").textContent = creation.topNotes;
    document.getElementById("pdpHeartNotes").textContent = creation.heartNotes;
    document.getElementById("pdpBaseNotes").textContent = creation.baseNotes;

    const bottleImg = document.getElementById("pdpBottleImg");
    const galleryStage = document.getElementById("pdpGalleryStage");
    if (bottleImg) {
      loadSmartImage(bottleImg, creation.image, () => {
        bottleImg.remove();
        galleryStage.insertAdjacentHTML("afterbegin", createLuxuryFlaconHTML(`NOTICE // ${creation.name}`, creation.jewelHex));
      });
    }

    const stickerImg = document.getElementById("pdpStickerImg");
    if (stickerImg) {
      loadSmartImage(stickerImg, creation.stickerImage || STATE.brand.NOTICE_STICKER_IMAGE, () => {
        if (stickerImg.parentElement) stickerImg.parentElement.style.display = "none";
      });
    }

    // Render ALL SIZES (10 ML, 30 ML, 250 ML, 1 LITRE) inside this creation page
    const activeSizes = STATE.sizes.filter((s) => s.active !== false);
    const sizesGrid = document.getElementById("pdpSizesGrid");
    sizesGrid.innerHTML = activeSizes
      .map((sz) => {
        const price = getCreationSizePrice(creation, sz);
        return `
        <div class="size-option-card">
          <div>
            <div class="size-option-card__top">
              <span class="size-option-card__size">${esc(sz.label)}</span>
              <span class="size-option-card__price">${formatINR(price)}</span>
            </div>
            <p style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted); margin-top:4px;">${esc(sz.volumeText)}</p>
            <p style="font-family:var(--font-mono); font-size:0.66rem; color:var(--gold-foil); margin-top:4px;">${esc(sz.refreshes)} • ${esc(
          sz.badge || ""
        )}</p>
          </div>
          <button type="button" class="btn btn--gold btn--full" data-add-creation="${esc(creation.id)}" data-add-size="${esc(sz.id)}">
            ADD ${esc(sz.label)} TO BAG
          </button>
        </div>
      `;
      })
      .join("");

    document.getElementById("pdpCompatibility").innerHTML = (creation.compatibility || [])
      .map((c) => `<span class="compat-tag">${esc(c)}</span>`)
      .join("");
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

  function addToBag(creationId, sizeId) {
    const cr = STATE.creations.find((c) => c.id === creationId) || STATE.creations[0];
    const sz = STATE.sizes.find((s) => s.id === sizeId) || STATE.sizes[0];
    if (!cr || !sz) return;

    const key = `${cr.id}::${sz.id}`;
    const found = STATE.bag.find((i) => i.key === key);
    if (found) found.qty += 1;
    else STATE.bag.push({ key, creationId: cr.id, sizeId: sz.id, qty: 1 });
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
      const cr = STATE.creations.find((c) => c.id === entry.creationId);
      const sz = STATE.sizes.find((s) => s.id === entry.sizeId);
      if (cr && sz) {
        const unitPrice = getCreationSizePrice(cr, sz);
        subtotal += unitPrice * entry.qty;
        items.push({
          bagKey: entry.key,
          creationName: cr.name,
          sizeLabel: sz.label,
          volumeText: sz.volumeText,
          unitPrice,
          qty: entry.qty
        });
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
          <strong>${esc(item.creationName)} — ${esc(item.sizeLabel)}</strong>
          <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted);">${esc(item.volumeText)}</div>
          <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--gold-foil);">${formatINR(item.unitPrice)} each</div>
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
      const itemsText = summary.items.map((i) => `${i.creationName} [${i.sizeLabel}] x${i.qty}`).join(", ");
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
     ORDER TRACKING PORTAL (track.html)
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
     ENTERPRISE PARTNER ADMIN CONSOLE (admin.html)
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
        document.getElementById("adminTabCreations").hidden = tab !== "creations";
        document.getElementById("adminTabSizes").hidden = tab !== "sizes";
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

    // Add New Creation
    document.getElementById("addNewCreationBtn").addEventListener("click", () => {
      const num = STATE.creations.length + 1;
      STATE.creations.push({
        id: "edition-" + Date.now().toString().slice(-4),
        code: `EDITION NO. 0${num}`,
        name: `New Creation No. 0${num}`,
        subtitle: "Warm Woods, Resins & Mineral Amber",
        jewelHex: "#1E293B",
        badge: "NEW RELEASE",
        active: true,
        image: "./assets/sku-30ml.webp",
        stickerImage: "./assets/notice-sticker.png",
        topNotes: "Bergamot, Spiced Pepper",
        heartNotes: "Cedarwood, Vetiver",
        baseNotes: "Amber Resin, Dark Woods",
        idealFor: "Dark Couture & Structured Tailoring",
        compatibility: ["Dark Silk", "Bespoke Wool"],
        summary: "Clear Perfume-Grade Solvent Garment Care creation.",
        sizeOverrides: {}
      });
      renderAdminCreations();
      showToast("New Creation added. Edit its details and click PUBLISH ALL CHANGES LIVE.");
    });

    // Add New Size
    document.getElementById("addNewSizeBtn").addEventListener("click", () => {
      STATE.sizes.push({
        id: "SIZE-" + Date.now().toString().slice(-4),
        label: "50 ML",
        volumeText: "50ml Matte Glass Vessel",
        price: 1299,
        refreshes: "220+ calibrated passes",
        badge: "STUDIO SIZE",
        active: true
      });
      renderAdminSizes();
      renderAdminCreations();
      showToast("New Size added. Click PUBLISH ALL CHANGES LIVE to update Page 2.");
    });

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
        creations: STATE.creations,
        sizes: STATE.sizes,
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
    if (Array.isArray(result.creations) && result.creations.length > 0) STATE.creations = result.creations;
    if (Array.isArray(result.sizes) && result.sizes.length > 0) STATE.sizes = result.sizes;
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
    renderAdminCreations();
    renderAdminSizes();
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

  function renderAdminCreations() {
    const editor = document.getElementById("adminCreationsEditor");
    editor.innerHTML = STATE.creations
      .map((cr, idx) => {
        const sizePriceInputs = STATE.sizes
          .map((sz) => {
            const currentP = getCreationSizePrice(cr, sz);
            return `
            <div>
              <label class="field-label">${esc(sz.label)} PRICE (₹)</label>
              <input type="number" class="text-input" data-cr-size-price="${esc(sz.id)}" value="${currentP}" />
            </div>
          `;
          })
          .join("");

        return `
        <div class="catalog-edit-card" data-cr-idx="${idx}">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <span class="gold-kicker" style="margin:0;">${esc(cr.code)} (${esc(cr.id)})</span>
            <div style="display:flex; align-items:center; gap:10px;">
              <label style="font-family:var(--font-mono); font-size:0.7rem;">
                <input type="checkbox" data-cr="active" ${cr.active !== false ? "checked" : ""} /> VISIBLE
              </label>
              <button type="button" class="btn btn--danger" style="padding:5px 10px; font-size:0.64rem;" data-delete-cr="${idx}">DELETE</button>
            </div>
          </div>

          <div class="form-row form-row--split">
            <div>
              <label class="field-label">CREATION NAME</label>
              <input type="text" class="text-input" data-cr="name" value="${esc(cr.name)}" />
            </div>
            <div>
              <label class="field-label">JEWEL COLOR (HEX)</label>
              <input type="color" class="text-input" style="height:44px; padding:4px;" data-cr="jewelHex" value="${esc(cr.jewelHex || "#152645")}" />
            </div>
          </div>

          <div class="form-row form-row--split">
            <div>
              <label class="field-label">SUBTITLE / OLFACTORY NOTES</label>
              <input type="text" class="text-input" data-cr="subtitle" value="${esc(cr.subtitle)}" />
            </div>
            <div>
              <label class="field-label">BADGE TAG</label>
              <input type="text" class="text-input" data-cr="badge" value="${esc(cr.badge || "")}" />
            </div>
          </div>

          <div class="form-row form-row--split">
            <div>
              <label class="field-label">BOTTLE PHOTO PATH</label>
              <input type="text" class="text-input" data-cr="image" value="${esc(cr.image)}" />
            </div>
            <div>
              <label class="field-label">DEDICATED STICKER PATH</label>
              <input type="text" class="text-input" data-cr="stickerImage" value="${esc(cr.stickerImage || "")}" />
            </div>
          </div>

          <div class="form-row form-row--split">
            <div>
              <label class="field-label">IDEAL TEXTILE PAIRING</label>
              <input type="text" class="text-input" data-cr="idealFor" value="${esc(cr.idealFor)}" />
            </div>
            <div>
              <label class="field-label">SUMMARY DESCRIPTION</label>
              <input type="text" class="text-input" data-cr="summary" value="${esc(cr.summary || "")}" />
            </div>
          </div>

          <div style="margin-top:12px; padding-top:12px; border-top:1px solid var(--border-hairline);">
            <span class="mono-label">CUSTOM SIZE PRICING FOR ${esc(cr.name.toUpperCase())}</span>
            <div class="form-row--split" style="margin-top:8px;">
              ${sizePriceInputs}
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    editor.querySelectorAll("[data-delete-cr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.deleteCr, 10);
        STATE.creations.splice(idx, 1);
        renderAdminCreations();
        showToast("Creation deleted. Click PUBLISH ALL CHANGES LIVE to save.");
      });
    });
  }

  function renderAdminSizes() {
    const editor = document.getElementById("adminSizesEditor");
    editor.innerHTML = STATE.sizes
      .map(
        (sz, idx) => `
      <div class="catalog-edit-card" data-sz-idx="${idx}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <span class="gold-kicker" style="margin:0;">${esc(sz.id)}</span>
          <div style="display:flex; align-items:center; gap:10px;">
            <label style="font-family:var(--font-mono); font-size:0.7rem;">
              <input type="checkbox" data-sz="active" ${sz.active !== false ? "checked" : ""} /> ACTIVE
            </label>
            <button type="button" class="btn btn--danger" style="padding:5px 10px; font-size:0.64rem;" data-delete-sz="${idx}">DELETE</button>
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">SIZE LABEL (e.g., 10 ML / 30 ML / 250 ML / 1 LITRE)</label>
            <input type="text" class="text-input" data-sz="label" value="${esc(sz.label)}" />
          </div>
          <div>
            <label class="field-label">DEFAULT PRICE (₹)</label>
            <input type="number" class="text-input" data-sz="price" value="${Number(sz.price)}" />
          </div>
        </div>

        <div class="form-row form-row--split">
          <div>
            <label class="field-label">VOLUME DESCRIPTION</label>
            <input type="text" class="text-input" data-sz="volumeText" value="${esc(sz.volumeText)}" />
          </div>
          <div>
            <label class="field-label">PASSES / REFRESHES</label>
            <input type="text" class="text-input" data-sz="refreshes" value="${esc(sz.refreshes)}" />
          </div>
        </div>

        <div class="form-row" style="margin-bottom:0;">
          <label class="field-label">BADGE TAG</label>
          <input type="text" class="text-input" data-sz="badge" value="${esc(sz.badge || "")}" />
        </div>
      </div>
    `
      )
      .join("");

    editor.querySelectorAll("[data-delete-sz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.deleteSz, 10);
        STATE.sizes.splice(idx, 1);
        renderAdminSizes();
        renderAdminCreations();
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
      grid.innerHTML = `<p style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-muted);">Click Scan GitHub Images on your live github.io URL to browse every uploaded file.</p>`;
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
          ${STATE.creations.map((c, i) => `<option value="CR_IMG_${i}">CREATION BOTTLE: ${esc(c.name)}</option>`).join("")}
          ${STATE.creations.map((c, i) => `<option value="CR_STK_${i}">CREATION STICKER: ${esc(c.name)}</option>`).join("")}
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
        else if (target.startsWith("CR_IMG_")) {
          const i = parseInt(target.replace("CR_IMG_", ""), 10);
          const card = document.querySelector(`#adminCreationsEditor [data-cr-idx="${i}"]`);
          if (card) card.querySelector('[data-cr="image"]').value = path;
        } else if (target.startsWith("CR_STK_")) {
          const i = parseInt(target.replace("CR_STK_", ""), 10);
          const card = document.querySelector(`#adminCreationsEditor [data-cr-idx="${i}"]`);
          if (card) card.querySelector('[data-cr="stickerImage"]').value = path;
        }
        showToast(`Mapped ${path} -> ${target}. Click PUBLISH ALL CHANGES LIVE to deploy.`);
      });
    });
  }

  async function saveAllMasterChanges() {
    // 1. Collect Sizes
    const updatedSizes = [];
    document.querySelectorAll("#adminSizesEditor .catalog-edit-card").forEach((card, idx) => {
      const base = STATE.sizes[idx];
      updatedSizes.push({
        ...base,
        active: card.querySelector('[data-sz="active"]').checked,
        label: card.querySelector('[data-sz="label"]').value.trim(),
        price: Number(card.querySelector('[data-sz="price"]').value) || base.price,
        volumeText: card.querySelector('[data-sz="volumeText"]').value.trim(),
        refreshes: card.querySelector('[data-sz="refreshes"]').value.trim(),
        badge: card.querySelector('[data-sz="badge"]').value.trim()
      });
    });
    STATE.sizes = updatedSizes;

    // 2. Collect Creations + Per-Size Price Overrides
    const updatedCreations = [];
    document.querySelectorAll("#adminCreationsEditor .catalog-edit-card").forEach((card, idx) => {
      const base = STATE.creations[idx];
      const overrides = {};
      card.querySelectorAll("[data-cr-size-price]").forEach((inp) => {
        overrides[inp.dataset.crSizePrice] = Number(inp.value);
      });

      updatedCreations.push({
        ...base,
        code: `EDITION NO. 0${idx + 1}`,
        active: card.querySelector('[data-cr="active"]').checked,
        name: card.querySelector('[data-cr="name"]').value.trim(),
        jewelHex: card.querySelector('[data-cr="jewelHex"]').value,
        subtitle: card.querySelector('[data-cr="subtitle"]').value.trim(),
        badge: card.querySelector('[data-cr="badge"]').value.trim(),
        image: card.querySelector('[data-cr="image"]').value.trim(),
        stickerImage: card.querySelector('[data-cr="stickerImage"]').value.trim(),
        idealFor: card.querySelector('[data-cr="idealFor"]').value.trim(),
        summary: card.querySelector('[data-cr="summary"]').value.trim(),
        sizeOverrides: overrides
      });
    });
    STATE.creations = updatedCreations;

    // 3. Collect Storefront Segments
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
        creations: updatedCreations,
        sizes: updatedSizes,
        brand: brandUpdates
      });
      if (!res.ok) {
        showToast(res.error || "MASTER key required to publish changes.");
        return;
      }
    }

    showToast("All Creations, Sizes, Stickers, Prices & Storefront Segments published live!");
  }

  /* ========================================================================
     GLOBAL EVENTS & INITIALIZATION
     ======================================================================== */
  document.addEventListener("click", (e) => {
    const addSizeBtn = e.target.closest("[data-add-creation]");
    if (addSizeBtn) {
      addToBag(addSizeBtn.dataset.addCreation, addSizeBtn.dataset.addSize);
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
      renderCreationsGrid();
      initMoodCalibrator();
      initAiConcierge();
      initCheckout();
      initBatchVerifier();
      syncLiveStorefront();
    } else if (page === "product") {
      renderProductPage();
      initCheckout();
      syncLiveStorefront();
    } else if (page === "track") {
      initTrackingPage();
    } else if (page === "admin") {
      initAdminPage();
    }
  });
})();
