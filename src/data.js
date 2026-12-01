export const categories = [
  { name: "All", slug: "all", note: "The full edit" },
  { name: "Workspace", slug: "workspace", note: "Make room for good work" },
  { name: "Home", slug: "home", note: "Small upgrades, daily" },
  { name: "Carry", slug: "carry", note: "Move lightly" },
  { name: "Wellbeing", slug: "wellbeing", note: "Good habits, made easy" },
  { name: "Reading", slug: "reading", note: "Ideas worth keeping" }
];

export const seedProducts = [
  { id: "orbit-desk-lamp", image: "/products/orbit-desk-lamp.jpg", imageAlt: "Modern matte sage desk lamp with a round shade and weighted base on a neutral studio backdrop", name: "Orbit Desk Lamp", category: "Workspace", price: 3290, oldPrice: 3990, rating: 4.8, reviewCount: 124, stock: 18, popularity: 98, tag: "Staff pick", glyph: "◒", tone: "sage", description: "A warm, dimmable desk light with a weighted base and a quiet presence.", details: "Orbit is designed for long evenings at the desk: one touch for focus, one for a softer glow, and a weighted base that stays exactly where you leave it.", colors: ["#d9e7d9", "#9abda4"] },
  { id: "linen-weekender", image: "/products/linen-weekender.jpg", imageAlt: "Washed natural linen weekender travel bag with leather handles on a neutral studio backdrop", name: "Linen Weekender", category: "Carry", price: 4680, oldPrice: 5400, rating: 4.7, reviewCount: 86, stock: 9, popularity: 92, tag: "New", glyph: "▱", tone: "sand", description: "Soft-structured carryall in washed linen with a considered pocket layout.", details: "A generous weekend bag that does not look overbuilt. The interior keeps shoes, cables, and a book in their own lanes.", colors: ["#eee4d2", "#c8aa82"] },
  { id: "field-notebook-set", image: "/products/field-notebook-set.jpg", imageAlt: "Three stacked dot-grid, plain and weekly-planner notebooks in muted colours", name: "Field Notes, Set of 3", category: "Reading", price: 890, oldPrice: null, rating: 4.9, reviewCount: 211, stock: 42, popularity: 97, tag: "Bestseller", glyph: "▤", tone: "ink", description: "Three tactile notebooks for plans, fragments, and the ideas between them.", details: "Dot grid, plain paper, and a weekly planning layout. Printed locally on responsibly sourced stock.", colors: ["#d9e1dc", "#738b7b"] },
  { id: "ceramic-brew-set", image: "/products/ceramic-brew-set.jpg", imageAlt: "Ceramic pour-over cone, carafe and two stoneware cups arranged on a studio surface", name: "Ceramic Brew Set", category: "Home", price: 2490, oldPrice: 2890, rating: 4.6, reviewCount: 74, stock: 14, popularity: 83, tag: "Giftable", glyph: "◓", tone: "clay", description: "A calm morning ritual: pour-over cone, carafe, and two stoneware cups.", details: "Hand-finished stoneware with a fine pour-over cone. Made to make one good cup, not a performance out of it.", colors: ["#f1dfce", "#c37d63"] },
  { id: "cloud-hoodie", image: "/products/cloud-hoodie.jpg", imageAlt: "Folded pale blue premium hoodie with a deep front pocket", name: "Cloudweight Hoodie", category: "Wellbeing", price: 3790, oldPrice: 4290, rating: 4.5, reviewCount: 58, stock: 23, popularity: 79, tag: "Soft launch", glyph: "◌", tone: "blue", description: "A lightweight layer with a brushed interior and an easy, generous fit.", details: "The in-between layer that earns its place by being soft without feeling sleepy. Cut for movement, finished with a deep front pocket.", colors: ["#dce7ee", "#8aa9bb"] },
  { id: "arc-cable-tray", image: "/products/arc-cable-tray.jpg", imageAlt: "Low-profile curved aluminium under-desk cable tray in graphite", name: "Arc Cable Tray", category: "Workspace", price: 1290, oldPrice: null, rating: 4.4, reviewCount: 39, stock: 31, popularity: 71, tag: null, glyph: "⌒", tone: "graphite", description: "A low-profile recycled aluminium tray for the cables you actually use.", details: "A simple under-desk reset: hide the clutter, keep the useful things reachable, and leave the floor alone.", colors: ["#e0e3df", "#7d8580"] },
  { id: "moss-tote", image: "/products/moss-tote.jpg", imageAlt: "Moss green canvas utility tote bag with flat base and bottle pocket", name: "Moss Utility Tote", category: "Carry", price: 1890, oldPrice: 2290, rating: 4.7, reviewCount: 102, stock: 27, popularity: 88, tag: "Everyday", glyph: "□", tone: "green", description: "A roomy, washable tote with a bottle pocket and a reassuringly flat base.", details: "For groceries, library trips, and the extra layer you did not think you would need. Reinforced handles, no preciousness.", colors: ["#dce8d9", "#7ca083"] },
  { id: "quiet-hour-candle", image: "/products/quiet-hour-candle.jpg", imageAlt: "Hand-poured soy candle in a reusable glass vessel with a lit wick", name: "Quiet Hour Candle", category: "Home", price: 1490, oldPrice: null, rating: 4.3, reviewCount: 45, stock: 19, popularity: 66, tag: null, glyph: "◍", tone: "rose", description: "Cedar, tea leaf, and a clean mineral note in a hand-poured soy candle.", details: "A grounded scent for the hour when the tabs close. 40 hours of burn time in a reusable glass vessel.", colors: ["#f1dfe1", "#be8994"] },
  { id: "focus-timer", image: "/products/focus-timer.jpg", imageAlt: "Yellow tactile dial focus timer standing on a neutral surface", name: "Focus Timer", category: "Workspace", price: 2190, oldPrice: 2690, rating: 4.2, reviewCount: 31, stock: 7, popularity: 68, tag: "Low stock", glyph: "◷", tone: "yellow", description: "A tactile 25/5 timer that makes focus visible without another screen.", details: "Turn the dial, start the work. A small physical cue for a better rhythm, with a gentle chime and no notifications.", colors: ["#f3e9bf", "#ceb965"] },
  { id: "everyday-spf", image: "/products/everyday-spf.jpg", imageAlt: "Everyday SPF 40 sunscreen tube and carton packaging", name: "Everyday SPF 40", category: "Wellbeing", price: 990, oldPrice: null, rating: 4.6, reviewCount: 93, stock: 36, popularity: 85, tag: "Daily essential", glyph: "✦", tone: "peach", description: "A weightless, no-white-cast daily sunscreen for face and hands.", details: "Hydrating enough for a morning routine, light enough to reapply. Fragrance-free and made for everyday use.", colors: ["#f3dfcf", "#d8976e"] },
  { id: "commonplace-book", image: "/products/commonplace-book.jpg", imageAlt: "Linen-bound hardcover commonplace book with a ribbon bookmark", name: "The Commonplace Book", category: "Reading", price: 1690, oldPrice: 1990, rating: 4.8, reviewCount: 67, stock: 16, popularity: 74, tag: "Thoughtful gift", glyph: "▥", tone: "violet", description: "A linen-bound place for lines worth remembering and questions worth keeping.", details: "Sectioned by no rules other than your own. 192 pages, lay-flat binding, and a subtle index at the back.", colors: ["#e6dff0", "#9b85b3"] },
  { id: "linen-eye-mask", image: "/products/linen-eye-mask.jpg", imageAlt: "Lavender linen eye mask with elastic strap laid flat", name: "Linen Eye Mask", category: "Wellbeing", price: 790, oldPrice: null, rating: 4.1, reviewCount: 22, stock: 0, popularity: 55, tag: "Restocking soon", glyph: "◡", tone: "lavender", description: "A soft, lightly weighted linen eye mask for a quieter reset.", details: "Filled with removable lavender flaxseed. The elastic is covered in the same washed linen as the front panel.", colors: ["#e9e3f1", "#aa98c1"] }
];

