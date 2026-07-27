import { createElement, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  FiArrowRight,
  FiAward,
  FiClock,
  FiCoffee,
  FiGift,
  FiHeart,
  FiMapPin,
  FiShoppingCart,
  FiStar,
  FiUsers,
} from "react-icons/fi";
import { useMenu } from "../context/MenuContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import MenuItemImage from "../components/MenuItemImage.jsx";
import SafeImage from "../components/SafeImage.jsx";
import SpecialOffers from "../components/SpecialOffers.jsx";
import { ambienceImage, formatPrice, galleryImages, heroImage } from "../data/siteContent.js";

const stats = [
  ["25K+", "Happy Foodies"],
  ["70+", "Cafe Favourites"],
  ["4.8", "Customer Rating"],
  ["15 Min", "Quick Prep"],
];

const reviews = [
  ["Arjun Singh", "The best cafe experience in town. Butter smooth coffee, cozy ambience and food that feels made with care."],
  ["Priya Sharma", "Perfect date-night vibe. Gold-lit interiors, fresh burgers and a menu that photographs beautifully."],
  ["Simran Kaur", "Student special prices with tasty presentation. Cold coffee and peri peri fries are my repeat order."],
];

const categoryTabs = ["All", "Burgers", "Pizza", "Coffee", "Punjabi", "Chinese", "Desserts", "Shakes", "Combos"];
const floatingBadges = [
  [FiCoffee, "Hot Coffee"],
  [FiHeart, "Loaded Burgers"],
  [FiGift, "Daily Deals"],
  [FiStar, "Fresh Shakes"],
  [FiAward, "Cafe Combos"],
  [FiClock, "Quick Prep"],
];

