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

  // GLOBAL SIZES MATRIX (Editable, Addable & Removable in Admin Portal)
  DEFAULT_SIZES: [
    {
      id: "SIZE-10ML",
      label: "10 ML",
      volumeText: "10ml Pocket Calibration Flacon",
      price: 499,
      refreshes: "45+ calibrated passes",
      badge: "POCKET CALIBRATION",
      active: true
    },
    {
      id: "SIZE-30ML",
      label: "30 ML",
      volumeText: "30ml Matte Obsidian Transit Vessel",
      price: 899,
      refreshes: "130+ calibrated passes",
      badge: "TRANSIT EDITION",
      active: true
    },
    {
      id: "SIZE-250ML",
      label: "250 ML",
      volumeText: "250ml Heavy Closet Decanter",
      price: 2299,
      refreshes: "1,100+ calibrated passes",
      badge: "MOST SELECTED",
      active: true
    },
    {
      id: "SIZE-1L",
      label: "1 LITRE",
      volumeText: "1000ml Atelier Reserve Refill + Spout",
      price: 4999,
      refreshes: "4,500+ calibrated passes",
      badge: "ATELIER RESERVE",
      active: true
    }
  ],

  // 4 SIGNATURE CREATIONS (Shown First on Page 1 -> Opens All Sizes on Page 2)
  DEFAULT_CREATIONS: [
    {
      id: "velours-noir",
      code: "EDITION NO. 01",
      name: "Velours Noir",
      subtitle: "Midnight Cedar, Smoked Vetiver & Black Iris",
      jewelHex: "#152645",
      badge: "SIGNATURE NOIR",
      active: true,
      image: "./assets/sku-10ml.webp",
      stickerImage: "./assets/sticker-velours-noir.png",
      topNotes: "Black Peppercorn, Bergamot Rind",
      heartNotes: "Midnight Cedar, Smoked Vetiver",
      baseNotes: "Black Iris, Dark Resins",
      idealFor: "Evening Velvet, Bandhgalas, Tuxedos & Dark Cashmere",
      compatibility: ["Dark Raw Silk", "Evening Velvet", "Bespoke Wool", "Dark Linen"],
      summary:
        "Architecturally tailored for evening wear and intimate dinners. Formulated with 0% Water Clear Perfume-Grade Solvent to lock deep cedar and vetiver fibers into dark tailoring for 72 hours.",
      sizeOverrides: {}
    },
    {
      id: "ambre-rouge",
      code: "EDITION NO. 02",
      name: "Ambre Rouge",
      subtitle: "Kashmiri Saffron, Warm Labdanum & Roasted Tonka",
      jewelHex: "#5E161E",
      badge: "CEREMONIAL & PARTY",
      active: true,
      image: "./assets/sku-30ml.webp",
      stickerImage: "./assets/sticker-ambre-rouge.png",
      topNotes: "Kashmiri Saffron, Pink Cardamom",
      heartNotes: "Warm Labdanum, Damask Bark",
      baseNotes: "Roasted Tonka, Red Benzoin",
      idealFor: "After-Party Smoke Neutralization, Zardozi Brocade & Weddings",
      compatibility: ["Ceremonial Couture", "Zardozi & Zari Weaves", "Dark Brocade", "Cashmere"],
      summary:
        "High-projection ceremonial composition engineered to neutralize late-night lounge smoke and food aromas while protecting metallic zari from moisture oxidation.",
      sizeOverrides: {}
    },
    {
      id: "soleil-dor",
      code: "EDITION NO. 03",
      name: "Soleil d'Or",
      subtitle: "Crushed Cardamom, Hinoki Cypress & Mineral Amber",
      jewelHex: "#143B30",
      badge: "MOST SELECTED",
      active: true,
      image: "./assets/sku-250ml.webp",
      stickerImage: "./assets/sticker-soleil-dor.png",
      topNotes: "Crushed Green Cardamom, Neroli Leaf",
      heartNotes: "Hinoki Cypress, White Vetiver",
      baseNotes: "Mineral Amber, Dry Guaiacwood",
      idealFor: "Structured Linen, Raw Silk & Daily Executive Wardrobes",
      compatibility: ["Full Suiting Vaults", "Dark Handloom Weaves", "Structured Jackets", "Heirloom Shawls"],
      summary:
        "Crisp botanical and mineral wood architecture built for daily closet preservation, evaporating cleanly within 60 seconds without leaving residue on fine linings.",
      sizeOverrides: {}
    },
    {
      id: "bois-fumee",
      code: "EDITION NO. 04",
      name: "Bois Fumée",
      subtitle: "Aged Teakwood, Smoked Incense & Sandalwood Heart",
      jewelHex: "#523518",
      badge: "COUTURE VAULT",
      active: true,
      image: "./assets/sku-1l.webp",
      stickerImage: "./assets/sticker-bois-fumee.png",
      topNotes: "Charred Nutmeg, Clove Bud",
      heartNotes: "Aged Teakwood, Smoked Incense",
      baseNotes: "Sandalwood Heart, Oud Accord",
      idealFor: "Heirloom Shawls, Sherwanis & Deep Wardrobe Storage",
      compatibility: ["Couture Ateliers", "Bridal Trousseau Rooms", "Pashmina & Wool", "High-Rotation Closets"],
      summary:
        "Rich, resonant resin and aged teakwood profile crafted for heavy ceremonial garments and long-term closet dormancy.",
      sizeOverrides: {}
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
