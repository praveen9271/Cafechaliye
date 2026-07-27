import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiClock, FiCopy, FiGift } from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";
import { useMenu } from "../context/MenuContext.jsx";
import MenuItemImage from "./MenuItemImage.jsx";

const weeklyDeals = [
  { day: "Monday", items: ["Pizza Burger", "Regular Fries", "S/W Pet Coke"], price: 250, slug: "classic-pizza" },
  { day: "Tuesday", items: ["Stuffed Garlic Bread", "Veg Wrap", "Mojito"], price: 250, slug: "stuffed-garlic-bread" },
  { day: "Wednesday", items: ["Buy One Get One", "Cafe BOGO Offer"], price: 310, slug: "cafe-special-burger", highlight: "BOGO" },
  { day: "Thursday", items: ["White Pasta", "Paneer Burger", "Vanilla Shake"], price: 250, slug: "white-pasta" },
  { day: "Friday", items: ["Khulad Pizza", "Cold Coffee", "Veg S/W"], price: 250, slug: "khulad-pizza" },
  { day: "Saturday", items: ["Paneer Salad", "Healthy S/W", "Diet Coke"], price: 250, slug: "paneer-sandwich" },
  { day: "Sunday", items: ["2 Burgers", "2 Wraps", "2 Cokes"], price: 250, slug: "paneer-burger" },
];

const SpecialOffers = ({ standalone = false }) => {
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1240);
  const { count } = useCart();
  const { menuItems } = useMenu();

  const weeklyComboCards = useMemo(() => weeklyDeals.map((deal, index) => ({
    ...deal,
    item: menuItems.find((item) => item.slug === deal.slug) || menuItems[index],
  })), [menuItems]);

  useEffect(() => {
    const timer = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const copyCoupon = async () => {
    try {
      await navigator.clipboard.writeText("CHALIYE20");
      setCopied(true);
      setNotice("Coupon CHALIYE20 copied");
      window.setTimeout(() => setCopied(false), 1700);
      window.setTimeout(() => setNotice(""), 1700);
    } catch {
      setCopied(false);
    }
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className={`${standalone ? "" : "mx-auto max-w-[1500px] px-4 py-12 sm:px-6 lg:px-8"}`}>
      <div className="rounded-2xl border border-[#d4af37]/18 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,.1),transparent_32%),rgba(255,255,255,.025)] p-5">
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="section-label">Weekly Combos</p>
            <h3 className="font-display mt-1 text-3xl font-black">Daily Cafe Deals</h3>
          </div>
          {!standalone ? <Link to="/offers" aria-label="View offers" className="grid h-9 w-9 place-items-center rounded-full border border-[#d4af37]/35 text-white/70 transition hover:border-[#d4af37] hover:text-[#d4af37]"><FiArrowRight /></Link> : <Link to="/contact" className="btn-gold px-5 py-3 text-[0.68rem]">For enquiries</Link>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <article className="relative min-h-[310px] overflow-hidden rounded-xl border border-[#d4af37]/35 bg-[linear-gradient(135deg,#1c1c1c,#252525)] p-5 text-white shadow-[0_18px_60px_rgba(0,0,0,.2)] before:absolute before:-right-20 before:-top-20 before:h-52 before:w-52 before:rounded-full before:bg-[#d4af37]/10">
            <span className="relative z-10 inline-flex items-center gap-2 rounded-full bg-black/24 px-3 py-1 text-xs font-black"><FiClock /> Ends in {minutes}:{seconds}</span>
            <p className="relative z-10 mt-6 text-sm font-bold uppercase tracking-[.18em] text-white/55">First Order</p>
            <p className="gold-text relative z-10 font-display mt-1 text-5xl font-black">20% Off</p>
            <p className="relative z-10 mt-3 text-sm font-semibold">Use code: CHALIYE20</p>
            <div className="relative z-10 mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={copyCoupon} className="btn-filled rounded-md px-4 py-2 text-[0.68rem]"><FiCopy /> {copied ? "Copied" : "Copy Code"}</button>
              <Link to="/menu" className="btn-gold rounded-md px-4 py-2 text-[0.68rem]">Order Now</Link>
            </div>
            <FiGift className="absolute bottom-4 right-5 text-[#d4af37]/20" size={86} />
          </article>
          {weeklyComboCards.map((deal) => (
            <article key={deal.day} className="group overflow-hidden rounded-xl border border-white/[.07] bg-black/22 transition hover:-translate-y-1 hover:border-[#d4af37]/35 hover:bg-white/[.04]">
              <div className="relative h-36 overflow-hidden bg-[#111]">
                {deal.item && <MenuItemImage item={deal.item} className="h-full w-full transition duration-700 group-hover:scale-110" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/28 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-[#d4af37] px-3 py-1 text-[10px] font-black uppercase text-black">{deal.highlight || "Combo"}</span>
                <span className="absolute bottom-3 left-3 font-display text-3xl font-black text-white">{deal.day}</span>
              </div>
              <div className="p-4">
              <ul className="min-h-[76px] space-y-1 text-sm font-semibold leading-5 text-white/78">
                {deal.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="mt-4 border-t border-white/10 pt-3 text-sm font-black uppercase tracking-[.12em] text-white/45">In Just</p>
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="font-display text-3xl font-black text-white">Rs. {deal.price}</p>
                <Link to={`/menu?search=${encodeURIComponent(deal.items[0])}`} className="btn-filled rounded-md px-3 py-2 text-[0.62rem]">Order</Link>
              </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {standalone && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="btn-gold rounded-md px-5 py-3"><FiArrowLeft /> Back Home</Link>
          <Link to="/cart" className="btn-filled rounded-md px-5 py-3">Cart ({count}) <FiArrowRight /></Link>
        </div>
      )}

      <div aria-live="polite" aria-atomic="true" className={`pointer-events-none fixed bottom-10 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#d4af37]/20 bg-[#1c1c1c]/95 px-5 py-2.5 text-sm font-bold text-white shadow-2xl transition ${notice ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
        {notice || "Cart updated"}
      </div>
    </section>
  );
};

export default SpecialOffers;
