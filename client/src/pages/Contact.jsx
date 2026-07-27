import { createElement } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiHelpCircle, FiMail, FiMapPin, FiNavigation, FiPhone, FiStar, FiTruck } from "react-icons/fi";
import { cafeDetails } from "../config/cafe.js";

const Contact = () => (
  <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1500px]">
      <p className="section-label">Visit Or Call</p>
      <h1 className="section-title mt-3">Contact <span className="gold-text">Cafe Chaliye</span></h1>
      <p className="section-copy mt-4 max-w-2xl">Location, timing and ordering details are separated here so customers can find them fast.</p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_.85fr]">
        <div className="rounded-2xl border border-[#d4af37]/16 bg-white/[.03] p-6">
          <h2 className="font-display text-3xl font-black text-[#d4af37]">Reach us</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              [FiMapPin, "Address", cafeDetails.address],
              [FiPhone, "Phone", cafeDetails.phone],
              [FiMail, "Email", cafeDetails.email],
              [FiClock, "Opening Hours", cafeDetails.hours],
            ].map(([Icon, title, copy]) => (
              <div key={title} className="glass-card p-5">
                {createElement(Icon, { className: "text-[#d4af37]", size: 28 })}
                <p className="mt-4 font-black uppercase text-[#d4af37]">{title}</p>
                <p className="mt-2 text-sm leading-6 text-white/66">{copy}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`tel:${cafeDetails.phoneHref}`} className="btn-filled rounded-md px-5 py-3">Call Now</a>
            <a href={cafeDetails.directions} target="_blank" rel="noreferrer" className="btn-gold rounded-md px-5 py-3">Get Directions</a>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-[#d4af37]/25 bg-[#151515] p-6">
            <FiTruck className="text-[#d4af37]" size={42} />
            <h2 className="font-display mt-5 text-4xl font-black">We're Online</h2>
            <p className="mt-4 text-white/64">Place your order from the menu page, review everything in cart, then checkout separately.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/menu" className="btn-filled rounded-md px-6 py-3">Order Now</Link>
              <Link to="/orders" className="btn-gold rounded-md px-6 py-3">Track Order</Link>
            </div>
          </div>

          <div className="relative min-h-[250px] overflow-hidden rounded-2xl border border-[#d4af37]/16 bg-[#141414]">
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(212,175,55,.15)_0_1px,transparent_1px_28px),linear-gradient(45deg,rgba(255,255,255,.05)_0_1px,transparent_1px_32px)]" />
            <div className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#d4af37] text-black shadow-[0_0_40px_rgba(212,175,55,.42)]"><FiNavigation size={26} /></div>
            <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-[#d4af37]/20 bg-black/55 p-4 backdrop-blur">
              <p className="font-black text-[#d4af37]">Map preview</p>
              <p className="mt-1 text-sm text-white/58">Open directions to reach Cafe Chaliye quickly.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          [FiHelpCircle, "Need Help?", "FAQs for ordering, delivery and payment.", "/faq"],
          [FiStar, "Customer Reviews", "See what foodies say about Cafe Chaliye.", "/reviews"],
          [FiTruck, "Track Order", "Follow your order timeline and ETA.", "/orders"],
        ].map(([Icon, title, copy, to]) => (
          <Link key={title} to={to} className="glass-card p-5">
            {createElement(Icon, { className: "text-[#d4af37]", size: 28 })}
            <p className="mt-4 font-black uppercase text-[#d4af37]">{title}</p>
            <p className="mt-2 text-sm leading-6 text-white/58">{copy}</p>
          </Link>
        ))}
      </div>
    </div>
  </div>
);

export default Contact;
