/**
 * ACTUS-X TEXTILE LABS — MASTER CONFIGURATION
 * Legal Classification: Garment Care Utility Spray (HSN 3307)
 * Formulation: 0% Water, 0% Alcohol, Pure D5-Silicone Carrier Matrix
 */

const ACTUS_CONFIG = {
  BRAND: {
    NAME: "ACTUS-X",
    LEGAL_ENTITY: "ACTUS-X Textile Labs",
    CLASSIFICATION: "Garment Care Utility Spray",
    HSN_CODE: "3307",
    ORIGIN: "India",
    DOMAIN: "https://actusx.in", // Update to your custom domain or GitHub Pages URL
    WARNING_TEXT: "INDUSTRIAL TEXTILE STRENGTH. FOR TEXTILES ONLY — KEEP OFF SKIN."
  },

  OPERATIONS: {
    // Replace with your 10-digit WhatsApp Business number prefixed with 91
    WHATSAPP_NUMBER: "7559423971",
    // Replace with your direct UPI VPA & Payee Name (zero payment gateway required)
    UPI_ID: "actusx@upi",
    UPI_PAYEE_NAME: "ACTUS-X Textile Labs",
    UPI_PREPAID_DISCOUNT: 100, // ₹100 instant priority discount on Prepaid UPI
    MIN_ORDER_VALUE: 749,      // Enforces MOV floor (no solo 10ml/30ml units)
    CURRENCY: "₹",
    // Paste your deployed Google Apps Script Web App URL (/exec) below
    APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzDuuDaeNh9XN1wIl98YOYpVtj8jKSEDvHeYFZmsoqJHpEfFzFrs38UhA51Ter8O70/exec
"
  },

  ASSETS: {
    PRELOADER_VIDEO: "/assets/preloader-wardrobe.mp4",
    HERO_VESSEL: "/assets/hero-vessel.webp",
    PROOF_VIDEO: "/assets/proof-60s.mp4",
    UPI_QR: "/assets/upi-qr.png"
  },

  // Default SKU Matrix (Automatically overridden if live Catalog rows exist in Google Sheets)
  DEFAULT_CATALOG: [
    {
      id: "ACTX-KIT-1399",
      skuCode: "AX-01",
      name: "Wardrobe Armor Kit",
      volume: "100ml Standard Vessel + 30ml Transit Armor",
      price: 1399,
      badge: "MOST SELECTED",
      active: true,
      image: "/assets/sku-kit-1399.webp",
      refreshes: "250+ garment applications",
      profile: "Smoked Vetiver, Cold Cedar & Mineral Amber",
      compatibility: ["Raw Mulberry Silk", "Zardozi & Zari Weaves", "Bespoke Wool", "Heavy Handloom Linen"],
      architecture: {
        flashDry: "Evaporates completely within 60 seconds leaving zero moisture rings or water spotting.",
        dormancy: "Remains inert inside closed wardrobes at 24°C ambient temperature without oxidation.",
        thermalRelease: "Activates at 37°C body heat for controlled 72-hour micro-diffusion."
      },
      summary: "Flagship dual-vessel system pairing the full-capacity closet atomizer with a pocket-caliber transit cylinder."
    },
    {
      id: "ACTX-TRIO-749",
      skuCode: "AX-02",
      name: "Atelier Calibration Trio",
      volume: "3 × 10ml Precision Calibration Vials",
      price: 749,
      badge: "CALIBRATION SET",
      active: true,
      image: "/assets/sku-trio-10ml.webp",
      refreshes: "65+ calibration applications",
      profile: "Vial 01: Smoked Vetiver | Vial 02: Black Cardamom & Hinoki | Vial 03: Raw Oud & Slate",
      compatibility: ["Delicate Chanderi", "Banarasi Brocade", "Cashmere & Merino", "Structured Cotton"],
      architecture: {
        flashDry: "Ultra-fine 40-micron misting valve engineered for weave-compatibility testing.",
        dormancy: "Sealed borosilicate vials preserve D5 carrier purity across variable climates.",
        thermalRelease: "Benchmark all three Aromatic Fiber Profiles across distinct fabric weights."
      },
      summary: "Three-vial diagnostic set engineered to test fabric weave response and select your primary Aromatic Fiber Profile."
    },
    {
      id: "ACTX-DEC-2299",
      skuCode: "AX-03",
      name: "Master Closet Decanter",
      volume: "250ml Heavy Household Vessel",
      price: 2299,
      badge: "ESTATE CAPACITY",
      active: true,
      image: "/assets/sku-250ml.webp",
      refreshes: "500+ garment applications",
      profile: "Smoked Vetiver, Cold Cedar & Mineral Amber",
      compatibility: ["Bridal Couture", "Sherwani & Bandhgala", "Tailored Suiting", "Heirloom Shawls"],
      architecture: {
        flashDry: "High-output continuous mist actuator treats full-length ensembles in 4 passes.",
        dormancy: "UV-shielded matte obsidian glass maintains zero-alcohol stability for 24 months.",
        thermalRelease: "Deep-weave D5 bonding prevents smoke, humidity, and food odor absorption."
      },
      summary: "High-capacity architectural decanter built for multi-garment households and ceremonial wardrobe preservation."
    },
    {
      id: "ACTX-BULK-4999",
      skuCode: "AX-04",
      name: "Boutique Atelier Refill",
      volume: "1 Litre Industrial Matte Jug + Pouring Spout",
      price: 4999,
      badge: "ATELIER / B2B",
      active: true,
      image: "/assets/sku-1l-refill.webp",
      refreshes: "2,000+ garment applications",
      profile: "Smoked Vetiver, Cold Cedar & Mineral Amber",
      compatibility: ["Couture Studios", "Bridal Trousseau Vaults", "Costume Houses", "High-Volume Closets"],
      architecture: {
        flashDry: "Industrial-grade Cyclopentasiloxane (D5) concentrate with zero aqueous dilution.",
        dormancy: "Tamper-sealed HDPE barrier jug with precision anti-drip stainless pouring spout.",
        thermalRelease: "Designed to replenish 100ml and 250ml ACTUS-X vessels with zero waste."
      },
      summary: "Commercial-grade 1000ml reserve supply engineered for design ateliers, stylists, and high-rotation wardrobes."
    }
  ],

  // Built-in fallback batch verification records (supplemented live by Google Sheets 'Batches' tab)
  DEFAULT_BATCHES: {
    "BATCH 01": {
      batchCode: "BATCH 01",
      formulation: "0% Water | 0% Alcohol | 99.4% Cyclopentasiloxane (D5) Matrix",
      batchSize: "250 Serialized Units",
      flashDryTest: "54 Seconds @ 26°C / 65% RH — PASS",
      zariTarnishTest: "0.00% Metallic Oxidation (72h Chamber) — PASS",
      origin: "ACTUS-X Textile Labs, India",
      status: "RELEASED — QUALITY VERIFIED"
    }
  },

  ORDER_STAGES: [
    "ORDER REGISTERED",
    "ATELIER QUALITY CHECK & SEALING",
    "DISPATCHED VIA COURIER",
    "IN TRANSIT",
    "DELIVERED — BEGIN NIGHT-BEFORE PROTOCOL"
  ]
};
