/**
 * MASTER BRAND, CATALOG & OPERATIONS CONFIGURATION
 * Edit your Brand Name, Notice Sticker, Product Names, and Prices below.
 * Any changes saved in admin.html will also update the live site automatically.
 */

window.ACTUS_CONFIG = {
  BRAND: {
    // 1. PUT YOUR EXACT BRAND NAME HERE (Updates headers, footers, titles & WhatsApp automatically)
    NAME: "YOUR BRAND NAME",
    SUBTITLE: "TEXTILE CARE LABS",
    CLASSIFICATION: "Garment Care Utility Spray — HSN 3307",
    ORIGIN: "India",
    DOMAIN: window.location.origin,

    // 2. YOUR UPLOADED BRAND LOGO & NOTICE STICKER PATHS (Place inside your /assets/ folder)
    LOGO_IMAGE: "./assets/brand-logo.png",
    NOTICE_STICKER_IMAGE: "./assets/notice-sticker.png",

    // 3. MANDATORY NOTICE TEXT (Displayed alongside your sticker notice)
    NOTICE_TEXT: "INDUSTRIAL TEXTILE STRENGTH. FOR TEXTILES ONLY — KEEP OFF SKIN."
  },

  OPERATIONS: {
    WHATSAPP_NUMBER: "919876543210", // Your 10-digit WhatsApp number with 91 prefix
    UPI_ID: "yourbrand@upi",           // Your direct UPI ID (no Razorpay/gateway needed)
    UPI_PAYEE_NAME: "Textile Care Labs",
    UPI_PREPAID_DISCOUNT: 100,         // ₹100 instant discount on Prepaid UPI
    MIN_ORDER_VALUE: 749,              // Enforces Minimum Order Value
    CURRENCY: "₹",
    // Paste your Google Apps Script Web App URL (/exec) below once deployed
    APPS_SCRIPT_URL: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
  },

  ASSETS: {
    PRELOADER_VIDEO: "./assets/preloader-wardrobe.mp4",
    HERO_VESSEL: "./assets/hero-vessel.webp",
    PROOF_VIDEO: "./assets/proof-60s.mp4",
    UPI_QR: "./assets/upi-qr.png"
  },

  // 4. YOUR PRODUCT CATALOG (Edit names, volumes, prices & image filenames here)
  DEFAULT_CATALOG: [
    {
      id: "SKU-01",
      skuCode: "V-01",
      name: "Wardrobe Armor Kit",
      volume: "100ml Primary Vessel + 30ml Transit Vessel",
      price: 1399,
      badge: "MOST SELECTED",
      active: true,
      image: "./assets/sku-kit-1399.webp",
      refreshes: "250+ garment applications",
      profile: "Smoked Vetiver, Cold Cedar & Mineral Amber",
      compatibility: ["Raw Mulberry Silk", "Zardozi & Zari Weaves", "Bespoke Wool", "Heavy Handloom Linen"],
      summary: "Dual-vessel garment care system pairing the full-capacity closet atomizer with a pocket-sized transit cylinder."
    },
    {
      id: "SKU-02",
      skuCode: "V-02",
      name: "Atelier Calibration Trio",
      volume: "3 × 10ml Calibration Vials",
      price: 749,
      badge: "DISCOVERY SET",
      active: true,
      image: "./assets/sku-trio-10ml.webp",
      refreshes: "65+ applications",
      profile: "Vial 01: Smoked Vetiver | Vial 02: Black Cardamom & Hinoki | Vial 03: Raw Oud & Slate",
      compatibility: ["Delicate Chanderi", "Banarasi Brocade", "Cashmere & Merino", "Structured Cotton"],
      summary: "Three-vial set engineered to test fabric weave compatibility and experience all three Aromatic Fiber Profiles."
    },
    {
      id: "SKU-03",
      skuCode: "V-03",
      name: "Master Closet Decanter",
      volume: "250ml Heavy Household Vessel",
      price: 2299,
      badge: "ESTATE CAPACITY",
      active: true,
      image: "./assets/sku-250ml.webp",
      refreshes: "500+ garment applications",
      profile: "Smoked Vetiver, Cold Cedar & Mineral Amber",
      compatibility: ["Bridal Couture", "Sherwani & Bandhgala", "Tailored Suiting", "Heirloom Shawls"],
      summary: "High-capacity architectural vessel built for multi-garment households and ceremonial wardrobe care."
    },
    {
      id: "SKU-04",
      skuCode: "V-04",
      name: "Boutique Atelier Refill",
      volume: "1 Litre Matte Refill Jug + Pouring Spout",
      price: 4999,
      badge: "ATELIER / B2B",
      active: true,
      image: "./assets/sku-1l-refill.webp",
      refreshes: "2,000+ garment applications",
      profile: "Smoked Vetiver, Cold Cedar & Mineral Amber",
      compatibility: ["Couture Studios", "Bridal Trousseau Vaults", "Costume Houses", "High-Rotation Closets"],
      summary: "Commercial 1000ml reserve supply engineered for design studios, stylists, and high-rotation wardrobes."
    }
  ],

  DEFAULT_BATCHES: {
    "BATCH 01": {
      batchCode: "BATCH 01",
      formulation: "0% Water | Pure Cyclopentasiloxane (D5) Textile Carrier Matrix",
      batchSize: "250 Serialized Units",
      flashDryTest: "54 Seconds @ 26°C — PASS",
      zariTarnishTest: "0.00% Metallic Oxidation — PASS",
      origin: "India",
      status: "RELEASED — QUALITY VERIFIED"
    }
  },

  ORDER_STAGES: [
    "ORDER REGISTERED",
    "ATELIER QUALITY CHECK & SEALING",
    "DISPATCHED VIA COURIER",
    "IN TRANSIT",
    "DELIVERED — READY FOR USE"
  ]
};
