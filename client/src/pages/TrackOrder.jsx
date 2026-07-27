import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { FiCheckCircle, FiClock, FiMapPin, FiPackage, FiPhone, FiTruck, FiUser } from "react-icons/fi";

const steps = [
  ["Order Accepted", "Cafe confirmed your order", true],
  ["Preparing", "Fresh ingredients are being cooked", true],
  ["Cooking", "Chef is finishing your food", true],
  ["Picked Up", "Delivery partner will collect soon", false],
  ["On the Way", "Live route appears here", false],
  ["Delivered", "Enjoy your Cafe Chaliye order", false],
];

const TrackOrder = () => (
  <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1200px]">
      <p className="section-label">Order Status</p>
      <h1 className="section-title mt-3">Track Your Order</h1>
      <p className="section-copy mt-4 max-w-2xl">Animated delivery timeline with ETA, rider details and a live-map style placeholder.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
        <section className="rounded-2xl border border-[#d4af37]/16 bg-white/[.03] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-white/50">Order ID</p>
              <p className="gold-text font-display text-3xl font-black">#CC1025</p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#d4af37]/20 bg-black/25 px-4 py-3">
              <FiClock className="text-[#d4af37]" />
              <span className="text-sm font-bold">ETA: 20-25 min</span>
            </div>
          </div>

          <div className="mt-8 space-y-5">
            {steps.map(([label, copy, done], index) => (
              <div key={label} className="relative flex gap-4">
                {index < steps.length - 1 && <span className="absolute left-5 top-11 h-full w-px bg-[#d4af37]/18" />}
                <Motion.div initial={{ scale: 0.85 }} animate={{ scale: done ? 1 : 0.95 }} className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full ${done ? "bg-emerald-500 text-white" : "bg-white/12 text-white/45"}`}>
                  {done ? <FiCheckCircle /> : index < 4 ? <FiPackage /> : <FiTruck />}
                </Motion.div>
                <div className={`rounded-xl border p-4 ${done ? "border-emerald-500/35 bg-emerald-500/8" : "border-[#d4af37]/14 bg-black/20"}`}>
                  <p className="font-black">{label}</p>
                  <p className="mt-1 text-sm text-white/52">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="relative min-h-[360px] overflow-hidden rounded-2xl border border-[#d4af37]/16 bg-[#141414]">
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(212,175,55,.15)_0_1px,transparent_1px_28px),linear-gradient(45deg,rgba(255,255,255,.05)_0_1px,transparent_1px_32px)]" />
            <div className="absolute left-[18%] top-[28%] grid h-14 w-14 place-items-center rounded-full bg-[#d4af37] text-black shadow-[0_0_40px_rgba(212,175,55,.45)]"><FiMapPin /></div>
            <div className="absolute right-[24%] top-[58%] grid h-14 w-14 place-items-center rounded-full bg-white text-black"><FiTruck /></div>
            <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-[#d4af37]/20 bg-black/55 p-4 backdrop-blur">
              <p className="font-black text-[#d4af37]">Live map preview</p>
              <p className="mt-1 text-sm text-white/58">Map integration placeholder for future rider tracking.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#d4af37]/16 bg-white/[.03] p-5">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-[#d4af37] text-black"><FiUser size={24} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-black">Delivery partner assigned soon</p>
                <p className="text-sm text-white/52">You will see rider name and phone here.</p>
              </div>
              <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-[#d4af37]/35 text-[#d4af37]"><FiPhone /></button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/cart" className="btn-filled rounded-md px-5 py-3">Open Cart</Link>
            <Link to="/menu" className="btn-gold rounded-md px-5 py-3">Continue Shopping</Link>
          </div>
        </section>
      </div>
    </div>
  </div>
);

export default TrackOrder;
