import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { categories, seedProducts } from "./data";
import VoiceAssistant from "./voice/VoiceAssistant";
import { buildShoppingMission } from "./mission";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const categoryBySlug = (slug) => categories.find((category) => category.slug === slug);
const categorySlug = (name) => categories.find((category) => category.name === name)?.slug || "all";

function readLocation() {
  const url = new URL(window.location.href);
  return { path: url.pathname, search: url.search };
}

function parseRoute(location) {
  const parts = location.path.split("/").filter(Boolean);
  const params = new URLSearchParams(location.search);
  if (!parts.length) return { type: "home", params };
  if (parts[0] === "category") return { type: "category", slug: parts[1] || "all", params };
  if (parts[0] === "product") return { type: "product", id: parts[1], params };
  if (parts[0] === "order-confirmation") return { type: "confirmation", id: parts[1], params };
  return { type: parts[0], params };
}

function ProductThumb({ product, className = "mini-art" }) {
  return <span className={`${className} ${product.tone || ""}`}>
    {product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : product.glyph}
  </span>;
}

function App() {
  const [location, setLocation] = useState(readLocation);
  const route = useMemo(() => parseRoute(location), [location]);
  const [catalog, setCatalog] = useState(seedProducts);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [session, setSession] = useState(() => api.getSession());
  const [cart, setCart] = useState(() => api.getCart());
  const [wishlist, setWishlist] = useState(() => api.getWishlist());
  const [recent, setRecent] = useState(() => api.getRecent());
  const [orders, setOrders] = useState(() => api.getOrders());
  const [filters, setFilters] = useState({ price: "all", rating: "all", availability: "all", sort: "featured" });
  const [mobileNav, setMobileNav] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [trending, setTrending] = useState([]);
  const [detailRecommendations, setDetailRecommendations] = useState([]);
  const [frequentlyBought, setFrequentlyBought] = useState([]);
  const [research, setResearch] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ name: "", email: "", address: "", city: "", postal: "" });
  const [authBusy, setAuthBusy] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [adminForm, setAdminForm] = useState({ name: "", category: "Workspace", price: "", oldPrice: "", stock: "12", description: "", glyph: "✦" });
  const [adminBusy, setAdminBusy] = useState(false);

  const query = route.params.get("q") || "";
  const activeCategory = route.type === "category" ? categoryBySlug(route.slug)?.name || "All" : "All";
  const cartLines = useMemo(() => Object.entries(cart).map(([id, quantity]) => ({ product: catalog.find((item) => item.id === id), quantity })).filter((line) => line.product), [cart, catalog]);
  const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const delivery = subtotal === 0 || subtotal >= 1499 ? 0 : 99;
  const total = subtotal + delivery;
  const selectedProduct = route.type === "product" ? catalog.find((product) => product.id === route.id) : null;

  function notify(message) {
    setToast(message);
    window.clearTimeout(window.__northstarToast);
    window.__northstarToast = window.setTimeout(() => setToast(""), 2600);
  }

  function navigate(path) {
    const next = new URL(path, window.location.origin);
    const current = `${window.location.pathname}${window.location.search}`;
    if (`${next.pathname}${next.search}` !== current) {
      window.history.pushState({}, "", `${next.pathname}${next.search}`);
      setLocation({ path: next.pathname, search: next.search });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setMobileNav(false);
  }

  useEffect(() => {
    const onPopState = () => setLocation(readLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    api.hydrateSession().then((user) => {
      if (active) setSession(user);
    }).catch((error) => {
      if (active) notify(error.message);
    });
    const unsubscribe = api.onAuthStateChange((user) => {
      if (active) setSession(user);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setCatalogLoading(true);
    api.listProducts({ query, category: activeCategory, ...filters }).then((items) => {
      if (!cancelled) {
        setCatalog(items);
        setCatalogLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [query, activeCategory, filters]);

  useEffect(() => {
    api.saveCart(cart);
  }, [cart]);

  useEffect(() => {
    api.saveWishlist(wishlist);
  }, [wishlist]);

  useEffect(() => {
    api.saveRecent(recent);
  }, [recent]);

  useEffect(() => {
    api.getRecommendations({ recentIds: recent }).then(setRecommendations);
    api.getTrending().then(setTrending);
  }, [recent]);

  useEffect(() => {
    if (!selectedProduct) {
      setDetailRecommendations([]);
      setFrequentlyBought([]);
      return;
    }
    api.getRecommendations({ recentIds: recent, productId: selectedProduct.id }).then(setDetailRecommendations);
    api.getFrequentlyBought(selectedProduct.id).then(setFrequentlyBought);
    setRecent((items) => [selectedProduct.id, ...items.filter((id) => id !== selectedProduct.id)].slice(0, 5));
  }, [selectedProduct?.id]);

  useEffect(() => {
    if (session) setCheckoutForm((form) => ({ ...form, name: form.name || session.name, email: form.email || session.email }));
  }, [session]);

  useEffect(() => {
    if (route.type === "confirmation" && route.id) setSelectedOrder(api.getOrders().find((order) => order.id === route.id) || null);
  }, [route.type, route.id]);

  useEffect(() => {
    if (route.type === "research" && !research) api.getResearch().then(setResearch);
  }, [route.type, research]);

  function openProduct(product) {
    navigate(`/product/${product.id}`);
  }

  function addToCart(product) {
    if (!product || product.stock < 1) {
      notify("That item is currently out of stock.");
      return;
    }
    setCart((current) => ({ ...current, [product.id]: Math.min(product.stock, (current[product.id] || 0) + 1) }));
    notify(`${product.name} added to your bag.`);
  }

  function updateQuantity(id, delta) {
    setCart((current) => {
      const next = { ...current, [id]: (current[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  function toggleWishlist(product) {
    if (!session) {
      notify("Sign in to save wishlist items.");
      navigate(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setWishlist((current) => current.includes(product.id) ? current.filter((id) => id !== product.id) : [...current, product.id]);
    notify(wishlist.includes(product.id) ? "Removed from your wishlist." : "Saved to your wishlist.");
  }

  function beginCheckout() {
    if (!cartLines.length) {
      notify("Your bag is waiting for something good.");
      return;
    }
    setCartOpen(false);
    navigate(session ? "/checkout" : "/login?next=/checkout");
  }

  async function submitAuth(mode, values) {
    setAuthBusy(true);
    try {
      const result = mode === "login" ? await api.login(values) : await api.register(values);
      if (mode === "register" && result.confirmationRequired) {
        notify("Check your email to confirm your Supabase account, then sign in.");
        navigate("/login");
      } else {
        const user = result.user || result;
        setSession(user);
        notify(mode === "login" ? "Welcome back to Northstar." : "Your Northstar account is ready.");
        navigate(route.params.get("next") || "/account");
      }
    } catch (error) {
      notify(error.message);
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    try {
      await api.logout();
      setSession(null);
      notify("You have been signed out of Northstar.");
      navigate("/");
    } catch (error) {
      notify(error.message);
    }
  }

  async function placeOrder(event) {
    event.preventDefault();
    setCheckoutBusy(true);
    try {
      const order = await api.placeOrder({ user: session, items: cartLines.map(({ product, quantity }) => ({ id: product.id, quantity })), shipping: checkoutForm });
      setCart({});
      setOrders(api.getOrders());
      setCatalog(await api.listProducts({ category: activeCategory, ...filters }));
      notify("Your demo order is confirmed.");
      navigate(`/order-confirmation/${order.id}`);
    } catch (error) {
      notify(error.message);
    } finally {
      setCheckoutBusy(false);
    }
  }

  async function addAdminProduct(event) {
    event.preventDefault();
    setAdminBusy(true);
    try {
      await api.addProduct(adminForm);
      setAdminForm({ name: "", category: "Workspace", price: "", oldPrice: "", stock: "12", description: "", glyph: "✦" });
      setCatalog(await api.listProducts({ category: "All", ...filters }));
      notify("Product added to the local catalogue.");
    } catch (error) {
      notify(error.message);
    } finally {
      setAdminBusy(false);
    }
  }

  async function removeAdminProduct(product) {
    await api.deleteProduct(product.id);
    setCatalog(await api.listProducts({ category: "All", ...filters }));
    notify(`${product.name} removed from the demo catalogue.`);
  }

  const renderPage = () => {
    if (route.type === "home") return <HomePage navigate={navigate} products={trending} catalogue={catalog} recommendations={recommendations} recent={recent} onClearRecent={() => setRecent([])} onProduct={openProduct} onAdd={addToCart} wishlist={wishlist} onWishlist={toggleWishlist} />;
    if (route.type === "shop" || route.type === "category") return <ShopPage navigate={navigate} products={catalog} loading={catalogLoading} query={query} activeCategory={activeCategory} filters={filters} setFilters={setFilters} onProduct={openProduct} onAdd={addToCart} wishlist={wishlist} onWishlist={toggleWishlist} />;
    if (route.type === "product") return selectedProduct ? <ProductPage product={selectedProduct} recommendations={detailRecommendations} frequentlyBought={frequentlyBought} onProduct={openProduct} onAdd={addToCart} wishlist={wishlist} onWishlist={toggleWishlist} navigate={navigate} /> : <NotFound navigate={navigate} label="That product is no longer in the local catalogue." />;
    if (route.type === "wishlist") return <WishlistPage products={catalog.filter((product) => wishlist.includes(product.id))} onProduct={openProduct} onAdd={addToCart} onWishlist={toggleWishlist} wishlist={wishlist} navigate={navigate} session={session} />;
    if (route.type === "checkout") return session ? <CheckoutPage form={checkoutForm} setForm={setCheckoutForm} onSubmit={placeOrder} busy={checkoutBusy} lines={cartLines} subtotal={subtotal} delivery={delivery} total={total} navigate={navigate} /> : <AuthRequired navigate={navigate} />;
    if (route.type === "confirmation") return selectedOrder ? <OrderConfirmationPage order={selectedOrder} navigate={navigate} /> : <NotFound navigate={navigate} label="The demo order could not be found." />;
    if (route.type === "research") return <ResearchPage research={research} onRefresh={() => api.getResearch().then(setResearch)} />;
    if (route.type === "account") return session ? <AccountPage session={session} orders={orders} wishlistCount={wishlist.length} recent={recent} navigate={navigate} logout={logout} /> : <AuthRequired navigate={navigate} />;
    if (route.type === "orders") return session ? <OrdersPage orders={orders} navigate={navigate} /> : <AuthRequired navigate={navigate} />;
    if (route.type === "admin") return session?.role === "admin" ? <AdminPage products={catalog} form={adminForm} setForm={setAdminForm} onSubmit={addAdminProduct} onRemove={removeAdminProduct} busy={adminBusy} /> : <NotFound navigate={navigate} label="Admin access is available from the admin demo account only." />;
    if (route.type === "login" || route.type === "register") return <AuthPage mode={route.type} onSubmit={submitAuth} busy={authBusy} navigate={navigate} />;
    return <NotFound navigate={navigate} label="We could not find that page." />;
  };

  return (
    <div className="app-shell">
      <div className="topline"><span>Northstar / thoughtful finds, smarter discovery</span><span className="topline-right">Demo storefront · No payment details collected</span></div>
      <Header route={route} query={query} session={session} cartCount={cartCount} mobileNav={mobileNav} setMobileNav={setMobileNav} navigate={navigate} onCart={() => setCartOpen(true)} onLogout={logout} />
      <main className="page-frame">{renderPage()}</main>
      <Footer navigate={navigate} />
      <button className="assistant-launcher" aria-label="Open Northstar voice shopping assistant" onClick={() => setAssistantOpen((open) => !open)}><span>●</span><small>Voice shop</small></button>
      {assistantOpen && <VoiceAssistant onClose={() => setAssistantOpen(false)} context={{ products: catalog, selectedProduct, session, cart, cartLines, subtotal, wishlist, navigate, setFilters, addToCart, setCart, toggleWishlist, onProduct: openProduct, getTrending: api.getTrending, getRecommendations: () => api.getRecommendations({ recentIds: recent, productId: selectedProduct?.id }) }} />}
      {cartOpen && <CartDrawer lines={cartLines} count={cartCount} subtotal={subtotal} delivery={delivery} total={total} onClose={() => setCartOpen(false)} onUpdate={updateQuantity} onCheckout={beginCheckout} navigate={navigate} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function Header({ route, query, session, cartCount, mobileNav, setMobileNav, navigate, onCart, onLogout }) {
  const navItems = [
    ["Shop", "/shop"],
    ["Research Lab", "/research"],
    ...(session ? [["Account", "/account"], ["Orders", "/orders"]] : [])
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="wordmark" onClick={() => navigate("/")} aria-label="Northstar home"><span className="wordmark-mark">✳</span><span>northstar</span><i>.</i></button>
        <nav className={`main-nav ${mobileNav ? "is-open" : ""}`} aria-label="Main navigation">
          {navItems.map(([label, href]) => <button key={href} className={route.type === (href === "/" ? "home" : href.slice(1)) ? "active" : ""} onClick={() => navigate(href)}>{label}</button>)}
          {session?.role === "admin" && <button className={route.type === "admin" ? "active" : ""} onClick={() => navigate("/admin")}>Admin</button>}
        </nav>
        <SearchBox query={query} navigate={navigate} />
        <div className="header-actions">
          <button className="icon-button" aria-label="Wishlist" onClick={() => navigate(session ? "/wishlist" : "/login?next=/wishlist")}><span>♡</span></button>
          <button className="bag-button" aria-label="Open shopping bag" onClick={onCart}><span>▢</span>{cartCount > 0 && <b>{cartCount}</b>}</button>
          {session ? <button className="profile-chip" onClick={onLogout}><span>{session.name.slice(0, 1).toUpperCase()}</span><small>{session.name.split(" ")[0]} · sign out</small></button> : <button className="button button-dark button-small" onClick={() => navigate("/login")}>Sign in</button>}
          <button className="menu-button" aria-label="Toggle navigation" onClick={() => setMobileNav((open) => !open)}>{mobileNav ? "×" : "☰"}</button>
        </div>
      </div>
    </header>
  );
}

function SearchBox({ query, navigate }) {
  const [value, setValue] = useState(query);
  const [focused, setFocused] = useState(false);
  const suggestions = seedProducts.filter((product) => value.trim() && `${product.name} ${product.category}`.toLowerCase().includes(value.toLowerCase())).slice(0, 4);
  useEffect(() => setValue(query), [query]);
  function submit(event) {
    event.preventDefault();
    navigate(value.trim() ? `/shop?q=${encodeURIComponent(value.trim())}` : "/shop");
    setFocused(false);
  }
  return <form className="search-box" onSubmit={submit}>
    <span className="search-icon">⌕</span><input aria-label="Search products" value={value} onChange={(event) => setValue(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => window.setTimeout(() => setFocused(false), 120)} placeholder="Search the edit" />
    {focused && value.trim() && <div className="search-suggestions">{suggestions.length ? suggestions.map((product) => <button type="button" key={product.id} onMouseDown={() => { navigate(`/product/${product.id}`); setFocused(false); }}><ProductThumb product={product} /><span><b>{product.name}</b><small>{product.category} · {money(product.price)}</small></span></button>) : <p>No exact match. Press enter to search the edit.</p>}</div>}
  </form>;
}

function HomePage({ navigate, products, catalogue, recommendations, recent, onClearRecent, onProduct, onAdd, wishlist, onWishlist }) {
  return <>
    <section className="hero-section">
      <div className="hero-copy">
        <span className="eyebrow">A MORE CONSIDERED WAY TO SHOP</span>
        <h1>Find your next <em>favourite thing.</em></h1>
        <p>Good products, thoughtfully picked. Discover pieces for work, home, and everything in between — with recommendations that tell you why they belong.</p>
        <div className="hero-actions"><button className="button button-lime" onClick={() => navigate("/shop")}>Explore the collection <span>↗</span></button><button className="quiet-link" onClick={() => navigate("/research")}>How discovery works <span>↗</span></button></div>
        <div className="hero-proof"><span><b>12</b> considered products</span><span><b>4.8</b> average rating</span><span><b>0</b> payment details kept</span></div>
      </div>
      <div className="hero-visual" aria-label="Abstract Northstar product discovery illustration"><div className="orbit-ring ring-one"></div><div className="orbit-ring ring-two"></div><div className="hero-sculpture"><span>✳</span><small>NORTHSTAR<br />DISCOVERY</small></div><div className="floating-card floating-card-top"><span className="tiny-label">SMART DISCOVERY</span><b>Less noise,<br />better picks.</b><i>✦</i></div><div className="floating-card floating-card-bottom"><span className="tiny-label">WHY THIS PICK</span><b>Similar taste,<br />lighter footprint.</b><span className="signal-line"><i></i><i></i><i></i><i></i><i></i></span></div></div>
    </section>
    <section className="benefit-strip"><Benefit icon="✦" title="Curated products" detail="Quality over quantity" /><Benefit icon="⌁" title="Smart discovery" detail="Recommendations with a reason" /><Benefit icon="↗" title="Easy returns" detail="30-day demo policy" /><Benefit icon="◇" title="Secure demo checkout" detail="No real payment details" /></section>
    <ShoppingMission products={catalogue} onAdd={onAdd} onProduct={onProduct} />
    <section className="home-section category-section"><SectionIntro eyebrow="SHOP BY INTENTION" title="Start somewhere good" text="A few places to begin, depending on what you need today." action="See everything" onAction={() => navigate("/shop")} /><div className="category-grid">{categories.slice(1).map((category, index) => <button className={`category-card category-${index + 1}`} key={category.slug} onClick={() => navigate(`/category/${category.slug}`)}><span className="category-number">0{index + 1}</span><span className="category-glyph">{["⌁", "◓", "▱", "◌", "▤"][index]}</span><b>{category.name}</b><small>{category.note}</small><i>↗</i></button>)}</div></section>
    <section className="home-section"><SectionIntro eyebrow="TRENDING NOW" title="The current good stuff" text="Loved by thoughtful shoppers this week." action="Shop the edit" onAction={() => navigate("/shop")} /><div className="product-grid product-grid-four">{products.map((product) => <ProductCard key={product.id} product={product} onProduct={onProduct} onAdd={onAdd} onWishlist={onWishlist} saved={wishlist.includes(product.id)} />)}</div></section>
    <section className="recommendation-banner"><div><span className="eyebrow eyebrow-light">NORTHSTAR INTELLIGENCE</span><h2>Recommendations, without the mystery.</h2><p>Our demo layer looks at category affinity, popularity, and your recent trail to make the next pick feel more considered.</p><button className="button button-outline-light" onClick={() => navigate("/research")}>Visit the Research Lab <span>↗</span></button></div><div className="recommendation-metric"><span>01</span><b>Reason-first</b><p>Every suggestion comes with a plain-English explanation.</p><div className="metric-line"><i></i><i></i><i></i><i></i><i></i><i></i></div></div></section>
    {recent.length > 0 && <section className="home-section recent-section"><SectionIntro eyebrow="YOUR TRAIL" title="Recently viewed" text="A short memory of where you have been." action="Clear trail" onAction={onClearRecent} /><div className="product-grid product-grid-four">{recommendations.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} onProduct={onProduct} onAdd={onAdd} onWishlist={onWishlist} saved={wishlist.includes(product.id)} compact />)}</div></section>}
  </>;
}


function ShoppingMission({ products, onAdd, onProduct }) {
  const presets = [
    { label: "Study desk", prompt: "Build a focused study and coding desk" },
    { label: "Weekend trip", prompt: "Pack a practical weekend travel kit" },
    { label: "Thoughtful gift", prompt: "Find a thoughtful birthday gift" },
    { label: "Evening reset", prompt: "Create a calm evening and rest routine" }
  ];
  const [prompt, setPrompt] = useState("");
  const [budget, setBudget] = useState("5000");
  const [priority, setPriority] = useState("balanced");
  const [mission, setMission] = useState(null);

  function createMission(event) {
    event?.preventDefault();
    if (!prompt.trim()) return;
    setMission(buildShoppingMission({ products, prompt, budget, priority }));
  }

  function addMission() {
    mission?.items.forEach((product) => onAdd(product));
  }

  return <section className="mission-section" aria-labelledby="mission-title">
    <div className="mission-heading">
      <div><span className="eyebrow eyebrow-dark">NORTHSTAR MISSION PLANNER</span><h2 id="mission-title">Shop for the <em>outcome.</em></h2><p>Describe what you are trying to do. Set a spending limit. Northstar assembles a small, explainable kit from the products in this catalogue.</p></div>
      <div className="mission-stamp"><span>NEED</span><b>→</b><span>FIT</span><b>→</b><span> BASKET</span></div>
    </div>
    <form className="mission-form" onSubmit={createMission}>
      <label className="mission-prompt-label" htmlFor="mission-prompt">What are you trying to accomplish?</label>
      <textarea id="mission-prompt" rows="2" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Example: Set up a focused study desk for long coding sessions" />
      <div className="mission-presets" aria-label="Suggested missions">{presets.map((preset) => <button key={preset.label} type="button" className="mission-chip" onClick={() => { setPrompt(preset.prompt); setMission(null); }}>{preset.label} <span>↗</span></button>)}</div>
      <div className="mission-controls">
        <label className="mission-budget">Maximum budget <span>₹</span><input aria-label="Maximum budget in rupees" type="number" min="1" max="100000" step="100" value={budget} onChange={(event) => setBudget(event.target.value)} /></label>
        <label className="mission-priority">Optimise for<select value={priority} onChange={(event) => setPriority(event.target.value)}><option value="balanced">Balanced fit</option><option value="rated">Highest rated</option><option value="value">Lower spend</option></select></label>
        <button className="button button-dark mission-submit" type="submit" disabled={!prompt.trim() || Number(budget) <= 0}>Build my mission <span>↗</span></button>
      </div>
    </form>
    {mission && <div className="mission-results" aria-live="polite">
      <div className="mission-result-top"><div><span className="eyebrow eyebrow-dark">YOUR MISSION / {mission.label.toUpperCase()}</span><h3>{mission.items.length ? `${mission.items.length} picks, one clear plan.` : "No kit fits that budget yet."}</h3><p>{mission.specificMatches ? "Ranked against your stated need, catalogue details, ratings, and selected priority." : "Your request is broad, so these are popular starting points rather than a close intent match. Try one of the suggested missions for a tighter result."}</p></div><div className="mission-budget-meter"><small>PLANNED SPEND</small><b>{money(mission.total)}</b><span>of {money(mission.budget)}</span><div className="mission-meter"><i style={{ width: `${mission.budget ? Math.min(100, (mission.total / mission.budget) * 100) : 0}%` }} /></div><small>{money(mission.remaining)} left</small></div></div>
      {mission.items.length > 0 ? <><div className="mission-picks">{mission.items.map((product, index) => <article className="mission-pick" key={product.id}><button className="mission-pick-image" onClick={() => onProduct(product)} aria-label={`View ${product.name}`}><ProductThumb product={product} className="mission-thumb" /></button><div className="mission-pick-copy"><span className="mission-pick-number">PICK 0{index + 1} · {product.fitScore}% FIT</span><button className="mission-pick-name" onClick={() => onProduct(product)}>{product.name}</button><p>{product.missionReason}</p><b>{money(product.price)}</b></div></article>)}</div><div className="mission-result-actions"><span>Items are selected from available demo stock. No external prices or stock feeds are used.</span><button className="button button-lime" type="button" onClick={addMission}>Add the full kit to bag <span>↗</span></button></div></> : <p className="mission-no-results">Increase the budget or try a different mission. No item was added to your bag.</p>}
    </div>}
  </section>;
}

function ShopPage({ navigate, products, loading, query, activeCategory, filters, setFilters, onProduct, onAdd, wishlist, onWishlist }) {
  const currentCategory = categoryBySlug(categorySlug(activeCategory));
  return <section className="catalogue-page"><div className="catalogue-header"><div><span className="eyebrow eyebrow-dark">{activeCategory === "All" ? "THE COLLECTION" : `CATEGORY / ${activeCategory.toUpperCase()}`}</span><h1>{query ? <>Results for <em>“{query}”</em></> : activeCategory === "All" ? <>Shop the <em>edit.</em></> : <>{activeCategory}<em>.</em></>}</h1><p>{query ? "A local catalogue search, ranked by relevance and rating." : currentCategory?.note || "Everyday essentials, selected with care."}</p></div><button className="button button-outline" onClick={() => navigate("/research")}>How picks are made <span>↗</span></button></div>
    <div className="catalogue-controls"><div className="filter-label"><span>FILTER BY</span><button className="filter-reset" onClick={() => setFilters({ price: "all", rating: "all", availability: "all", sort: "featured" })}>Reset</button></div><div className="filter-group"><select value={filters.price} onChange={(event) => setFilters({ ...filters, price: event.target.value })}><option value="all">Price: any</option><option value="under-1500">Under ₹1,500</option><option value="1500-3000">₹1,500–₹3,000</option><option value="over-3000">Over ₹3,000</option></select><select value={filters.rating} onChange={(event) => setFilters({ ...filters, rating: event.target.value })}><option value="all">Rating: any</option><option value="4-plus">4.0+ stars</option><option value="4.5-plus">4.5+ stars</option></select><select value={filters.availability} onChange={(event) => setFilters({ ...filters, availability: event.target.value })}><option value="all">Availability: any</option><option value="in-stock">In stock</option><option value="low-stock">Low stock</option></select><select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })}><option value="featured">Sort: featured</option><option value="relevance">Sort: relevance</option><option value="popular">Sort: popularity</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="rating">Top rated</option></select></div></div>
    <div className="category-pills">{categories.map((category) => <button key={category.slug} className={(activeCategory === category.name || (category.name === "All" && activeCategory === "All")) ? "selected" : ""} onClick={() => navigate(category.slug === "all" ? "/shop" : `/category/${category.slug}`)}>{category.name}</button>)}</div>
    {loading ? <LoadingGrid /> : products.length ? <div className="product-grid product-grid-four">{products.map((product) => <ProductCard key={product.id} product={product} onProduct={onProduct} onAdd={onAdd} onWishlist={onWishlist} saved={wishlist.includes(product.id)} />)}</div> : <EmptyState title="No products matched that edit." text="Try a broader category or reset the filters." action="Reset filters" onAction={() => setFilters({ price: "all", rating: "all", availability: "all", sort: "featured" })} />}
    <div className="catalogue-footnote"><span className="status-dot"></span> Showing local demo data · ready for a future API swap</div>
  </section>;
}

function ProductPage({ product, recommendations, frequentlyBought, onProduct, onAdd, wishlist, onWishlist, navigate }) {
  return <section className="product-page"><button className="back-link" onClick={() => navigate("/shop")}>← Back to the edit</button><div className="product-detail-layout"><div className={`product-detail-art tone-${product.tone} ${product.image ? "has-photo" : ""}`} style={{ "--tone-a": product.colors[0], "--tone-b": product.colors[1] }}>{product.image ? <img className="product-detail-photo" src={product.image} alt={product.name} /> : <span>{product.glyph}</span>}<small>{product.category.toUpperCase()} / NORTHSTAR EDIT</small></div><div className="product-detail-copy"><div className="detail-meta"><span className="eyebrow eyebrow-dark">{product.category}</span><span className={`availability ${product.stock ? "in-stock" : "out-stock"}`}>{product.stock ? `${product.stock} in stock` : "Restocking soon"}</span></div><h1>{product.name}<em>.</em></h1><div className="detail-rating"><span>★ {product.rating}</span><span>{product.reviewCount} considered reviews</span></div><div className="detail-price"><b>{money(product.price)}</b>{product.oldPrice && <del>{money(product.oldPrice)}</del>} {product.oldPrice && <span>{Math.round((1 - product.price / product.oldPrice) * 100)}% less</span>}</div><p className="detail-lede">{product.description}</p><p className="detail-body">{product.details}</p><div className="detail-actions"><button className="button button-dark" disabled={!product.stock} onClick={() => onAdd(product)}>{product.stock ? "Add to bag" : "Currently unavailable"} <span>+</span></button><button className={`save-button ${wishlist.includes(product.id) ? "saved" : ""}`} onClick={() => onWishlist(product)}>{wishlist.includes(product.id) ? "♥ Saved" : "♡ Save for later"}</button></div><div className="why-pick"><span>✳</span><div><b>Why this pick</b><p>Popular with people who also browse {product.category.toLowerCase()} and reading.</p></div></div></div></div>
    <ProductShelf eyebrow="SIMILAR TO THIS" title="Keep exploring" products={recommendations.slice(0, 4)} onProduct={onProduct} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
    <ProductShelf eyebrow="FREQUENTLY BOUGHT TOGETHER" title="A good pairing" products={frequentlyBought} onProduct={onProduct} onAdd={onAdd} wishlist={wishlist} onWishlist={onWishlist} />
  </section>;
}

function WishlistPage({ products, onProduct, onAdd, onWishlist, wishlist, navigate, session }) {
  return <section className="inner-page"><PageHeading eyebrow="SAVED FOR LATER" title={<>Your <em>wishlist.</em></>} text={session ? "A shortlist for the things you are not ready to forget." : "Sign in to keep a shortlist across visits."} action={session ? null : "Sign in"} onAction={() => navigate("/login?next=/wishlist")} />{products.length ? <div className="product-grid product-grid-four">{products.map((product) => <ProductCard key={product.id} product={product} onProduct={onProduct} onAdd={onAdd} onWishlist={onWishlist} saved={wishlist.includes(product.id)} />)}</div> : <EmptyState title="Your wishlist is still a blank page." text="Tap the heart on something you like and it will appear here." action="Browse the edit" onAction={() => navigate("/shop")} />}</section>;
}

function CheckoutPage({ form, setForm, onSubmit, busy, lines, subtotal, delivery, total, navigate }) {
  return <section className="checkout-page"><PageHeading eyebrow="DEMO CHECKOUT" title={<>Make it <em>yours.</em></>} text="This is a frontend demonstration. No payment information is requested or stored." /><div className="checkout-layout"><form className="checkout-form panel-card" onSubmit={onSubmit}><div className="form-section-heading"><span>01</span><div><b>Delivery details</b><small>Where should we send the good stuff?</small></div></div><div className="form-grid"><Field label="Full name" required><input required minLength="2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field><Field label="Email" required><input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field><Field label="Address" required wide><textarea required minLength="8" rows="3" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></Field><Field label="City" required><input required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></Field><Field label="Postcode" required><input required pattern="[0-9]{5,6}" value={form.postal} onChange={(event) => setForm({ ...form, postal: event.target.value })} /></Field></div><div className="demo-note"><span>✦</span><p><b>Mock checkout only.</b> Your order will be saved in this browser so you can view the confirmation and order history. No real payment is processed.</p></div><button className="button button-dark full-width" disabled={busy}>{busy ? "Confirming your demo order…" : "Place demo order"}<span>→</span></button><button className="text-button" type="button" onClick={() => navigate("/shop")}>Continue browsing</button></form><OrderSummary lines={lines} subtotal={subtotal} delivery={delivery} total={total} /></div></section>;
}

function OrderSummary({ lines, subtotal, delivery, total }) {
  return <aside className="order-summary panel-card"><span className="eyebrow eyebrow-dark">YOUR SELECTION</span><h3>Order summary</h3><div className="summary-lines">{lines.map(({ product, quantity }) => <div className="summary-product" key={product.id}><ProductThumb product={product} /><div><b>{product.name}</b><small>{quantity} × {money(product.price)}</small></div><strong>{money(product.price * quantity)}</strong></div>)}</div><div className="summary-total"><span>Subtotal</span><b>{money(subtotal)}</b><span>Delivery</span><b>{delivery ? money(delivery) : "Free"}</b><strong>Total</strong><strong>{money(total)}</strong></div></aside>;
}

function OrderConfirmationPage({ order, navigate }) {
  return <section className="confirmation-page"><div className="confirmation-mark">✓</div><span className="eyebrow eyebrow-dark">DEMO ORDER CONFIRMED</span><h1>Good choice, <em>{order.shipping?.name?.split(" ")[0] || "friend"}.</em></h1><p className="confirmation-lede">Your local demo order <b>{order.id}</b> is saved. Nothing has been charged and no payment details were requested.</p><div className="confirmation-card panel-card"><div><span className="eyebrow eyebrow-dark">ORDER DETAILS</span><h3>{order.status}</h3><p>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}</p></div><strong>{money(order.total)}</strong></div><div className="confirmation-actions"><button className="button button-dark" onClick={() => navigate("/orders")}>View order history <span>→</span></button><button className="button button-outline" onClick={() => navigate("/shop")}>Keep exploring</button></div></section>;
}

function AccountPage({ session, orders, wishlistCount, recent, navigate, logout }) {
  return <section className="inner-page account-page"><PageHeading eyebrow="YOUR NORTHSTAR ACCOUNT" title={<>A little more <em>you.</em></>} text={`Good to see you, ${session.name.split(" ")[0]}. Your identity is secured by Supabase Auth.`} action="Sign out" onAction={logout} /><div className="account-grid"><div className="account-profile panel-card"><span className="avatar-large">{session.name.slice(0, 1)}</span><span className="eyebrow eyebrow-dark">SUPABASE PROFILE</span><h3>{session.name}</h3><p>{session.email}</p><span className="demo-badge">Authenticated session</span></div><div className="account-stat-card"><span>Saved for later</span><b>{wishlistCount}</b><button onClick={() => navigate("/wishlist")}>Open wishlist →</button></div><div className="account-stat-card"><span>Demo orders</span><b>{orders.length}</b><button onClick={() => navigate("/orders")}>View history →</button></div><div className="account-stat-card"><span>Recent trail</span><b>{recent.length}</b><button onClick={() => navigate("/shop")}>Shop the edit →</button></div></div><div className="account-note"><span>✳</span><div><b>What is still demo-only?</b><p>Supabase handles authentication. Saved orders, cart state, wishlist state, and product changes remain local to this browser until a commerce backend is added.</p></div></div></section>;
}

function OrdersPage({ orders, navigate }) {
  return <section className="inner-page"><PageHeading eyebrow="YOUR ACCOUNT" title={<>Order <em>history.</em></>} text="A record of demo orders saved in this browser." action="Shop more" onAction={() => navigate("/shop")} />{orders.length ? <div className="orders-list">{orders.map((order) => <button className="order-card panel-card" key={order.id} onClick={() => navigate(`/order-confirmation/${order.id}`)}><div><span className="eyebrow eyebrow-dark">{order.id}</span><h3>{order.items[0]?.name}{order.items.length > 1 ? ` + ${order.items.length - 1} more` : ""}</h3><p>{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {order.status}</p></div><strong>{money(order.total)} <span>→</span></strong></button>)}</div> : <EmptyState title="No orders yet." text="Your first demo order will appear here." action="Browse the edit" onAction={() => navigate("/shop")} />}</section>;
}

function ResearchPage({ research, onRefresh }) {
  return <section className="inner-page research-page"><PageHeading eyebrow="DATA ANALYSIS & ALGORITHMS" title={<>Recommendation <em>research lab.</em></>} text="A readable view of the recommendation concepts preserved from the original project. Values below are labelled sample data for this frontend phase — not claims about a live backend or benchmark performance." action="Refresh sample data" onAction={onRefresh} />{!research ? <div className="loading-panel panel-card">Loading sample measurements…</div> : <><div className="research-stats"><Stat label="Catalogue items" value={research.productCount} /><Stat label="Sample interactions" value={research.interactionCount} /><Stat label="Similarity runtime" value={`${research.runtimeMs} ms`} /></div><div className="research-grid"><div className="panel-card research-panel"><span className="eyebrow eyebrow-dark">01 / INTERACTION MATRIX</span><h3>Sampled user × item ratings</h3><p>Rows are seeded user IDs; empty cells represent no observed interaction in this labelled demo sample.</p><div className="matrix-scroll"><table className="matrix-table"><thead><tr><th>User</th>{research.columns.map((column) => <th key={column.id} title={column.name}>{column.id}</th>)}</tr></thead><tbody>{research.matrix.map((row) => <tr key={row.user}><th>{row.user}</th>{row.values.map((value, index) => <td key={index} className={value ? "filled" : "empty"}>{value ?? "·"}</td>)}</tr>)}</tbody></table></div><div className="demo-note"><span>i</span><p>Sample data only. No production interaction records are connected in this phase.</p></div></div><div className="panel-card research-panel"><span className="eyebrow eyebrow-dark">02 / ITEM SIMILARITY</span><h3>Highest sample similarity pairs</h3><p>Cosine-style values are presented as illustrative sample data, not a measured production result.</p><table className="data-table"><thead><tr><th>Product pair</th><th>Sample cosine</th></tr></thead><tbody>{research.similarities.map((similarity) => <tr key={similarity.productA}><td>{similarity.productA}<small>{similarity.productB}</small></td><td><b>{similarity.similarity.toFixed(3)}</b></td></tr>)}</tbody></table><div className="demo-note"><span>i</span><p>Values closer to 1 indicate more similar interaction patterns in the sample.</p></div></div></div><div className="panel-card benchmark-panel"><div><span className="eyebrow eyebrow-dark">03 / EXPERIMENTAL EVALUATION</span><h3>MovieLens benchmark status</h3><p>{research.evaluation.note}</p></div><div className="benchmark-grid"><div><b>RMSE / MAE</b><small>{research.evaluation.status}</small></div><div><b>Precision@10 / Recall@10</b><small>{research.evaluation.status}</small></div><div><b>Live API accuracy</b><small>Not measured in this phase</small></div></div></div></>}</section>;
}

function AdminPage({ products, form, setForm, onSubmit, onRemove, busy }) {
  return <section className="inner-page admin-page"><PageHeading eyebrow="STORE MANAGEMENT / DEMO" title={<>Shape the <em>catalogue.</em></>} text="A frontend-only product management view. Changes persist locally in this browser and do not touch the existing Worker or any database." /><div className="admin-layout"><form className="panel-card admin-form" onSubmit={onSubmit}><span className="eyebrow eyebrow-dark">ADD A PRODUCT</span><h3>New catalogue item</h3><div className="form-stack"><Field label="Product name" required><input required minLength="2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field><Field label="Category" required><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.slice(1).map((category) => <option key={category.name}>{category.name}</option>)}</select></Field><div className="field-row"><Field label="Price" required><input required type="number" min="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></Field><Field label="Stock" required><input required type="number" min="0" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} /></Field></div><Field label="Short description" required><textarea required minLength="12" rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field><Field label="Visual glyph"><input value={form.glyph} onChange={(event) => setForm({ ...form, glyph: event.target.value })} /></Field><button className="button button-dark full-width" disabled={busy}>{busy ? "Adding item…" : "Add catalogue item"}<span>+</span></button></div></form><div className="panel-card inventory-panel"><div className="inventory-heading"><div><span className="eyebrow eyebrow-dark">CURRENT INVENTORY</span><h3>{products.length} local products</h3></div><span className="demo-badge">No backend writes</span></div><div className="inventory-list">{products.map((product) => <div className="inventory-row" key={product.id}><ProductThumb product={product} /><div><b>{product.name}</b><small>{product.category} · {money(product.price)} · {product.stock} in stock</small></div><button className="delete-button" onClick={() => onRemove(product)} aria-label={`Remove ${product.name}`}>×</button></div>)}</div></div></div></section>;
}

function AuthPage({ mode, onSubmit, busy, navigate }) {
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const isLogin = mode === "login";
  return <section className="auth-page"><div className="auth-art"><span className="eyebrow eyebrow-light">NORTHSTAR ACCOUNT</span><h1>Keep the good<br /><em>things close.</em></h1><p>Your wishlist, orders, and discovery trail — connected to your Supabase account.</p><div className="auth-art-note"><span>✳</span><b>Supabase Auth</b><small>Email and password authentication for this frontend.</small></div></div><form className="auth-card panel-card" onSubmit={(event) => { event.preventDefault(); onSubmit(isLogin ? "login" : "register", values); }}><span className="eyebrow eyebrow-dark">{isLogin ? "WELCOME BACK" : "MAKE AN ACCOUNT"}</span><h2>{isLogin ? "Sign in to Northstar" : "Create your account"}</h2><p>{isLogin ? "Pick up where you left off." : "A few details, then you are ready to save the good stuff."}</p>{!isLogin && <Field label="Name" required><input required minLength="2" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /></Field>}<Field label="Email" required><input required type="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></Field><Field label="Password" required><input required type="password" minLength={isLogin ? 1 : 8} value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} /></Field><button className="button button-dark full-width" disabled={busy}>{busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}<span>→</span></button><div className="auth-switch">{isLogin ? "New to Northstar?" : "Already have an account?"}<button type="button" onClick={() => navigate(isLogin ? "/register" : "/login")}>{isLogin ? "Create an account" : "Sign in"}</button></div><div className="demo-credentials"><b>Protected by Supabase Auth</b><span>Your credentials are handled by Supabase.</span><span>Enable Email/Password in Supabase Auth settings.</span></div></form></section>;
}

function AuthRequired({ navigate }) {
  return <section className="auth-required"><div className="empty-icon">✳</div><span className="eyebrow eyebrow-dark">NORTHSTAR ACCOUNT</span><h1>Sign in to continue.</h1><p>Wishlist, checkout, and order history are available after Supabase authentication.</p><button className="button button-dark" onClick={() => navigate("/login")}>Sign in <span>→</span></button></section>;
}

function ProductShelf({ eyebrow, title, products, onProduct, onAdd, wishlist, onWishlist }) {
  if (!products.length) return null;
  return <section className="shelf-section"><SectionIntro eyebrow={eyebrow} title={title} /><div className="product-grid product-grid-four">{products.map((product) => <ProductCard key={product.id} product={product} onProduct={onProduct} onAdd={onAdd} onWishlist={onWishlist} saved={wishlist.includes(product.id)} compact />)}</div></section>;
}

function ProductCard({ product, onProduct, onAdd, onWishlist, saved, compact = false }) {
  return <article className={`product-card ${compact ? "compact" : ""}`}><div className={`product-art tone-${product.tone} ${product.image ? "has-photo" : ""}`} style={{ "--tone-a": product.colors[0], "--tone-b": product.colors[1] }} role="button" tabIndex="0" onClick={() => onProduct(product)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onProduct(product); } }} aria-label={`View ${product.name}`}>{product.image ? <img className="product-photo" src={product.image} alt={product.name} loading="lazy" /> : <span>{product.glyph}</span>}{product.tag && <small>{product.tag}</small>}<button className={`heart-button ${saved ? "saved" : ""}`} onClick={(event) => { event.stopPropagation(); onWishlist(product); }} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}>{saved ? "♥" : "♡"}</button></div><div className="product-info"><span className="product-category">{product.category}</span><button className="product-name" onClick={() => onProduct(product)}>{product.name}</button><div className="product-rating"><span>★ {product.rating}</span><small>({product.reviewCount})</small></div><div className="product-price"><b>{money(product.price)}</b>{product.oldPrice && <del>{money(product.oldPrice)}</del>}<button onClick={() => onAdd(product)} disabled={!product.stock} aria-label={`Add ${product.name} to bag`}>+</button></div>{product.stock === 0 && <span className="stock-muted">Restocking soon</span>}</div></article>;
}

function CartDrawer({ lines, count, subtotal, delivery, total, onClose, onUpdate, onCheckout, navigate }) {
  return <div className="drawer-scrim" onMouseDown={onClose}><aside className="cart-drawer" onMouseDown={(event) => event.stopPropagation()}><div className="drawer-header"><div><span className="eyebrow eyebrow-dark">YOUR SELECTION</span><h2>Shopping bag <em>({count})</em></h2></div><button className="close-button" onClick={onClose}>×</button></div>{lines.length ? <div className="cart-lines">{lines.map(({ product, quantity }) => <div className="cart-line" key={product.id}><ProductThumb product={product} /><div className="cart-line-info"><b>{product.name}</b><small>{money(product.price)} · {product.stock} available</small><div className="quantity-control"><button onClick={() => onUpdate(product.id, -1)}>−</button><span>{quantity}</span><button onClick={() => onUpdate(product.id, 1)}>+</button></div></div><strong>{money(product.price * quantity)}</strong></div>)}</div> : <div className="drawer-empty"><span>✳</span><b>Your bag is waiting.</b><p>Something good will turn up.</p><button className="text-button" onClick={() => { onClose(); navigate("/shop"); }}>Browse the edit →</button></div>}<div className="drawer-summary"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>{delivery ? money(delivery) : "Free"}</b></div><div className="drawer-total"><span>Total</span><b>{money(total)}</b></div><button className="button button-dark full-width" disabled={!lines.length} onClick={onCheckout}>Continue to checkout <span>→</span></button><small>Demo checkout · no payment collected</small></div></aside></div>;
}

function Footer({ navigate }) {
  return <footer className="site-footer"><div className="footer-inner"><div><button className="wordmark footer-wordmark" onClick={() => navigate("/")}><span className="wordmark-mark">✳</span><span>northstar</span><i>.</i></button><p>Thoughtful finds, smarter discovery.<br />A frontend research implementation — demo commerce only.</p></div><div className="footer-links"><div><span>Explore</span><button onClick={() => navigate("/shop")}>Shop the edit</button><button onClick={() => navigate("/research")}>Research Lab</button></div><div><span>Account</span><button onClick={() => navigate("/wishlist")}>Wishlist</button><button onClick={() => navigate("/account")}>Your account</button></div><div><span>Note</span><p>© 2026 Northstar<br />No real payments.</p></div></div></div></footer>;
}

function SectionIntro({ eyebrow, title, text, action, onAction }) {
  return <div className="section-intro"><div><span className="eyebrow eyebrow-dark">{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>{action && <button className="text-button" onClick={onAction}>{action} <span>↗</span></button>}</div>;
}

function PageHeading({ eyebrow, title, text, action, onAction }) {
  return <div className="page-heading"><div><span className="eyebrow eyebrow-dark">{eyebrow}</span><h1>{title}</h1>{text && <p>{text}</p>}</div>{action && <button className="button button-outline" onClick={onAction}>{action} <span>↗</span></button>}</div>;
}

function Benefit({ icon, title, detail }) {
  return <div className="benefit-item"><span>{icon}</span><div><b>{title}</b><small>{detail}</small></div></div>;
}

function Field({ label, children, required = false, wide = false }) {
  return <label className={`form-field ${wide ? "wide" : ""}`}><span>{label}{required && <i>*</i>}</span>{children}</label>;
}

function Stat({ label, value }) {
  return <div className="research-stat"><span>{label}</span><b>{value}</b></div>;
}

function LoadingGrid() {
  return <div className="product-grid product-grid-four">{Array.from({ length: 8 }).map((_, index) => <div className="skeleton-card" key={index}><div className="skeleton-art"></div><div className="skeleton-line"></div><div className="skeleton-line short"></div></div>)}</div>;
}

function EmptyState({ title, text, action, onAction }) {
  return <div className="empty-state"><div className="empty-icon">✳</div><h3>{title}</h3><p>{text}</p>{action && <button className="button button-outline" onClick={onAction}>{action} <span>→</span></button>}</div>;
}

function NotFound({ navigate, label }) {
  return <section className="auth-required"><div className="empty-icon">?</div><span className="eyebrow eyebrow-dark">NORTHSTAR / 404</span><h1>That page wandered off.</h1><p>{label}</p><button className="button button-dark" onClick={() => navigate("/")}>Back home <span>→</span></button></section>;
}

export default App;
