import { researchSample, seedProducts } from "./data.js";
import { supabase, supabaseConfigured } from "./supabase.js";

const KEYS = {
  catalogue: "northstar_demo_catalogue",
  cart: "northstar_demo_cart",
  wishlist: "northstar_demo_wishlist",
  recent: "northstar_demo_recent",
  session: "northstar_demo_session",
  orders: "northstar_demo_orders"
};

const wait = (value, ms = 80) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

function catalogue() {
  const seedById = new Map(seedProducts.map((product) => [product.id, product]));
  return read(KEYS.catalogue, seedProducts).map((product) => {
    const seed = seedById.get(product.id);
    return seed && !product.image ? { ...product, image: seed.image, imageAlt: seed.imageAlt } : product;
  });
}

function normalizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Northstar shopper",
    role: user.app_metadata?.role || user.user_metadata?.role || "customer"
  };
}

function requireSupabase() {
  if (!supabaseConfigured || !supabase) throw new Error("Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
  return supabase;
}

function scoreForProduct(product, query) {
  const haystack = `${product.name} ${product.category} ${product.description}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0);
}

export const api = {
  async listProducts({ query = "", category = "All", price = "all", rating = "all", availability = "all", sort = "featured", maxPrice = null } = {}) {
    let items = catalogue().filter((product) => category === "All" || product.category === category);
    if (query.trim()) items = items.filter((product) => scoreForProduct(product, query) > 0);
    if (maxPrice) items = items.filter((product) => product.price <= Number(maxPrice));
    if (price === "under-1500") items = items.filter((product) => product.price < 1500);
    if (price === "1500-3000") items = items.filter((product) => product.price >= 1500 && product.price <= 3000);
    if (price === "over-3000") items = items.filter((product) => product.price > 3000);
    if (rating === "4-plus") items = items.filter((product) => product.rating >= 4);
    if (rating === "4.5-plus") items = items.filter((product) => product.rating >= 4.5);
    if (availability === "in-stock") items = items.filter((product) => product.stock > 0);
    if (availability === "low-stock") items = items.filter((product) => product.stock > 0 && product.stock <= 10);
    items = [...items].sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "relevance" && query) return scoreForProduct(b, query) - scoreForProduct(a, query) || b.popularity - a.popularity;
      return b.popularity - a.popularity;
    });
    return wait(items);
  },

  async getProduct(id) {
    return wait(catalogue().find((product) => product.id === id) || null);
  },

  async getRecommendations({ recentIds = [], productId = null } = {}) {
    const items = catalogue();
    const current = items.find((product) => product.id === productId);
    const recentlyViewed = items.filter((product) => recentIds.includes(product.id) && product.id !== productId);
    const sameCategory = current ? items.filter((product) => product.category === current.category && product.id !== current.id) : [];
    const top = items.filter((product) => product.id !== productId).sort((a, b) => b.popularity - a.popularity);
    const pool = [...sameCategory, ...recentlyViewed, ...top];
    const seen = new Set();
    return wait(pool.filter((product) => {
      if (seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    }).slice(0, 8).map((product, index) => ({
      ...product,
      reason: current && product.category === current.category ? `Because you viewed ${current.name}` : index < 2 ? "Trending with thoughtful shoppers" : "A strong match for your discovery trail"
    })));
  },

  async getFrequentlyBought(productId) {
    const items = catalogue();
    const current = items.find((product) => product.id === productId);
    const companionCategories = current?.category === "Workspace" ? ["Reading", "Home"] : current?.category === "Carry" ? ["Wellbeing", "Reading"] : ["Home", "Workspace"];
    return wait(items.filter((product) => companionCategories.includes(product.category) && product.id !== productId).slice(0, 3));
  },

  async getTrending() {
    return wait([...catalogue()].sort((a, b) => b.popularity - a.popularity).slice(0, 4));
  },

  async getResearch() {
    return wait({ ...researchSample, generatedAt: new Date().toISOString() }, 160);
  },

  getSession() {
    return read(KEYS.session, null);
  },

  async hydrateSession() {
    const client = requireSupabase();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    const user = normalizeUser(data.session?.user);
    if (user) write(KEYS.session, user);
    else localStorage.removeItem(KEYS.session);
    return user;
  },

  onAuthStateChange(callback) {
    if (!supabaseConfigured || !supabase) return () => {};
    const { data } = supabase.auth.onAuthStateChange((_event, authUser) => {
      const user = normalizeUser(authUser);
      if (user) write(KEYS.session, user);
      else localStorage.removeItem(KEYS.session);
      callback(user);
    });
    return () => data.subscription.unsubscribe();
  },

  async login({ email, password }) {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    const user = normalizeUser(data.user);
    write(KEYS.session, user);
    return wait(user);
  },

  async register({ name, email, password }) {
    const client = requireSupabase();
    if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
    if (!name.trim() || !email.trim()) throw new Error("Add your name and email to continue.");
    const { data, error } = await client.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { name: name.trim() } }
    });
    if (error) throw error;
    const user = normalizeUser(data.session?.user);
    if (user) write(KEYS.session, user);
    return wait(user ? { user } : { user: null, confirmationRequired: true, email: email.trim().toLowerCase() });
  },

  async logout() {
    const client = requireSupabase();
    const { error } = await client.auth.signOut();
    if (error) throw error;
    localStorage.removeItem(KEYS.session);
  },

  getCart() {
    return read(KEYS.cart, {});
  },

  saveCart(cart) {
    return write(KEYS.cart, cart);
  },

  getWishlist() {
    return read(KEYS.wishlist, []);
  },

  saveWishlist(wishlist) {
    return write(KEYS.wishlist, wishlist);
  },

  getRecent() {
    return read(KEYS.recent, []);
  },

  saveRecent(recent) {
    return write(KEYS.recent, recent);
  },

  getOrders() {
    return read(KEYS.orders, []);
  },

  async placeOrder({ user, items, shipping }) {
    if (!user) throw new Error("Sign in to place a demo order.");
    if (!items.length) throw new Error("Your bag is empty.");
    const currentCatalogue = catalogue();
    const orderItems = items.map(({ id, quantity }) => {
      const product = currentCatalogue.find((item) => item.id === id);
      if (!product || product.stock < quantity) throw new Error(`${product?.name || "An item"} is no longer available in that quantity.`);
      return { id, name: product.name, price: product.price, quantity };
    });
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const delivery = subtotal >= 1499 ? 0 : 99;
    const order = {
      id: `NS-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: "Demo confirmed",
      items: orderItems,
      subtotal,
      delivery,
      total: subtotal + delivery,
      shipping,
      demo: true
    };
    const orders = [order, ...api.getOrders()];
    write(KEYS.orders, orders);
    const updated = currentCatalogue.map((product) => {
      const line = orderItems.find((item) => item.id === product.id);
      return line ? { ...product, stock: product.stock - line.quantity } : product;
    });
    write(KEYS.catalogue, updated);
    return wait(order, 180);
  },

  async addProduct(product) {
    const newProduct = {
      ...product,
      id: `${product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
      price: Number(product.price),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
      rating: 4.2,
      reviewCount: 0,
      popularity: 42,
      stock: Number(product.stock),
      glyph: product.glyph || "✦",
      tone: "green",
      tag: "Demo addition",
      details: product.description,
      colors: ["#dce8d9", "#7ca083"]
    };
    write(KEYS.catalogue, [newProduct, ...catalogue()]);
    return wait(newProduct);
  },

  async deleteProduct(id) {
    write(KEYS.catalogue, catalogue().filter((product) => product.id !== id));
    return wait(true);
  },

  async assistantReply(query) {
    const terms = query.toLowerCase().split(/\W+/).filter((term) => term.length > 2);
    const matches = catalogue().map((product) => ({ product, score: terms.reduce((score, term) => score + (scoreForProduct(product, term) ? 1 : 0), 0) })).filter((item) => item.score).sort((a, b) => b.score - a.score || b.product.rating - a.product.rating).slice(0, 3);
    if (!matches.length) return wait({ text: "I could not find an exact match in the demo catalogue. Try a category like workspace, carry, home, wellbeing, or reading.", products: [] });
    return wait({ text: `I found ${matches.length} considered pick${matches.length > 1 ? "s" : ""}. I ranked them by catalogue relevance and rating — not a live AI model.`, products: matches.map(({ product }) => product) });
  }
};

export const storageKeys = KEYS;
