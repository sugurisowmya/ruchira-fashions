/* =========================================================
   Ruchira Fashions — Traditional Wear Product Catalog
   Supabase-ready data structure for Sarees & Ethnic Dresses

   Configuration lives exclusively in `supabase-config.js`.
   Use only your Supabase Project URL and Publishable Key (never Secret Key).
   Ensure Row Level Security (RLS) is enabled on `public.products` before
   setting `enabled: true` in `supabase-config.js`.
   ========================================================= */

window.RUCHIRA_TRADITIONAL_CATEGORIES = [
  {
    id: "sarees",
    number: "01",
    label: "Sarees",
    description:
      "Graceful handloom and designer drapes curated with original colours, rich zari weaves, and fine craftsmanship.",
    subcategories: [
      "Silk Sarees",
      "Banarasi Sarees",
      "Cotton Sarees",
      "Designer Sarees",
      "Party Wear Sarees"
    ]
  },
  {
    id: "ethnic-dresses",
    number: "02",
    label: "Ethnic Dresses",
    description:
      "Timeless silhouettes tailored for comfort, elegance, and effortless celebration across every occasion.",
    subcategories: [
      "Anarkali Dresses",
      "Salwar Suits",
      "Kurti Sets",
      "Chudidars",
      "Festive Wear"
    ]
  }
];

/*
 * Original photographs are rendered unaltered to preserve true colours & fabric details.
 * Any optional AI model preview image is stored separately and clearly labelled "AI MODEL PREVIEW".
 */
