import { Link } from "react-router-dom";
import { Disclosure, DisclosureButton, DisclosurePanel } from "@headlessui/react";
import { FiChevronDown, FiHelpCircle, FiMessageCircle } from "react-icons/fi";
import { cafeDetails } from "../config/cafe.js";

const faqs = [
  ["How do I place an order?", "Open the menu, add items to cart, enter contact and delivery details, then place the order. The cafe confirms by call or WhatsApp."],
  ["Is online payment available?", "The UI supports UPI, card, wallet and cash choices. Final payment confirmation depends on cafe acceptance."],
  ["How long does delivery take?", "Most local orders are estimated at 20-25 minutes, depending on distance and preparation load."],
  ["Can I customize items?", "Product details support add-ons, spice level and quantity. Backend customization persistence can be added next."],
  ["Is the menu vegetarian?", "Cafe Chaliye is presented as a pure vegetarian cafe experience in the current UI."],
  ["Where is Cafe Chaliye located?", cafeDetails.address],
];

const Faq = () => (
    <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1000px]">
        <p className="section-label">Help Center</p>
        <h1 className="section-title mt-3">Frequently Asked Questions</h1>
        <p className="section-copy mt-4 max-w-2xl">Quick answers for ordering, delivery, payment and Cafe Chaliye support.</p>

        <div className="mt-8 space-y-3">
          {faqs.map(([question, answer], index) => (
            <Disclosure key={question} as="article" defaultOpen={index === 0} className="overflow-hidden rounded-2xl border border-[#d4af37]/16 bg-white/[.03]">
              {({ open }) => (
              <>
              <DisclosureButton className="flex w-full items-center justify-between gap-4 p-5 text-left">
                <span className="flex items-center gap-3 font-black"><FiHelpCircle className="text-[#d4af37]" /> {question}</span>
                <FiChevronDown className={`shrink-0 text-[#d4af37] transition ${open ? "rotate-180" : ""}`} />
              </DisclosureButton>
              <DisclosurePanel className="border-t border-[#d4af37]/12 px-5 py-4 text-sm leading-7 text-white/60">{answer}</DisclosurePanel>
              </>
              )}
            </Disclosure>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[#d4af37]/25 bg-[#d4af37]/10 p-6">
          <FiMessageCircle className="text-[#d4af37]" size={30} />
          <h2 className="font-display mt-4 text-3xl font-black">Still need help?</h2>
          <p className="mt-2 text-white/58">Contact the cafe directly for order confirmation, delivery questions or custom requests.</p>
          <Link to="/contact" className="btn-filled mt-5 rounded-md px-5 py-3">Contact Cafe</Link>
        </div>
      </div>
    </div>
  );

export default Faq;