const Home = () => {
  const { menuItems } = useMenu();
  const { updateQuantity } = useCart();
  const [notice, setNotice] = useState("");
  const popularItems = useMemo(() => {
    const popular = menuItems.filter((item) => item.popular);
    return (popular.length ? popular : menuItems).slice(0, 8);
  }, [menuItems]);

  const addItem = (item) => {
    updateQuantity(item.id, 1);
    setNotice(`${item.name} added to cart`);
    window.setTimeout(() => setNotice(""), 1700);
  };

  return (
    <div className="luxury-page overflow-hidden pb-16 text-white lg:pb-0">
      <section id="home" className="relative flex min-h-[calc(100vh-76px)] items-center justify-center overflow-hidden border-b border-[#d4af37]/10 px-4 py-20 text-center sm:px-6 lg:px-8">
        <SafeImage src={heroImage} alt="Cafe Chaliye cozy cafe ambience" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(212,175,55,.12),transparent_58%),radial-gradient(ellipse_at_70%_30%,rgba(230,126,34,.08),transparent_48%),linear-gradient(180deg,rgba(15,15,15,.74),#0f0f0f_92%)]" />

        {floatingBadges.map(([Icon, label], index) => (
          <span
            key={label}
            className="floating-food-card hidden md:flex"
            style={{
              top: `${[15, 20, 68, 70, 42, 38][index]}%`,
              left: index % 2 === 0 ? `${[8, 0, 12, 0, 5, 0][index]}%` : "auto",
              right: index % 2 ? `${[0, 10, 0, 8, 0, 5][index]}%` : "auto",
              animationDelay: `${index * -0.8}s`,
            }}
          >
            {createElement(Icon, { size: 18 })}
            {label}
          </span>
        ))}

        <Motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }} className="relative z-10 mx-auto max-w-5xl">
          <p className="section-label">Punjabi Style Multi Cuisine Cafe</p>
          <h1 className="font-display mt-5 text-[clamp(3.5rem,10vw,9rem)] font-black leading-[.92]">
            Cafe <span className="gold-text">Chaliye</span>
          </h1>
          <p className="font-luxury mx-auto mt-4 max-w-2xl text-[clamp(1.15rem,2.6vw,1.7rem)] italic leading-8 text-white/58">
            Where every meal begins with Chaliye.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link to="/menu" className="btn-filled px-9 py-4"><span>Explore Menu</span><FiArrowRight /></Link>
            <Link to="/offers" className="btn-gold px-9 py-4"><span>View Offers</span><FiGift /></Link>
          </div>
        </Motion.div>

        <div className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
          <span className="text-[0.62rem] font-semibold uppercase tracking-[.35em] text-white/36">Scroll</span>
          <span className="relative h-10 w-px overflow-hidden bg-white/16 after:absolute after:left-0 after:top-[-100%] after:h-full after:w-full after:animate-[marquee_2s_linear_infinite] after:bg-gradient-to-b after:from-transparent after:to-[#d4af37]" />
        </div>
      </section>

      <section className="overflow-hidden border-y border-[#d4af37]/10 bg-white/[.025] py-7">
        <div className="marquee-track">
          {Array.from({ length: 2 }).flatMap((_, group) => ["Craft Coffee", "Loaded Burgers", "Golden Pizza", "Fresh Shakes", "Cafe Combos", "Weekend Offers"].map((item) => (
            <span key={`${group}-${item}`} className="font-display flex items-center gap-7 whitespace-nowrap text-xl text-white/24">
              {item}<span className="h-1.5 w-1.5 rounded-full bg-[#d4af37]" />
            </span>
          )))}
        </div>
      </section>

      <section className="mx-auto grid max-w-[1500px] gap-4 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        {stats.map(([value, label], index) => (
          <Motion.div key={label} className="glass-card p-6 text-center" initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ delay: index * 0.05 }}>
            <p className="gold-text font-display text-4xl font-black">{value}</p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[.22em] text-white/42">{label}</p>
          </Motion.div>
        ))}
      </section>

      <section id="menu" className="mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="section-label">Signature Menu</p>
            <h2 className="section-title mt-3">Popular Picks</h2>
            <p className="section-copy mt-4 max-w-2xl">Crowd-favourite bites, quick cafe comfort and easy cart actions for cravings that cannot wait.</p>
          </div>
          <Link to="/menu" className="btn-gold px-6 py-3">Full Menu <FiArrowRight /></Link>
        </div>
        <div className="category-line mt-8">
          {categoryTabs.map((item) => (
            <Link key={item} to={`/menu?category=${encodeURIComponent(item)}`} className={`category-pill ${item === "All" ? "active" : ""}`}>
              {item}
            </Link>
          ))}
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popularItems.map((item, index) => (
            <Motion.article key={item.id} className="luxury-card group" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ delay: Math.min(index * 0.04, 0.18) }}>
              <div className="relative h-52 overflow-hidden">
                <MenuItemImage item={item} className="menu-image h-full w-full" />
                <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-[#d4af37] to-[#b8860b] px-3 py-1 text-[10px] font-black uppercase text-black">Popular</span>
                <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur"><FiHeart /></span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[.16em] text-white/38">
                  <span className="grid h-4 w-4 place-items-center rounded-sm bg-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-white" /></span>{item.category}
                  <span className="ml-auto inline-flex items-center gap-1 normal-case tracking-normal text-white/40"><FiClock /> {10 + (item.price % 8)} min</span>
                </div>
                <h3 className="mt-3 min-h-12 font-semibold leading-6">{item.name}</h3>
                <div className="mt-2 flex items-center gap-2 text-xs">
                  <span className="flex text-[#d4af37]"><FiStar fill="currentColor" /><FiStar fill="currentColor" /><FiStar fill="currentColor" /><FiStar fill="currentColor" /><FiStar /></span>
                  <span className="text-white/38">4.{(item.price % 7) + 2}</span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xl font-black text-[#d4af37]">{formatPrice(item.price)}</span>
                  <button type="button" onClick={() => addItem(item)} className="add-to-cart-button btn-filled rounded-md px-4 py-2 text-[0.7rem]"><FiShoppingCart /> Add</button>
                </div>
              </div>
            </Motion.article>
          ))}
        </div>
      </section>

      <SpecialOffers />

      <section className="mx-auto grid max-w-[1500px] gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
        <div className="relative min-h-[520px] overflow-hidden rounded-2xl border border-[#d4af37]/16 bg-[#151515]">
          <SafeImage src={ambienceImage} alt="Cafe Chaliye ambience" className="absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/40 to-transparent" />
          <div className="absolute bottom-7 left-7 right-7">
            <p className="section-label">Experience</p>
            <h2 className="font-display mt-3 text-4xl font-black">Gold-lit cafe mood, real local taste.</h2>
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <p className="section-label">Why Chaliye</p>
          <h2 className="section-title mt-3">Made for friends, cravings and quick celebrations.</h2>
          <p className="section-copy mt-5">Dark cafe mood, warm highlights, real food imagery and clear ordering actions keep the experience polished without slowing down the craving.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              [FiCoffee, "Crafted drinks"],
              [FiShoppingCart, "Easy ordering"],
              [FiUsers, "Cafe hangouts"],
              [FiAward, "Pocket friendly"],
            ].map(([Icon, label]) => (
              <div key={label} className="glass-card flex items-center gap-4 p-5">
                {createElement(Icon, { className: "text-[#d4af37]", size: 28 })}
                <span className="font-bold">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="section-label">Cafe Moments</p>
            <h2 className="section-title mt-3">Gallery</h2>
          </div>
          <Link to="/gallery" className="btn-gold px-6 py-3">Open Gallery <FiArrowRight /></Link>
        </div>
        <div className="mt-8 grid auto-rows-[220px] gap-4 md:grid-cols-4">
          {galleryImages.slice(0, 4).map((image, index) => (
            <Motion.div key={image} initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: index * 0.05 }} className={index === 0 ? "md:col-span-2 md:row-span-2" : ""}>
            <Link to="/gallery" className="gallery-item relative block h-full overflow-hidden rounded-xl border border-white/[.07]">
              <SafeImage src={image} alt="Cafe Chaliye gallery" className="h-full w-full object-cover" />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 to-transparent p-5 opacity-0 transition hover:opacity-100">
                <span className="font-display text-xl font-bold text-[#f4d03f]">Cafe Chaliye</span>
              </div>
            </Link>
            </Motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-8">
        <p className="section-label text-center">Customer Love</p>
        <h2 className="section-title mt-3 text-center">What Foodies Say</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {reviews.map(([name, text]) => (
            <article key={name} className="glass-card p-7">
              <div className="flex text-[#d4af37]">{Array.from({ length: 5 }).map((_, index) => <FiStar key={index} fill="currentColor" />)}</div>
              <p className="mt-5 text-sm leading-7 text-white/58">"{text}"</p>
              <p className="mt-6 font-bold">{name}</p>
              <p className="text-xs text-white/35">Verified Customer</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#d4af37]/20 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,.16),transparent_35%),#151515] p-8 text-center md:p-12">
          <FiMapPin className="mx-auto text-[#d4af37]" size={34} />
          <h2 className="font-display mt-5 text-4xl font-black">Ready to order?</h2>
          <p className="section-copy mx-auto mt-3 max-w-xl">Pick your favourites, add them to cart and enjoy Cafe Chaliye's comfort food.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/menu" className="btn-filled px-8 py-4">Order Now <FiShoppingCart /></Link>
            <Link to="/contact" className="btn-gold px-8 py-4">Contact Us <FiArrowRight /></Link>
          </div>
        </div>
      </section>
      <div aria-live="polite" aria-atomic="true" className={`pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#d4af37]/20 bg-[#1c1c1c]/95 px-5 py-3 text-sm font-bold text-white shadow-2xl backdrop-blur transition ${notice ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
        {notice || "Cart updated"}
      </div>
    </div>
  );
};

export default Home;
