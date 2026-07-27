import { createElement } from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiClock, FiCreditCard, FiFileText, FiTruck } from "react-icons/fi";

const terms = [
  [FiFileText, "Ordering", "Orders placed on the website are requests until Cafe Chaliye confirms them by response, call or WhatsApp."],
  [FiClock, "Preparation time", "Estimated delivery and preparation times are approximate and can change during rush hours or high demand."],
  [FiTruck, "Delivery", "Delivery availability, charges and timing depend on location and cafe operations."],
  [FiCreditCard, "Payment", "Payment options shown in checkout are for ordering flow. Final payment handling should follow cafe confirmation."],
  [FiCheckCircle, "Menu availability", "Items, prices, offers and availability may change based on stock, season and cafe updates."],
];

const Terms = () => (
  <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1000px]">
      <p className="section-label">Customer Policy</p>
      <h1 className="section-title mt-3">Terms & Conditions</h1>
      <p className="section-copy mt-4 max-w-2xl">Basic terms for browsing the Cafe Chaliye website and placing food orders.</p>

      <div className="mt-8 grid gap-4">
        {terms.map(([Icon, title, copy]) => (
          <article key={title} className="glass-card p-6">
            {createElement(Icon, { className: "text-[#d4af37]", size: 26 })}
            <h2 className="font-display mt-4 text-2xl font-black text-[#d4af37]">{title}</h2>
            <p className="mt-3 leading-7 text-white/60">{copy}</p>
          </article>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-[#d4af37]/25 bg-[#d4af37]/10 p-6">
        <h2 className="text-xl font-black uppercase">Need order help?</h2>
        <p className="mt-2 text-white/58">For order confirmation, custom requests or cancellation questions, contact the cafe directly.</p>
        <Link to="/contact" className="btn-filled mt-5 rounded-md px-5 py-3">Contact Cafe</Link>
      </div>
    </div>
  </div>
);

export default Terms;
