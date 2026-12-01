import { parseIntent } from "./intentParser";
import { matchProducts } from "./productMatcher";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const categoryNames = { workspace: "Workspace", home: "Home", carry: "Carry", wellbeing: "Wellbeing", reading: "Reading" };

function currentTarget(context) {
  return context.selectedProduct || (context.cartLines[0]?.product ?? null);
}

export async function executeCommand(input, context) {
  const intent = parseIntent(input);
  const { products, best, ambiguous } = matchProducts(context.products, intent.query || "");
  if (intent.type === "navigate") {
    const routes = { home: "/", orders: "/orders", account: "/account" };
    context.navigate(routes[intent.target]);
    return { text: `Opening your ${intent.target === "home" ? "homepage" : intent.target}.` };
  }
  if (intent.type === "cart") {
    if (intent.action === "show") return { text: context.cartLines.length ? `Your bag has ${context.cartLines.reduce((sum, line) => sum + line.quantity, 0)} item${context.cartLines.length === 1 ? "" : "s"}, totalling ${money(context.subtotal)}.` : "Your bag is empty." };
    if (intent.action === "clear") { context.setCart({}); return { text: "I cleared your bag." }; }
    const target = currentTarget(context) || best;
    if (!target) return { text: "Tell me which product you want in your bag, or open a product first." };
    if (intent.action === "remove") { context.setCart((cart) => { const next = { ...cart }; delete next[target.id]; return next; }); return { text: `${target.name} is out of your bag.` }; }
    if (!target.stock) return { text: `${target.name} is currently unavailable, so I did not add it.` };
    for (let index = 0; index < Math.min(intent.quantity || 1, target.stock); index += 1) context.addToCart(target);
    return { text: `I added ${intent.quantity > 1 ? `${intent.quantity} units of ` : ""}${target.name} to your bag.`, products: [target] };
  }
  if (intent.type === "wishlist") {
    if (intent.action === "show") {
      const saved = context.products.filter((product) => context.wishlist.includes(product.id));
      return { text: saved.length ? `You have ${saved.length} saved item${saved.length === 1 ? "" : "s"}.` : "Your wishlist is empty.", products: saved };
    }
    const target = currentTarget(context) || best;
    if (!target) return { text: "Tell me which product to save, or open a product first." };
    const alreadySaved = context.wishlist.includes(target.id);
    if (intent.action === "add" && !alreadySaved) context.toggleWishlist(target);
    if (intent.action === "remove" && alreadySaved) context.toggleWishlist(target);
    return { text: `${target.name} is ${intent.action === "add" ? "saved to" : "removed from"} your wishlist.`, products: [target] };
  }
  if (intent.type === "detail") {
    const target = currentTarget(context);
    if (!target) return { text: "Open a product first, then ask me to read its details." };
    return { text: intent.action === "price" ? `${target.name} costs ${money(target.price)}.` : `${target.name}: ${target.description}`, products: [target] };
  }
  if (intent.type === "recommendations") {
    const source = intent.action === "trending" ? await context.getTrending() : await context.getRecommendations();
    const filtered = intent.priceMax ? source.filter((product) => product.price <= intent.priceMax) : source;
    return { text: filtered.length ? `Here are ${intent.action === "trending" ? "some trending picks" : "a few considered picks"}.` : "I could not find a recommendation in that price range.", products: filtered.slice(0, 4) };
  }
  if (intent.type === "filter") {
    if (intent.filter === "category") {
      const category = categoryNames[intent.category];
      if (!category) return { text: "I do not have that category in this catalogue." };
      context.setFilters((filters) => ({ ...filters, price: "all", rating: "all", availability: "all", sort: "featured" }));
      context.navigate(`/category/${intent.category}`);
      return { text: `Showing ${category} products.` };
    }
    if (intent.filter === "discounted") {
      const discounted = context.products.filter((product) => product.oldPrice);
      return { text: `${discounted.length} products currently have a previous price shown.`, products: discounted.slice(0, 4) };
    }
    const filterMap = { "price-asc": { sort: "price-asc" }, "price-desc": { sort: "price-desc" }, rating: { sort: "rating" }, "price-max": { price: intent.priceMax < 1500 ? "under-1500" : intent.priceMax <= 3000 ? "1500-3000" : "over-3000", sort: "price-asc" } };
    if (filterMap[intent.filter]) { context.setFilters((filters) => ({ ...filters, ...filterMap[intent.filter] })); context.navigate("/shop"); return { text: intent.filter === "price-max" ? `Showing products under ${money(intent.priceMax)}.` : "I updated the catalogue sorting." }; }
  }
  if (intent.type === "search") {
    if (!intent.query) return { text: "Tell me what product you would like me to find." };
    if (!products.length) return { text: `I could not find a product matching “${intent.query}”. Try a category or a shorter description.` };
    if (ambiguous) return { text: "I found a few close matches. Choose one below so I do not guess.", products };
    context.navigate(`/shop?q=${encodeURIComponent(intent.query)}`);
    return { text: `I found ${best.name}.`, products };
  }
  return { text: "I can search products, filter the edit, read product details, manage your bag or wishlist, recommend picks, and open storefront pages. Try “find something under 2000 rupees”." };
}
