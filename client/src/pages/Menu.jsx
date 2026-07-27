import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { FiClock, FiHeart, FiSearch, FiShoppingCart, FiSliders, FiStar, FiX } from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";
import { useMenu } from "../context/MenuContext.jsx";
import MenuItemImage from "../components/MenuItemImage.jsx";
import ProductDetailsModal from "../components/ProductDetailsModal.jsx";
import { formatPrice } from "../data/siteContent.js";

const categoryTabs = ["All", "Burgers", "Pizza", "Coffee", "Punjabi", "Chinese", "Desserts", "Shakes", "Combos"];

const matchesCategory = (item, category) => {
  if (category === "All") return true;
  if (category === "Burgers") return item.category === "Burger";
  if (category === "Pizza") return item.category === "Pizza";
  if (category === "Coffee") return item.category === "Coffee";
  if (category === "Punjabi") return ["Paneer", "Tandoori", "Makhani", "Achari"].some((word) => item.name.toLowerCase().includes(word.toLowerCase()));
  if (category === "Chinese") return ["chilli", "manchurian", "noodles", "schezwan"].some((word) => item.name.toLowerCase().includes(word));
  if (category === "Desserts") return ["sweet", "chocolate", "brownie", "dessert"].some((word) => item.name.toLowerCase().includes(word));
  if (category === "Shakes") return item.name.toLowerCase().includes("shake");
  if (category === "Combos") return item.popular || item.name.toLowerCase().includes("special");
  return item.category === category;
};

