import { useMemo, useState } from "react";
import { Dialog, DialogPanel } from "@headlessui/react";
import { FiClock, FiMinus, FiPlus, FiStar, FiX } from "react-icons/fi";
import { AnimatePresence, motion as Motion } from "framer-motion";
import MenuItemImage from "./MenuItemImage.jsx";
import { formatPrice } from "../data/siteContent.js";

const spiceLevels = ["Mild", "Medium", "Spicy"];
const addOns = ["Extra cheese", "Extra sauce", "Extra toppings"];

const ProductDetailsModal = ({ item, onAdd, onClose, recommended = [] }) => {
  const [quantity, setQuantity] = useState(1);
  const [spice, setSpice] = useState("Medium");
  const [selectedAddOns, setSelectedAddOns] = useState([]);

  const nutrition = useMemo(() => ({
    calories: 220 + (item?.price || 0),
    protein: 8 + ((item?.price || 0) % 9),
    prep: 10 + ((item?.price || 0) % 8),
  }), [item]);

  const toggleAddon = (name) => {
    setSelectedAddOns((current) => current.includes(name) ? current.filter((entry) => entry !== name) : [...current, name]);
  };

  const submit = () => {
    if (!item) return;
    for (let index = 0; index < quantity; index += 1) onAdd(item);
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <Dialog open={Boolean(item)} onClose={onClose} className="fixed inset-0 z-[80]">
        <Motion.div className="fixed inset-0 bg-black/72 px-4 py-6 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <DialogPanel as={Motion.div} aria-label={`${item.name} details`} className="mx-auto grid max-h-[92vh] max-w-5xl overflow-hidden rounded-2xl border border-[#8a6428]/60 bg-[#0f0d0a] shadow-[0_30px_90px_rgba(0,0,0,.6)] lg:grid-cols-[.95fr_1.05fr]" initial={{ y: 28, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 18, scale: 0.98 }}>
            <div className="relative min-h-[320px]">
              <MenuItemImage item={item} className="absolute inset-0 h-full w-full" />
              <button type="button" onClick={onClose} aria-label="Close product details" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-[#ffb21c] hover:text-black"><FiX /></button>
              {item.popular && <span className="absolute left-4 top-4 rounded-full bg-[#ffb21c] px-4 py-2 text-xs font-black uppercase text-black">Bestseller</span>}
            </div>

            <div className="overflow-y-auto p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[.2em] text-[#ffb21c]">{item.category}</p>
                  <h2 className="mt-2 text-3xl font-black uppercase">{item.name}</h2>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/14 px-3 py-1 text-emerald-200"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Pure Veg</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ffb21c]/12 px-3 py-1 text-[#ffd071]"><FiStar fill="currentColor" /> 4.{(item.price % 7) + 2} rating</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/8 px-3 py-1 text-white/70"><FiClock /> {nutrition.prep} min</span>
                  </div>
                </div>
                <p className="shrink-0 text-2xl font-black text-[#ffd071]">{formatPrice(item.price)}</p>
              </div>

              <p className="mt-5 leading-7 text-white/62">{item.description}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  ["Calories", `${nutrition.calories} kcal`],
                  ["Protein", `${nutrition.protein}g`],
                  ["Reviews", `${(item.price % 89) + 21}+`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg border border-[#8a6428]/45 bg-black/20 p-4">
                    <p className="text-xs text-white/45">{label}</p>
                    <p className="mt-1 font-black text-[#ffd071]">{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <p className="font-black uppercase">Customize</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {addOns.map((name) => (
                    <label key={name} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm font-bold transition ${selectedAddOns.includes(name) ? "border-[#ffb21c] bg-[#ffb21c]/12 text-[#ffd071]" : "border-[#8a6428]/45 bg-black/20 text-white/68"}`}>
                      <input type="checkbox" checked={selectedAddOns.includes(name)} onChange={() => toggleAddon(name)} className="accent-[#ffb21c]" />
                      {name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="font-black uppercase">Spice Level</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {spiceLevels.map((level) => (
                    <button key={level} type="button" onClick={() => setSpice(level)} className={`rounded-full border px-4 py-2 text-sm font-black transition ${spice === level ? "border-[#ffb21c] bg-[#ffb21c] text-black" : "border-[#8a6428]/55 text-white/65"}`}>{level}</button>
                  ))}
                </div>
              </div>

              {recommended.length > 0 && (
                <div className="mt-6">
                  <p className="font-black uppercase">Recommended with this</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {recommended.slice(0, 2).map((entry) => (
                      <div key={entry.id} className="flex items-center gap-3 rounded-lg border border-[#8a6428]/45 bg-black/20 p-3">
                        <MenuItemImage item={entry} className="h-14 w-14 rounded-md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-black">{entry.name}</p>
                          <p className="text-xs text-[#ffd071]">{formatPrice(entry.price)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-col gap-3 border-t border-[#8a6428]/35 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex w-fit items-center rounded-lg border border-[#8a6428]/60 text-[#ffd071]">
                  <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="p-3" aria-label="Decrease quantity"><FiMinus /></button>
                  <span className="min-w-10 text-center font-black">{quantity}</span>
                  <button type="button" onClick={() => setQuantity((value) => value + 1)} className="p-3" aria-label="Increase quantity"><FiPlus /></button>
                </div>
                <button type="button" onClick={submit} className="rounded-lg bg-[#ffb21c] px-7 py-4 font-black text-black transition hover:bg-[#ffc64a]">
                  Add {quantity} to Cart - {formatPrice(item.price * quantity)}
                </button>
              </div>
            </div>
          </DialogPanel>
        </Motion.div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default ProductDetailsModal;
