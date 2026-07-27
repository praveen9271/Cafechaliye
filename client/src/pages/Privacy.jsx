import { FiLock, FiMail, FiMapPin, FiShield } from "react-icons/fi";
import { cafeDetails } from "../config/cafe.js";

const sections = [
  ["Information we collect", "Name, phone number, delivery address, order notes, cart items and basic account details when you place an order or sign in."],
  ["How we use it", "To prepare orders, confirm delivery, contact you about your order, improve the menu experience and support cafe operations."],
  ["Payments", "Payment choices shown in checkout are used to guide confirmation. Full payment gateway handling should be added through a secure provider."],
  ["Data protection", "Customer data should be kept private, access-controlled and used only for Cafe Chaliye ordering and support purposes."],
];

const Privacy = () => (
  <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1000px]">
      <p className="section-label">Customer Policy</p>
      <h1 className="section-title mt-3">Privacy Policy</h1>
      <p className="section-copy mt-4 max-w-2xl">A simple privacy overview for Cafe Chaliye customers using the website ordering experience.</p>

      <div className="mt-8 grid gap-4">
        {sections.map(([title, copy]) => (
          <article key={title} className="glass-card p-6">
            <FiShield className="text-[#d4af37]" size={26} />
            <h2 className="font-display mt-4 text-2xl font-black text-[#d4af37]">{title}</h2>
            <p className="mt-3 leading-7 text-white/60">{copy}</p>
          </article>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-[#d4af37]/16 bg-white/[.03] p-6">
        <div className="flex flex-col gap-4 sm:flex-row">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#d4af37] text-black"><FiLock /></span>
          <div>
            <h2 className="text-xl font-black uppercase">Contact for privacy requests</h2>
            <p className="mt-2 flex gap-2 text-sm text-white/58"><FiMail className="text-[#d4af37]" /> {cafeDetails.email}</p>
            <p className="mt-2 flex gap-2 text-sm text-white/58"><FiMapPin className="text-[#d4af37]" /> {cafeDetails.address}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default Privacy;
