import { Link } from "react-router-dom";
import { Dialog, DialogPanel } from "@headlessui/react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { FiArrowRight, FiGift, FiMinus, FiPlus, FiShoppingCart, FiTrash2, FiX } from "react-icons/fi";
import { cafeDetails } from "../config/cafe.js";
import { useCart } from "../context/CartContext.jsx";
import { useMenu } from "../context/MenuContext.jsx";
import MenuItemImage from "./MenuItemImage.jsx";
import { formatPrice } from "../data/siteContent.js";

const CartDrawer = ({ open, onClose }) => {
  const { items, subtotal, updateQuantity, clearCart } = useCart();
  const { menuItems } = useMenu();
  const delivery = items.length ? cafeDetails.deliveryFee : 0;
  const packing = items.length ? 10 : 0;
  const taxes = items.length ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal + delivery + packing + taxes;
  const feastTarget = 499;
  const feastProgress = items.length ? Math.min(100, Math.round((subtotal / feastTarget) * 100)) : 0;
  const feastRemaining = Math.max(feastTarget - subtotal, 0);
  const addOns = menuItems.filter((item) => ["Fries", "Beverages", "Coffee"].includes(item.category)).slice(0, 3);

  return (
    <AnimatePresence>
      {open && (
        <Dialog open={open} onClose={onClose} className="fixed inset-0 z-[75]">
        <Motion.div className="fixed inset-0 bg-black/62 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <DialogPanel as={Motion.aside} className="ml-auto flex h-full w-full max-w-[430px] flex-col border-l border-[#8a6428]/55 bg-[#0d0b08] shadow-[0_0_80px_rgba(0,0,0,.55)]" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 220 }}>
            <div className="flex items-center justify-between border-b border-[#8a6428]/35 p-5">
              <div>
                <p className="text-xs font-black uppercase tracking-[.22em] text-[#ffb21c]">Cafe Chaliye</p>
                <h2 className="text-2xl font-black uppercase">Your Cart</h2>
              </div>
              <button type="button" onClick={onClose} aria-label="Close cart" className="grid h-10 w-10 place-items-center rounded-full border border-white/12 text-white/70 transition hover:border-[#ffb21c] hover:text-[#ffb21c]"><FiX /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {!items.length ? (
                <div className="grid min-h-[320px] place-items-center rounded-2xl border border-dashed border-[#8a6428]/55 bg-black/20 p-8 text-center">
                  <div>
                    <FiShoppingCart className="mx-auto text-[#ffb21c]" size={54} />
                    <h3 className="mt-5 text-2xl font-black">Cart is empty</h3>
                    <p className="mt-2 text-sm text-white/52">Add a burger, fries or cold coffee to get started.</p>
                    <button type="button" onClick={onClose} className="mt-6 rounded-lg bg-[#ffb21c] px-5 py-3 font-black text-black">Browse Menu</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="cart-progress mb-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-black uppercase tracking-[.18em] text-[#ffb21c]">Order Mood</p>
                        <p className="mt-1 text-sm text-white/58">{feastRemaining ? `${formatPrice(feastRemaining)} away from a full cafe feast` : "Cafe feast unlocked"}</p>
                      </div>
                      <span className="rounded-full bg-[#ffb21c] px-3 py-1 text-xs font-black text-black">{feastProgress}%</span>
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                      <Motion.span className="block h-full rounded-full bg-gradient-to-r from-[#ffb21c] via-[#ffd071] to-[#d4af37]" initial={{ width: 0 }} animate={{ width: `${feastProgress}%` }} transition={{ duration: 0.55, ease: "easeOut" }} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <Motion.article key={item.id} className="cart-item-row grid grid-cols-[72px_1fr_auto] gap-3 rounded-xl border border-[#8a6428]/35 bg-black/20 p-3" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(index * 0.04, 0.2) }}>
                        <MenuItemImage item={item} className="h-16 w-16 rounded-lg" />
                        <div className="min-w-0">
                          <p className="truncate font-black">{item.name}</p>
                          <p className="mt-1 text-sm text-[#ffd071]">{formatPrice(item.price)}</p>
                          <div className="mt-2 inline-flex items-center rounded-lg border border-[#8a6428]/60 text-[#ffd071]">
                            <button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`} className="px-2 py-1"><FiMinus size={14} /></button>
                            <span className="min-w-8 text-center text-sm font-black">{item.quantity}</span>
                            <button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label={`Add one ${item.name}`} className="px-2 py-1"><FiPlus size={14} /></button>
                          </div>
                        </div>
                        <p className="font-black">{formatPrice(item.price * item.quantity)}</p>
                      </Motion.article>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-[#ffb21c]/35 bg-[#ffb21c]/10 p-4">
                    <div className="flex items-center gap-3">
                      <FiGift className="text-[#ffb21c]" />
                      <div>
                        <p className="font-black">Apply coupon CHALIYE20</p>
                        <p className="text-xs text-white/50">Limited offer. Copy and use at checkout.</p>
                      </div>
                    </div>
                  </div>

                  {addOns.length > 0 && (
                    <div className="mt-5">
                      <p className="font-black uppercase text-[#ffd071]">Recommended Add-ons</p>
                      <div className="mt-3 space-y-3">
                        {addOns.map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#8a6428]/35 bg-black/20 p-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <MenuItemImage item={item} className="h-12 w-12 rounded-md" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-black">{item.name}</p>
                                <p className="text-xs text-[#ffd071]">{formatPrice(item.price)}</p>
                              </div>
                            </div>
                            <button type="button" onClick={() => updateQuantity(item.id, 1)} className="rounded-md bg-[#ffb21c] px-3 py-2 text-xs font-black text-black">Add</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-[#8a6428]/35 p-5">
              {items.length > 0 && (
                <>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-white/58"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                    <div className="flex justify-between text-white/58"><span>Delivery</span><span>{formatPrice(delivery)}</span></div>
                    <div className="flex justify-between text-white/58"><span>Packing</span><span>{formatPrice(packing)}</span></div>
                    <div className="flex justify-between text-white/58"><span>Taxes</span><span>{formatPrice(taxes)}</span></div>
                    <div className="border-t border-dashed border-[#8a6428]/45 pt-3 text-lg font-black"><div className="flex justify-between"><span>Grand Total</span><span className="text-[#ffd071]">{formatPrice(total)}</span></div></div>
                  </div>
                  <div className="mt-4 grid grid-cols-[1fr_auto] gap-3">
                    <Link to="/cart" onClick={onClose} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#ffb21c] px-5 py-3 font-black text-black">Checkout <FiArrowRight /></Link>
                    <button type="button" onClick={clearCart} aria-label="Clear cart" className="grid h-12 w-12 place-items-center rounded-lg border border-red-400/35 text-red-200"><FiTrash2 /></button>
                  </div>
                </>
              )}
            </div>
          </DialogPanel>
        </Motion.div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
