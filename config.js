/**
 * NOTICE — TEXTILE & WARDROBE SPRAY (HSN 3307)
 * Master Configuration (Automatically synced with live changes published in admin.html)
 */

window.NOTICE_CONFIG = {
  BRAND: {
    NAME: "NOTICE",
    SUBTITLE: "TEXTILE & WARDROBE SPRAY",
    CLASSIFICATION: "Garment Care Utility Spray — HSN 3307",
    SOLVENT_SPEC: "0% Water • Clear Perfume-Grade Solvent Matrix",
    HERO_KICKER: "HAUTE TEXTILE CARE // HSN 3307",
    HERO_TITLE: "Stop washing clean clothes.",
    HERO_SUBTITLE:
      "0% Water. Clear Perfume-Grade Solvent Liquid Dry-Cleaning engineered to preserve dark couture, structured wool, and heirloom weaves without water rings or metallic tarnish.",
    BATCH_BANNER: "BATCH 04 ALLOCATION — 38 OF 250 SERIALIZED VESSELS REMAINING",
    MARQUEE_ITEMS: [
      "0% WATER FORMULA",
      "CLEAR PERFUME-GRADE SOLVENT MATRIX",
      "60-SECOND FLASH-DRY",
      "0% ZARI & METALLIC TARNISH",
      "72-HOUR FIBER BOND",
      "GARMENT CARE UTILITY SPRAY — HSN 3307"
    ],
    ORIGIN: "India",
    DOMAIN: window.location.origin,

    // Default paths (auto-matched to your GitHub repo images or assignable in admin.html)
    LOGO_IMAGE: "./assets/brand-logo.png",
    NOTICE_STICKER_IMAGE: "./assets/notice-sticker.png",
    HERO_IMAGE: "./assets/hero-vessel.webp",

    NOTICE_TEXT: "INDUSTRIAL TEXTILE STRENGTH. FOR TEXTILES ONLY — KEEP OFF SKIN.",

    PROTOCOL_RULES: [
      {
        code: "01. DISTANCE",
        title: "30–45 cm Calibration",
        desc: "Mist strictly from 30–45 cm onto dark garments or open wardrobe air space for uniform micro-atomization."
      },
      {
        code: "02. TEXTILES",
        title: "Dark & Colorfast Weaves",
        desc: "Engineered for dark & colorfast textiles only. Do not spray directly onto white silk or painted panels."
      },
      {
        code: "03. UTILITY",
        title: "Non-Dermal Utility Grade",
        desc: "Garment Care Utility Spray (HSN 3307). Clear Perfume-Grade Solvent — keep off skin."
      }
    ]
  },

  OPERATIONS: {
    WHATSAPP_NUMBER: "919876543210", // Update to your 10-digit WhatsApp Business number with 91
    UPI_ID: "notice@upi",              // Update to your direct UPI ID
    UPI_PAYEE_NAME: "NOTICE Textile Care",
    UPI_QR_IMAGE: "./assets/upi-qr.png",
    UPI_PREPAID_DISCOUNT: 100,
    MIN_ORDER_VALUE: 499,
    CURRENCY: "₹",
    // Paste your Google Apps Script Web App URL (/exec) below once deployed
    APPS_SCRIPT_URL: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
  },

  // 4 Distinct Olfactory Flavours (Editable, Addable & Removable in Admin Portal)
  DEFAULT_FLAVOURS: [
    {
      id: "velours-noir",
      code: "NO. 01",
      name: "Velours Noir",
      jewelHex: "#152645",
      topNotes: "Black Peppercorn, Bergamot Rind",
      heartNotes: "Midnight Cedar, Smoked Vetiver",
      baseNotes: "Black Iris, Dark Resins",
      idealFor: "Evening Velvet, Bandhgalas & Dark Cashmere",
      stickerImage: "./assets/sticker-velours-noir.png"
    },
    {
      id: "ambre-rouge",
      code: "NO. 02",
      name: "Ambre Rouge",
      jewelHex: "#5E161E",
      topNotes: "Kashmiri Saffron, Pink Cardamom",
      heartNotes: "Warm Labdanum, Damask Bark",
      baseNotes: "Roasted Tonka, Red Benzoin",
      idealFor: "Ceremonial Silk, Zardozi Brocade & Formal Tailoring",
      stickerImage: "./assets/sticker-ambre-rouge.png"
    },
    {
      id: "soleil-dor",
      code: "NO. 03",
      name: "Soleil d'Or",
      jewelHex: "#143B30",
      topNotes: "Crushed Green Cardamom, Neroli Leaf",
      heartNotes: "Hinoki Cypress, White Vetiver",
      baseNotes: "Mineral Amber, Dry Guaiacwood",
      idealFor: "Structured Linen, Raw Silk & Daily Wardrobes",
      stickerImage: "./assets/sticker-soleil-dor.png"
    },
    {
      id: "bois-fumee",
      code: "NO. 04",
      name: "Bois Fumée",
      jewelHex: "#523518",
      topNotes: "Charred Nutmeg, Clove Bud",
      heartNotes: "Aged Teakwood, Smoked Incense",
      baseNotes: "Sandalwood Heart, Oud Accord",
      idealFor: "Heirloom Shawls, Sherwanis & Couture Vaults",
      stickerImage: "./assets/sticker-bois-fumee.png"
    }
  ],

  // 4 Separate Vessels: 10ml, 30ml, 250ml & 1 Litre — Each with Distinct Flavour & Dedicated Sticker
  DEFAULT_CATALOG: [
    {
      id: "NTC-10ML",
      skuCode: "V-10",
      sizeLabel: "10 ML",
      name: "Pocket Calibration Flacon",
      volume: "10ml Precision Glass Atomizer",
      flavour: "Velours Noir",
      price: 499,
      badge: "10 ML // POCKET EDITION",
      active: true,
      image: "./assets/sku-10ml.webp",
      stickerImage: "./assets/sticker-velours-noir.png",
      refreshes: "45+ calibrated passes",
      profile: "Velours Noir — Smoked Vetiver, Midnight Cedar & Black Iris",
      compatibility: ["Dark Raw Silk", "Evening Velvet", "Bespoke Wool", "Dark Linen"],
      summary: "Pocket-caliber frosted flacon formulated with Clear Perfume-Grade Solvent in Velours Noir. Fitted with its dedicated Velours Noir gold-foiled label."
    },
    {
      id: "NTC-30ML",
      skuCode: "V-30",
      sizeLabel: "30 ML",
      name: "Transit Wardrobe Vessel",
      volume: "30ml Matte Obsidian Travel Spray",
      flavour: "Ambre Rouge",
      price: 899,
      badge: "30 ML // TRANSIT EDITION",
      active: true,
      image: "./assets/sku-30ml.webp",
      stickerImage: "./assets/sticker-ambre-rouge.png",
      refreshes: "130+ calibrated passes",
      profile: "Ambre Rouge — Kashmiri Saffron, Warm Labdanum & Roasted Tonka",
      compatibility: ["Ceremonial Couture", "Sherwani & Tuxedo", "Dark Brocade", "Cashmere"],
      summary: "Travel-ready 30ml obsidian atomizer formulated in Ambre Rouge with its signature crimson-and-gold NOTICE label."
    },
    {
      id: "NTC-250ML",
      skuCode: "V-250",
      sizeLabel: "250 ML",
      name: "Master Closet Decanter",
      volume: "250ml Heavy Architectural Vessel",
      flavour: "Soleil d'Or",
      price: 2299,
      badge: "250 ML // MOST SELECTED",
      active: true,
      image: "./assets/sku-250ml.webp",
      stickerImage: "./assets/sticker-soleil-dor.png",
      refreshes: "1,100+ calibrated passes",
      profile: "Soleil d'Or — Crushed Cardamom, Hinoki Cypress & Mineral Amber",
      compatibility: ["Full Suiting Vaults", "Dark Handloom Weaves", "Structured Jackets", "Heirloom Shawls"],
      summary: "Flagship household decanter engineered for continuous closet preservation in Soleil d'Or, complete with its emerald-gold edition sticker."
    },
    {
      id: "NTC-1L",
      skuCode: "V-1000",
      sizeLabel: "1 LITRE",
      name: "Atelier Reserve Refill",
      volume: "1000ml Industrial Refill Vessel + Pouring Spout",
      flavour: "Bois Fumée",
      price: 4999,
      badge: "1 LITRE // ATELIER RESERVE",
      active: true,
      image: "./assets/sku-1l.webp",
      stickerImage: "./assets/sticker-bois-fumee.png",
      refreshes: "4,500+ calibrated passes",
      profile: "Bois Fumée — Aged Teakwood, Smoked Incense & Sandalwood Heart",
      compatibility: ["Couture Ateliers", "Bridal Trousseau Rooms", "Costume Houses", "High-Rotation Closets"],
      summary: "Commercial 1 Litre reserve supply in Bois Fumée with precision anti-drip pouring spout and industrial compliance seal for replenishing 10ml, 30ml, and 250ml vessels."
    }
  ],

  DEFAULT_BATCHES: {
    "BATCH 01": {
      batchCode: "BATCH 01",
      formulation: "0% Water | Clear Perfume-Grade Solvent Matrix (HSN 3307)",
      batchSize: "250 Serialized Units",
      flashDryTest: "52 Seconds @ 26°C — Zero Residue PASS",
      zariTarnishTest: "0.00% Metallic Oxidation on Dark Zari — PASS",
      origin: "India",
      status: "RELEASED — LABORATORY VERIFIED"
    },
    "BATCH 04": {
      batchCode: "BATCH 04",
      formulation: "0% Water | Clear Perfume-Grade Solvent Matrix (HSN 3307)",
      batchSize: "250 Serialized Units (38 Remaining)",
      flashDryTest: "49 Seconds @ 26°C — Zero Residue PASS",
      zariTarnishTest: "0.00% Metallic Oxidation on Dark Zari — PASS",
      origin: "India",
      status: "ACTIVE ALLOCATION — VERIFIED"
    }
  },

  ORDER_STAGES: [
    "ORDER REGISTERED",
    "ATELIER QUALITY CHECK & SEALING",
    "DISPATCHED VIA COURIER",
    "IN TRANSIT",
    "DELIVERED — READY FOR PROTOCOL"
  ]
};
