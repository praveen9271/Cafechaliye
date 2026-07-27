import { createElement, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { FiCoffee, FiGift, FiHome, FiImage, FiLogOut, FiMapPin, FiMenu, FiMoon, FiShoppingBag, FiShoppingCart, FiStar, FiSun, FiUser, FiX } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { cafeDetails } from "../config/cafe.js";
import CartDrawer from "./CartDrawer.jsx";

const links = [
  ["Home", "/", FiHome],
  ["Menu", "/menu", FiCoffee],
  ["Offers", "/offers", FiGift],
  ["Gallery", "/gallery", FiImage],
  ["Reviews", "/reviews", FiStar],
  ["About", "/about", FiUser],
  ["Contact", "/contact", FiMapPin],
];

const mobileLinks = [...links, ["Orders", "/orders", FiShoppingBag]];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { token, user, logout } = useAuth();
  const { count } = useCart();
  const { theme, toggleTheme } = useTheme();
  const dashboard = location.pathname.startsWith("/dashboard");
  const currentPath = `${location.pathname}${location.search}${location.hash}`;
  const authLinkState = { authModal: "login" };
  const lightTheme = theme === "light";
  const ThemeIcon = lightTheme ? FiMoon : FiSun;

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        setCartOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 64);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setOpen(false));
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname]);

  return (
    <>
      <header className={`fixed left-0 right-0 top-0 z-50 px-4 transition-all duration-500 sm:px-6 lg:px-8 ${scrolled || open || lightTheme ? "border-b border-[#d4af37]/12 bg-[#0f0f0f]/88 py-3 shadow-[0_18px_60px_rgba(0,0,0,.24)] backdrop-blur-2xl" : "border-b border-transparent bg-transparent py-5"}`}>
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-5">
          <Link to="/" className="group flex items-center gap-3 transition hover:-translate-y-0.5">
            <span className={`${scrolled ? "h-11 w-11" : "h-12 w-12"} grid place-items-center rounded-full border border-[#d4af37]/42 bg-[#d4af37]/10 text-[#d4af37] shadow-[0_0_28px_rgba(212,175,55,.13)] transition-all duration-500 group-hover:bg-[#d4af37] group-hover:text-black`}><FiCoffee size={24} /></span>
            <span className="font-display text-lg font-black leading-[.88] tracking-tight">
              Cafe<span className="gold-text block text-3xl">Chaliye</span>
              <span className="mt-1 block font-sans text-[9px] font-bold uppercase tracking-[.28em] text-white/42">Local Cafe</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {dashboard ? (
              <>
                <Link to="/" className="relative px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[.22em] text-white/58 transition hover:text-[#d4af37]">Website</Link>
                <Link to="/dashboard" className="relative px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[.22em] text-[#d4af37]">Dashboard</Link>
              </>
            ) : links.map(([label, to]) => {
              const active = location.pathname === to;
              return (
                <Link key={to} to={to} className={`group relative px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[.22em] transition hover:text-[#d4af37] xl:px-4 ${active ? "text-[#d4af37]" : "text-white/58"}`}>
                  {label}
                  <span className="absolute bottom-0 left-3 h-px w-0 bg-gradient-to-r from-[#d4af37] to-[#f4d03f] transition-all duration-300 group-hover:w-[calc(100%-1.5rem)]" />
                  {active && <Motion.span layoutId="active-nav" className="absolute bottom-0 left-3 right-3 h-px rounded-full bg-gradient-to-r from-[#d4af37] to-[#f4d03f]" />}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            {!dashboard && <a href={cafeDetails.directions} target="_blank" rel="noreferrer" className="hidden items-center gap-2 border border-white/10 bg-white/[.035] px-4 py-3 text-xs font-bold uppercase tracking-[.12em] text-white/68 transition hover:-translate-y-0.5 hover:border-[#d4af37] hover:text-[#d4af37] xl:flex"><FiMapPin className="text-[#d4af37]" /> Model Town</a>}
            <button type="button" onClick={toggleTheme} aria-label={`Switch to ${lightTheme ? "dark" : "light"} mode`} className="theme-toggle" title={`Switch to ${lightTheme ? "dark" : "light"} mode`}>
              <ThemeIcon aria-hidden="true" />
            </button>
            {!dashboard && <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart${count ? ` with ${count} items` : ""}`} className={`cart-nav-button ${count > 0 ? "has-items" : ""}`}><FiShoppingCart size={20} />{count > 0 && <span className="cart-count-badge">{count}</span>}</button>}
            {token ? <><span className="hidden text-sm text-white/45 xl:inline">Hi, {user?.name?.split(" ")[0]}</span>{user?.role === "admin" && !dashboard && <Link to="/dashboard" className="btn-gold px-4 py-3 text-[0.68rem]">Dashboard</Link>}<button onClick={logout} aria-label="Log out" className="grid h-11 w-11 place-items-center rounded-full border border-white/12 text-white/65 transition hover:border-[#d4af37] hover:text-[#d4af37]"><FiLogOut /></button></> : <Link to={currentPath} state={authLinkState} className="btn-filled px-5 py-3"><FiUser /> Log in</Link>}
            <button type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label="Toggle navigation" onClick={() => setOpen((value) => !value)} className="grid h-11 w-11 place-items-center border border-white/12 text-white/75 transition hover:border-[#d4af37] hover:text-[#d4af37] lg:hidden">{open ? <FiX /> : <FiMenu />}</button>
          </div>
          <button type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label="Toggle navigation" onClick={() => setOpen((value) => !value)} className="grid h-11 w-11 place-items-center border border-white/12 text-white/75 sm:hidden">{open ? <FiX /> : <FiMenu />}</button>
        </div>

        {open && <Motion.div id="mobile-navigation" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-4 max-w-[1500px] overflow-hidden border border-[#d4af37]/16 bg-[#151515]/98 shadow-2xl backdrop-blur-2xl lg:hidden">
          <div className="grid gap-1 p-3">
            {!dashboard && mobileLinks.map(([label, to, Icon]) => <Link key={to} onClick={() => setOpen(false)} to={to} className={`flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-[.14em] transition hover:bg-white/[.04] hover:text-[#d4af37] ${location.pathname === to ? "text-[#d4af37]" : "text-white/62"}`}>{createElement(Icon, { size: 18 })}{label}</Link>)}
            <button type="button" onClick={toggleTheme} className="mt-2 flex items-center justify-between border border-white/10 px-4 py-3 text-sm font-bold uppercase tracking-[.14em] text-white/72">
              Switch to {lightTheme ? "dark" : "light"} mode
              <ThemeIcon />
            </button>
            {!dashboard && <button type="button" onClick={() => { setOpen(false); setCartOpen(true); }} className="mt-2 flex items-center justify-center gap-2 bg-[#d4af37] px-4 py-3 text-sm font-black uppercase tracking-[.14em] text-black"><FiShoppingCart /> My Cart ({count})</button>}
            {!token ? <Link onClick={() => setOpen(false)} to={currentPath} state={authLinkState} className="mt-2 border border-white/10 px-4 py-3 text-center text-sm font-bold uppercase tracking-[.14em] text-white/72">Log in / Sign up</Link> : <button type="button" onClick={() => { setOpen(false); logout(); }} className="mt-2 border border-white/10 px-4 py-3 text-left text-sm font-bold uppercase tracking-[.14em] text-white/72">Log out</button>}
          </div>
        </Motion.div>}
      </header>

      {!dashboard && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#d4af37]/15 bg-[#0f0f0f]/94 px-3 py-2 backdrop-blur-xl lg:hidden">
          <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
            {links.slice(0, 3).map(([label, to, Icon]) => (
              <Link key={to} to={to} className={`grid place-items-center gap-1 rounded-xl py-2 text-[11px] font-bold ${location.pathname === to ? "bg-[#d4af37] text-black" : "text-white/58"}`}>
                {createElement(Icon, { size: 18 })}
                {label}
              </Link>
            ))}
            <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart${count ? ` with ${count} items` : ""}`} className={`bottom-cart-button ${count > 0 ? "has-items" : ""}`}>
              <FiShoppingCart size={19} />
              Cart
              {count > 0 && <span className="cart-count-badge compact">{count}</span>}
            </button>
          </div>
        </nav>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};

export default Navbar;