export const demoAccounts = [
  { email: "demo@northstar.demo", password: "Demo123!", name: "Mira Sen", role: "customer" },
  { email: "admin@northstar.demo", password: "Admin123!", name: "Northstar Admin", role: "admin" }
];

export const researchSample = {
  productCount: 12,
  interactionCount: 428,
  runtimeMs: 18,
  matrix: [
    { user: "u_014", values: [5, null, 4, null, 3, null] },
    { user: "u_028", values: [null, 4, null, 5, null, 4] },
    { user: "u_061", values: [4, null, null, 4, 5, null] },
    { user: "u_104", values: [null, 5, 4, null, null, 3] },
    { user: "u_119", values: [3, null, 5, 4, null, null] }
  ],
  columns: [
    { id: "P-01", name: "Orbit Desk Lamp" },
    { id: "P-02", name: "Linen Weekender" },
    { id: "P-03", name: "Field Notes" },
    { id: "P-04", name: "Ceramic Brew Set" },
    { id: "P-05", name: "Cloudweight Hoodie" },
    { id: "P-06", name: "Arc Cable Tray" }
  ],
  similarities: [
    { productA: "Orbit Desk Lamp", productB: "Focus Timer", similarity: 0.82 },
    { productA: "Field Notes", productB: "The Commonplace Book", similarity: 0.79 },
    { productA: "Moss Utility Tote", productB: "Linen Weekender", similarity: 0.76 },
    { productA: "Ceramic Brew Set", productB: "Quiet Hour Candle", similarity: 0.68 }
  ],
  evaluation: {
    note: "Offline MovieLens evaluation has not been run for this frontend demo. Benchmark metrics remain intentionally unavailable.",
    status: "Pending offline MovieLens run"
  }
};