const Menu = () => {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState(() => categoryTabs.includes(searchParams.get("category")) ? searchParams.get("category") : "All");
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [popularOnly, setPopularOnly] = useState(false);
  const [fastOnly, setFastOnly] = useState(false);
  const [priceCap, setPriceCap] = useState(250);
  const [notice, setNotice] = useState("");
  const [wishlist, setWishlist] = useState(new Set());
  const { items: cartItems, count, updateQuantity } = useCart();
  const { loading, menuItems } = useMenu();

  const recommended = useMemo(() => menuItems.filter((item) => item.popular).slice(0, 4), [menuItems]);
  const visibleItems = useMemo(() => menuItems.filter((item) => {
    const term = search.trim().toLowerCase();
    const searchMatch = !term || item.name.toLowerCase().includes(term) || item.category.toLowerCase().includes(term);
    const categoryMatch = matchesCategory(item, category);
    const priceMatch = item.price <= priceCap;
    const popularMatch = !popularOnly || item.popular;
    const prep = 10 + (item.price % 8);
    const fastMatch = !fastOnly || prep <= 14;
    return searchMatch && categoryMatch && priceMatch && popularMatch && fastMatch;
  }), [category, fastOnly, menuItems, popularOnly, priceCap, search]);

  const quantityFor = (id) => cartItems.find((item) => item.id === id)?.quantity || 0;

  const addItem = (item) => {
    updateQuantity(item.id, 1);
    setNotice(`${item.name} added to cart`);
    window.setTimeout(() => setNotice(""), 1800);
  };

  const toggleWishlist = (item) => {
    setWishlist((current) => {
      const next = new Set(current);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
    setNotice(`${item.name} ${wishlist.has(item.id) ? "removed from" : "added to"} wishlist`);
    window.setTimeout(() => setNotice(""), 1500);
  };

  return (
    <div className="luxury-page min-h-screen pb-24 text-white lg:pb-10">
      <section className="relative overflow-hidden border-b border-[#d4af37]/10 px-4 pb-7 pt-10 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_22%_0%,rgba(212,175,55,.16),transparent_36%),radial-gradient(ellipse_at_80%_10%,rgba(231,76,60,.08),transparent_34%)]" />
        <div className="relative mx-auto max-w-[1500px]">
          <div className="mx-auto max-w-3xl text-center">
            <p className="section-label">Order Fresh</p>
            <h1 className="section-title mt-3">Cafe Chaliye <span className="gold-text">Menu</span></h1>
            <p className="section-copy mx-auto mt-4 max-w-2xl">From sizzling Punjabi flavors to global favorites - crafted with love, served with pride.</p>
          </div>
          <div className="category-full-wrap mx-auto mt-7">
            {categoryTabs.map((item) => (
              <button key={item} type="button" onClick={() => setCategory(item)} className={`category-pill ${category === item ? "active" : ""}`}>
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="sticky top-[73px] z-40 border-b border-[#d4af37]/10 bg-[#0f0f0f]/90 px-4 py-3 backdrop-blur-2xl sm:px-6 lg:px-8">
        <div className="menu-toolbar mx-auto flex max-w-[1500px] items-center justify-between gap-3">
          <label className="menu-search" aria-label="Search menu">
            <FiSearch size={18} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search coffee, burger, pizza..." />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="menu-search-clear"><FiX size={16} /></button>}
          </label>
          <button type="button" onClick={() => setFiltersOpen(true)} className="btn-gold rounded-full px-5 py-3"><FiSliders /> Filters</button>
          <Link to="/cart" className="btn-filled rounded-full px-5 py-3"><FiShoppingCart /> Cart ({count})</Link>
        </div>
      </div>

      <main className="mx-auto max-w-[1500px] px-4 py-9 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="section-label">{visibleItems.length} items found</p>
            <h2 className="font-display mt-2 text-3xl font-black">Signature Cafe Favourites</h2>
          </div>
          {(search || category !== "All") && (
            <button type="button" onClick={() => { setSearch(""); setCategory("All"); }} className="text-sm font-bold text-[#d4af37]">Reset search</button>
          )}
        </div>

        {loading && null}

        {!loading && visibleItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#d4af37]/28 bg-white/[.03] p-12 text-center">
            <FiSearch className="mx-auto text-[#d4af37]" size={42} />
            <h2 className="font-display mt-4 text-3xl font-black">No dishes found</h2>
            <p className="mt-2 text-white/50">Try another category, lower the price filter, or search for coffee.</p>
            <button type="button" onClick={() => { setSearch(""); setCategory("All"); setPriceCap(250); setPopularOnly(false); setFastOnly(false); }} className="btn-filled mt-6 rounded-md px-6 py-3">Reset filters</button>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item, index) => {
            const quantity = quantityFor(item.id);
            const prep = 10 + (item.price % 8);
            const rating = `4.${(item.price % 7) + 2}`;
            const activeWish = wishlist.has(item.id);
            return (
              <Motion.article key={item.id} layout className="luxury-card group relative" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.02, 0.18) }}>
                <button type="button" onClick={() => setSelectedItem(item)} className="relative block h-52 w-full overflow-hidden text-left">
                  <MenuItemImage item={item} className="menu-image h-full w-full" />
                  <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-[#d4af37] to-[#b8860b] px-3 py-1 text-[10px] font-black uppercase text-black">{item.popular ? "Popular" : "Veg"}</span>
                </button>
                <button type="button" onClick={() => toggleWishlist(item)} aria-label="Wishlist" className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border backdrop-blur transition ${activeWish ? "border-red-500 bg-red-500 text-white" : "border-white/10 bg-black/50 text-white hover:border-[#d4af37] hover:text-[#d4af37]"}`}>
                  <FiHeart fill={activeWish ? "currentColor" : "none"} />
                </button>
                <div className="p-4">
                  <div className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[.16em] text-white/38">
                    <span className="grid h-4 w-4 place-items-center rounded-sm bg-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-white" /></span>{item.category}
                    <span className="ml-auto inline-flex items-center gap-1 normal-case tracking-normal text-white/40"><FiClock /> {prep} min</span>
                  </div>
                  <h3 className="mt-3 min-h-12 font-semibold leading-6">{item.name}</h3>
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <span className="flex text-[#d4af37]"><FiStar fill="currentColor" /><FiStar fill="currentColor" /><FiStar fill="currentColor" /><FiStar fill="currentColor" /><FiStar /></span>
                    <span className="text-white/38">{rating}</span>
                    <span className="text-white/28">- {220 + item.price} cal</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xl font-black text-[#d4af37]">{formatPrice(item.price)}</span>
                    <button type="button" onClick={() => addItem(item)} className="add-to-cart-button btn-filled rounded-md px-4 py-2 text-[0.7rem]">
                      <FiShoppingCart />
                      {quantity ? `Add (${quantity})` : "Add"}
                    </button>
                  </div>
                </div>
              </Motion.article>
            );
          })}
        </div>
      </main>

      <AnimatePresence>
        {filtersOpen && (
        <Motion.div className="fixed inset-0 z-[70] bg-black/68 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Motion.aside className="ml-auto h-full w-full max-w-sm border-l border-[#d4af37]/18 bg-[#121212] p-5 shadow-2xl" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 230 }}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl font-black">Filters</h2>
              <button type="button" onClick={() => setFiltersOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-white/12"><FiX /></button>
            </div>
            <div className="mt-6 space-y-5">
              {[
                ["Popular Only", popularOnly, setPopularOnly],
                ["Fast Prep", fastOnly, setFastOnly],
              ].map(([label, value, setter]) => (
                <label key={label} className="flex items-center justify-between rounded-xl border border-white/[.07] bg-white/[.035] p-4 font-bold">
                  {label}
                  <input type="checkbox" checked={value} onChange={(event) => setter(event.target.checked)} className="h-5 w-5 accent-[#d4af37]" />
                </label>
              ))}
              <label className="block rounded-xl border border-white/[.07] bg-white/[.035] p-4">
                <span className="font-bold">Price up to {formatPrice(priceCap)}</span>
                <input type="range" min="50" max="250" step="10" value={priceCap} onChange={(event) => setPriceCap(Number(event.target.value))} className="mt-4 w-full accent-[#d4af37]" />
              </label>
              <button type="button" onClick={() => setFiltersOpen(false)} className="btn-filled w-full rounded-lg py-3">Apply Filters</button>
            </div>
          </Motion.aside>
        </Motion.div>
        )}
      </AnimatePresence>

      <ProductDetailsModal item={selectedItem} onAdd={addItem} onClose={() => setSelectedItem(null)} recommended={recommended} />

      {count > 0 && (
        <Link to="/cart" aria-label={`Open cart with ${count} items`} className="floating-cart-fab fixed bottom-24 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#b8860b] font-black text-black shadow-[0_12px_40px_rgba(212,175,55,.28)] lg:bottom-6">
          <FiShoppingCart size={25} />
          <span className="cart-count-badge">{count}</span>
        </Link>
      )}
      <div aria-live="polite" aria-atomic="true" className={`pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#d4af37]/20 bg-[#1c1c1c]/95 px-5 py-3 text-sm font-bold text-white shadow-2xl backdrop-blur transition ${notice ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
        {notice || "Cart updated"}
      </div>
    </div>
  );
};

export default Menu;