window.RUCHIRA_TRADITIONAL_PRODUCTS = [
  /* -------------------- 1. SAREES -------------------- */
  {
    id: "saree-silk-01",
    code: null,
    category: "sarees",
    subcategory: "Silk Sarees",
    name: "Silk Saree Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Authentic silk saree featuring rich texture and traditional detailing. Enquire on WhatsApp for current colours, designs, and availability.",
    fabric: "Pure & Blend Silk",
    includes: null,
    occasion: "Weddings, Festivals & Pujas",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 1
  },
  {
    id: "saree-banarasi-01",
    code: null,
    category: "sarees",
    subcategory: "Banarasi Sarees",
    name: "Banarasi Saree Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Classic Banarasi weaves showcasing heritage zari motifs and timeless drape. Original photographs and pricing coming soon.",
    fabric: "Banarasi Silk Weave",
    includes: null,
    occasion: "Bridal, Celebrations & Festive Wear",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 2
  },
  {
    id: "saree-cotton-01",
    code: null,
    category: "sarees",
    subcategory: "Cotton Sarees",
    name: "Cotton Saree Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Breathable, graceful cotton sarees curated for everyday elegance and comfortable all-day wear.",
    fabric: "Soft Handloom Cotton",
    includes: null,
    occasion: "Everyday Elegance & Daytime Gatherings",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 3
  },
  {
    id: "saree-designer-01",
    code: null,
    category: "sarees",
    subcategory: "Designer Sarees",
    name: "Designer Saree Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Exclusive designer drapes selected from the latest trends with refined borders and embroidery.",
    fabric: "Curated Designer Fabrics",
    includes: null,
    occasion: "Receptions, Parties & Special Events",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 4
  },
  {
    id: "saree-party-01",
    code: null,
    category: "sarees",
    subcategory: "Party Wear Sarees",
    name: "Party Wear Saree Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Glamorous, easy-to-drape party wear sarees designed to make every evening occasion shine.",
    fabric: "Lightweight Shimmer & Embroidered Drapes",
    includes: null,
    occasion: "Evening Parties & Celebrations",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 5
  },

  /* -------------------- 2. ETHNIC DRESSES -------------------- */
  {
    id: "product-01-white-embroidered-suit",
    product_id: "RF001",
    code: null,
    category: "ethnic-dresses",
    subcategory: null,
    name: "Elegant White Embroidered Suit",
    price: 50,
    currency: "USD",
    sizes: ["M", "L", "XL", "XXL"],
    image_url:
      "assets/traditional/ethnic-dresses/product-01-white-embroidered-suit-original.jpg",
    images: [
      {
        url: "assets/traditional/ethnic-dresses/product-01-white-embroidered-suit-original.jpg",
        label: "Front View",
        is_ai: false,
        alt: "Original uploaded photograph of Elegant White Embroidered Suit featuring white fabric, delicate pink and dark-green floral vine embroidery, round neckline, three-quarter sleeves, white pants, and sheer floral dupatta"
      },
      {
        url: "assets/traditional/ethnic-dresses/product-01-white-embroidered-suit-ai-preview-back.jpg",
        label: "",
        thumb_label: "Back View",
        show_tag: false,
        is_ai: true,
        alt: "Back view of Elegant White Embroidered Suit worn by an Indian fashion model preserving the white fabric, pink and green floral embroidery, neckline, sleeves, and sheer floral dupatta"
      }
    ],
    description:
      "Graceful ivory-white flared embroidered suit adorned with delicate pink and green floral vine embroidery, a clean round neckline, three-quarter sleeves, matching straight white pants, and a sheer white floral-speckled dupatta.",
    fabric: "Malchandhuri",
    includes: "Embroidered Flared Kurta, Straight White Pants & Sheer Dupatta",
    occasion: "Daytime Celebrations, Festive Gatherings & Elegant Outings",
    stock_status: "In Stock",
    is_available: true,
    sort_order: 1
  },
  {
    id: "RF002",
    product_id: "RF002",
    code: null,
    category: "ethnic-dresses",
    subcategory: null,
    name: "Elegant Purple Embroidered Suit",
    price: 45,
    currency: "USD",
    sizes: ["S", "M", "L", "XL", "XXL"],
    image_url:
      "assets/traditional/ethnic-dresses/rf002-purple-anarkali-original.jpg",
    images: [
      {
        url: "assets/traditional/ethnic-dresses/rf002-purple-anarkali-original.jpg",
        label: "Front View",
        is_ai: false,
        alt: "Original uploaded photograph of Elegant Purple Embroidered Suit featuring rich purple colour, ivory floral yoke embroidery, round neckline, three-quarter sleeves, gathered skirt, and matching purple trousers"
      },
      {
        url: "assets/traditional/ethnic-dresses/rf002-purple-anarkali-ai-preview-back.jpg",
        label: "",
        thumb_label: "Back View",
        show_tag: false,
        is_ai: true,
        alt: "Back view of Elegant Purple Embroidered Suit with a plain solid purple upper back bodice, round neckline, three-quarter sleeves, gathered skirt, and matching trousers"
      }
    ],
    description:
      "Graceful orchid-purple gathered suit accented with delicate ivory-white floral embroidery across the yoke, a clean round neckline, three-quarter sleeves, and matching straight purple trousers.",
    fabric: "Malchandhuri",
    includes: "Embroidered Gathered Kurta & Matching Purple Trousers",
    occasion: "Festive Gatherings, Family Functions & Everyday Elegance",
    stock_status: "In Stock",
    is_available: true,
    sort_order: 2
  },
  {
    id: "RF003",
    product_id: "RF003",
    code: null,
    category: "ethnic-dresses",
    subcategory: null,
    name: "Elegant Pink Floral Embroidered Suit",
    price: 45,
    currency: "USD",
    sizes: ["M", "L", "XL", "XXL"],
    image_url:
      "assets/traditional/ethnic-dresses/rf003-pink-anarkali-original.jpg",
    images: [
      {
        url: "assets/traditional/ethnic-dresses/rf003-pink-anarkali-original.jpg",
        label: "Original Photo",
        is_ai: false,
        alt: "Original uploaded photograph of Elegant Pink Floral Embroidered Suit featuring pastel pink fabric, green-stemmed pink and white floral yoke embroidery, round neckline, long sleeves, gathered skirt, and matching pink trousers"
      },
      {
        url: "assets/traditional/ethnic-dresses/rf003-pink-anarkali-ai-preview-back.jpg",
        label: "",
        thumb_label: "Back View",
        show_tag: false,
        is_ai: true,
        alt: "Back view of Elegant Pink Floral Embroidered Suit with a plain solid pastel pink upper back bodice, round neckline, long sleeves, gathered skirt, and matching trousers"
      }
    ],
    description:
      "Soft pastel pink gathered suit delicately embroidered with pink, white, and sage-green florals across the yoke, paired with a clean round neckline, long sleeves, and matching straight pink trousers.",
    fabric: "Malchandhuri",
    includes: "Embroidered Gathered Kurta & Matching Pink Trousers",
    occasion: "Daytime Celebrations, Festive Gatherings & Family Functions",
    stock_status: "In Stock",
    is_available: true,
    sort_order: 3
  },
  {
    id: "RF004",
    product_id: "RF004",
    code: null,
    category: "ethnic-dresses",
    subcategory: null,
    name: "Elegant Pista Green Embroidered Suit",
    price: 50,
    currency: "USD",
    sizes: ["M", "L", "XL", "XXL"],
    image_url:
      "assets/traditional/ethnic-dresses/rf004-pista-green-anarkali-original.jpg",
    images: [
      {
        url: "assets/traditional/ethnic-dresses/rf004-pista-green-anarkali-original.jpg",
        label: "Original Photo",
        is_ai: false,
        alt: "Original uploaded photograph of Elegant Pista Green Embroidered Suit featuring light pista green fabric, embroidered U-shaped floral yoke neckline, scattered small floral motifs, three-quarter sleeves, pleated skirt, matching trousers, and sheer floral dupatta"
      },
      {
        url: "assets/traditional/ethnic-dresses/rf004-pista-green-anarkali-back.jpg",
        label: "",
        thumb_label: "Back View",
        show_tag: false,
        is_ai: true,
        alt: "Back view of Elegant Pista Green Embroidered Suit with a plain solid light pista green upper back bodice, round neckline, three-quarter sleeves, pleated skirt with scattered small floral bootis, matching trousers, and sheer organza dupatta"
      }
    ],
    description:
      "Serene light pista green pleated suit accented with a delicately embroidered floral yoke neckline, scattered small green-and-ivory floral motifs across the flowing skirt, three-quarter sleeves, matching straight trousers, and a sheer booti-embroidered dupatta.",
    fabric: "Malchandhuri",
    includes: "Embroidered Flared Kurta, Matching Straight Trousers & Sheer Dupatta",
    occasion: "Daytime Celebrations, Festive Gatherings & Weddings",
    stock_status: "In Stock",
    is_available: true,
    sort_order: 4
  },
  {
    id: "RF005",
    product_id: "RF005",
    code: null,
    category: "ethnic-dresses",
    subcategory: null,
    name: "Elegant Mustard Yellow Festive Suit",
    price: 50,
    currency: "USD",
    sizes: ["M", "L", "XL", "XXL"],
    image_url:
      "assets/traditional/ethnic-dresses/rf005-mustard-yellow-anarkali-original.jpg",
    images: [
      {
        url: "assets/traditional/ethnic-dresses/rf005-mustard-yellow-anarkali-original.jpg",
        label: "Original Photo",
        is_ai: false,
        alt: "Original uploaded photograph of Elegant Mustard Yellow Festive Suit featuring mustard yellow fabric, decorative triangular mirror-work bodice with tassels, gathered silhouette, three-quarter sleeves, matching trousers, and tasseled dupatta"
      },
      {
        url: "assets/traditional/ethnic-dresses/rf005-mustard-yellow-anarkali-back.jpg",
        label: "",
        thumb_label: "Back View",
        show_tag: false,
        is_ai: true,
        alt: "Back view of Elegant Mustard Yellow Festive Suit with a plain solid mustard yellow upper back bodice, round neckline, three-quarter sleeves, gathered skirt, matching trousers, and tasseled mirror-work dupatta"
      }
    ],
    description:
      "Radiant mustard yellow festive suit accented with a decorative triangular mirror-work bodice finished with three hanging tassels, a clean round neckline, three-quarter sleeves, full gathered pleats, matching straight trousers, and a lightweight mirror-dotted dupatta with decorative corner tassels.",
    fabric: "Malchandhuri",
    includes: "Mirror-Work Flared Kurta, Matching Straight Trousers & Tasseled Dupatta",
    occasion: "Haldi, Mehendi, Festive Celebrations & Family Functions",
    stock_status: "In Stock",
    is_available: true,
    sort_order: 5
  },
  {
    id: "dress-salwar-01",
    code: null,
    category: "ethnic-dresses",
    subcategory: "Salwar Suits",
    name: "Salwar Suit Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Classic and contemporary salwar suits with coordinated dupattas, tailored for graceful everyday style.",
    fabric: "Cotton, Chanderi & Silk Blends",
    includes: null,
    occasion: "Family Gatherings & Semi-Formal Wear",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 7
  },
  {
    id: "dress-kurti-01",
    code: null,
    category: "ethnic-dresses",
    subcategory: "Kurti Sets",
    name: "Kurti Set Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Effortless, versatile kurti sets combining comfort, fine prints, and subtle handwork.",
    fabric: "Breathable Cotton & Soft Viscose",
    includes: null,
    occasion: "Everyday Elegance & Casual Outings",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 8
  },
  {
    id: "dress-chudidar-01",
    code: null,
    category: "ethnic-dresses",
    subcategory: "Chudidars",
    name: "Chudidar Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Timeless chudidar ensembles offering a polished traditional fit paired with graceful dupattas.",
    fabric: "Cotton, Silk Blend & Embroidered Fabrics",
    includes: null,
    occasion: "Traditional Events & Everyday Grace",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 9
  },
  {
    id: "dress-festive-01",
    code: null,
    category: "ethnic-dresses",
    subcategory: "Festive Wear",
    name: "Festive Wear Collection",
    price: null,
    currency: "USD",
    sizes: [],
    image_url: null,
    images: [],
    description:
      "Curated celebratory outfits blending rich colours, embroidery, and premium comfort at affordable prices.",
    fabric: "Premium Festive Fabrics",
    includes: null,
    occasion: "Diwali, Weddings & Special Celebrations",
    stock_status: "Available on Request",
    is_available: true,
    sort_order: 10
  }
];

/*
 * Async loader using the browser-compatible Supabase JS client (`window.ruchiraSupabase`).
 * Falls back cleanly to local `RUCHIRA_TRADITIONAL_PRODUCTS` when Supabase is disabled
 * or unavailable.
 */
window.loadTraditionalProducts = async function loadTraditionalProducts() {
  const cfg = window.RUCHIRA_SUPABASE_CONFIG;
  const client = window.ruchiraSupabase;

  if (cfg && cfg.enabled && client) {
    const tableName = cfg.table || "products";
    const { data, error } = await client
      .from(tableName)
      .select("*")
      .eq("is_available", true)
      .order("sort_order", { ascending: true });

    if (error) {
      throw new Error(`Supabase query failed: ${error.message}`);
    }

    return (data || []).map((row) => ({
      ...row,
      id: row.id || row.product_id
    }));
  }

  return window.RUCHIRA_TRADITIONAL_PRODUCTS.filter((p) => p.is_available !== false).sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
};
