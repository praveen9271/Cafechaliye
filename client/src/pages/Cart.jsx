import { createElement, useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import {
FiArrowLeft, FiCheck, FiCopy, FiCreditCard, FiHome, FiMapPin, FiMessageCircle, FiMinus,
FiPackage, FiPercent, FiPhone, FiPlus, FiShoppingCart, FiTrash2, FiUser,
} from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { cafeDetails } from "../config/cafe.js";
import API from "../services/api.js";
import MenuItemImage from "../components/MenuItemImage.jsx";

const Cart = () => {
const { items, subtotal, updateQuantity, clearCart } = useCart();
const { user } = useAuth();
const [orderType, setOrderType] = useState("delivery");
const [placed, setPlaced] = useState(false);
const [order, setOrder] = useState(null);
const [confirmedOrderText, setConfirmedOrderText] = useState("");
const [submitting, setSubmitting] = useState(false);
const [error, setError] = useState("");
const [copied, setCopied] = useState(false);
const initialCheckout = (() => {
try {
const saved = JSON.parse(localStorage.getItem("cafe-chaliye-checkout"));
return { name: user?.name || saved?.name || "", phone: saved?.phone || "", address: saved?.address || "", note: "", coupon: "", payment: "cash" };
} catch {
return { name: user?.name || "", phone: "", address: "", note: "", coupon: "", payment: "cash" };
}
})();
const checkout = useFormik({
initialValues: initialCheckout,
validate: (values) => {
const errors = {};
if (!values.name.trim()) errors.name = "Name is required";
if (!/^[0-9+ -]{10,15}$/.test(values.phone)) errors.phone = "Enter a valid phone number";
if (orderType === "delivery" && !values.address.trim()) errors.address = "Delivery address is required";
return errors;
},
onSubmit: async (values) => {
setSubmitting(true);
setError("");
try {
const response = await API.post("/orders", {
customerName: values.name,
phone: values.phone,
address: values.address,
note: values.note,
orderType,
items: items.map((item) => ({ id: item.id, quantity: item.quantity })),
});
localStorage.setItem("cafe-chaliye-checkout", JSON.stringify({ name: values.name, phone: values.phone, address: values.address }));
setOrder(response.data);
setConfirmedOrderText(`${orderText}\n\nOrder reference: ${response.data._id}`);
setPlaced(true);
clearCart();
window.scrollTo({ top: 0, behavior: "smooth" });
} catch (requestError) {
setError(requestError.response?.data?.message || "Unable to create your order. Please try again.");
} finally {
setSubmitting(false);
}
},
});
const deliveryFee = orderType === "delivery" && items.length ? cafeDetails.deliveryFee : 0;
const packingFee = items.length ? 10 : 0;
const taxes = items.length ? Math.round(subtotal * 0.05) : 0;
const discount = checkout.values.coupon.trim().toUpperCase() === "CHALIYE20" ? Math.round(subtotal * 0.2) : 0;
const total = Math.max(subtotal + deliveryFee + packingFee + taxes - discount, 0);
const { name, phone, address, note } = checkout.values;

const orderText = (() => {
const lines = items.map((item) => `- ${item.name} x ${item.quantity} = Rs. ${item.price * item.quantity}`);
return [
"Hello Cafe Chaliye! I would like to place an order:", "", ...lines, "",
`Order type: ${orderType === "delivery" ? "Home delivery" : "Pickup"}`,
`Subtotal: Rs. ${subtotal}`, deliveryFee ? `Delivery: Rs. ${deliveryFee}` : null, `Total: Rs. ${total}`,
"", `Name: ${name}`, `Phone: ${phone}`,
orderType === "delivery" ? `Address: ${address}` : null,
note ? `Note: ${note}` : null,
].filter(Boolean).join("\n");
})();
const messageText = placed ? confirmedOrderText : orderText;
const whatsappUrl = `https://wa.me/${cafeDetails.phoneHref.replace("+", "")}?text=${encodeURIComponent(messageText)}`;

const copyOrder = async () => {
try {
await navigator.clipboard.writeText(messageText);
setCopied(true);
window.setTimeout(() => setCopied(false), 1800);
} catch {
setCopied(false);
}
};

if (placed) {
return (
<div className="mx-auto grid min-h-[70vh] max-w-2xl place-items-center px-5 py-16 text-center">
<div className="w-full rounded-3xl border border-[#f7b928]/30 bg-[#13100b] p-7 sm:p-10">
<span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#f7b928] text-black"><FiCheck size={38} /></span>
<p className="mt-6 text-sm font-black uppercase tracking-[.22em] text-[#f7b928]">Order received</p>
<h1 className="mt-2 text-3xl font-black uppercase sm:text-4xl">Thanks! Your order is saved.</h1>
<p className="mt-4 text-white/55">Reference: {order?._id}. WhatsApp or call the cafe if you would also like immediate confirmation.</p>
<div className="mt-7 grid gap-3 sm:grid-cols-2">
<a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#25d366] px-5 py-4 font-black text-black"><FiMessageCircle /> Send on WhatsApp</a>
<a href={`tel:${cafeDetails.phoneHref}`} className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#f7b928] px-5 py-4 font-black text-black"><FiPhone /> Call cafe</a>
</div>
<button type="button" onClick={copyOrder} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/12 px-5 py-3 text-sm font-bold text-white/70"><FiCopy /> {copied ? "Order copied" : "Copy order details"}</button>
<div className="mt-6 rounded-xl bg-black/25 p-4 text-left text-sm leading-6 text-white/55">
<p className="font-bold text-white">Order total: Rs. {order?.total}</p>
<p>{order?.items?.length || 0} items - {orderType === "delivery" ? "Home delivery" : "Pickup"}</p>
</div>
<Link to="/menu" className="mt-6 inline-block text-sm font-bold text-[#ffd46c]">Order something else</Link>
</div>
</div>
);
}

const inputClass = "mt-2 w-full rounded-xl border border-white/12 bg-black/25 px-4 py-3.5 text-white outline-none transition placeholder:text-white/25 focus:border-[#f7b928]";

return (
<div className="mx-auto max-w-[1300px] px-5 py-12 lg:px-8">
<Link to="/menu" className="inline-flex items-center gap-2 text-sm font-bold text-[#ffd46c]"><FiArrowLeft /> Continue ordering</Link>
<div className="mt-6 flex items-end justify-between gap-4">
<div><p className="text-sm font-black uppercase tracking-[.25em] text-[#f7b928]">Your order</p><h1 className="mt-2 text-4xl font-black uppercase sm:text-5xl">Cart & checkout</h1></div>
{items.length > 0 && <button type="button" onClick={clearCart} className="flex items-center gap-2 text-sm text-white/45 hover:text-red-300"><FiTrash2 /> Clear cart</button>}
</div>

<div className="mt-8 grid gap-3 rounded-2xl border border-[#8a6428]/45 bg-[#0f0d0a] p-4 sm:grid-cols-3 lg:grid-cols-6">
{[
["Browse Food", FiShoppingCart, true],
["Product Details", FiCheck, true],
["Add to Cart", FiCheck, true],
["Delivery Address", FiHome, items.length > 0],
["Payment", FiCreditCard, items.length > 0],
["Order Tracking", FiPackage, placed],
].map(([label, Icon, active]) => (
<div key={label} className={`flex items-center gap-3 rounded-xl p-3 ${active ? "bg-[#ffb21c]/12 text-[#ffd071]" : "bg-black/20 text-white/38"}`}>
<span className={`grid h-8 w-8 place-items-center rounded-full ${active ? "bg-[#ffb21c] text-black" : "bg-white/10"}`}>{createElement(Icon, { size: 16 })}</span>
<span className="text-xs font-black uppercase leading-4">{label}</span>
</div>
))}
</div>

{!items.length ? (
<div className="mt-10 rounded-3xl border border-white/10 bg-[#13100b] p-12 text-center">
<FiShoppingCart className="mx-auto text-[#f7b928]" size={50} />
<h2 className="mt-5 text-2xl font-black">Your cart is feeling hungry.</h2>
<p className="mt-2 text-white/50">Add a burger, pizza or a cold coffee to get started.</p>
<Link to="/menu" className="mt-7 inline-flex rounded-xl bg-[#f7b928] px-7 py-3 font-black text-black">Browse the menu</Link>
</div>
) : (
<form onSubmit={checkout.handleSubmit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_390px]">
<div className="space-y-7">
<section aria-labelledby="cart-items-title">
<h2 id="cart-items-title" className="mb-4 text-xl font-black uppercase">Items ({items.length})</h2>
<div className="space-y-4">
{items.map((item) => (
<article key={item.id} className="flex gap-4 rounded-2xl border border-white/10 bg-[#13100b] p-4 sm:items-center">
<MenuItemImage item={item} className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28" />
<div className="min-w-0 flex-1">
<p className="text-xs font-bold uppercase tracking-wider text-[#f7b928]">{item.category}</p>
<h3 className="mt-1 truncate text-lg font-bold">{item.name}</h3>
<p className="mt-2 font-black text-[#ffd46c]">Rs. {item.price}</p>
</div>
<div className="flex items-center rounded-lg bg-[#f7b928] text-black">
<button type="button" aria-label={`Remove one ${item.name}`} onClick={() => updateQuantity(item.id, -1)} className="p-3"><FiMinus /></button>
<span className="min-w-8 text-center font-black" aria-live="polite">{item.quantity}</span>
<button type="button" aria-label={`Add one ${item.name}`} onClick={() => updateQuantity(item.id, 1)} className="p-3"><FiPlus /></button>
</div>
</article>
))}
</div>
</section>

<section className="rounded-2xl border border-white/10 bg-[#13100b] p-5 sm:p-6" aria-labelledby="details-title">
<h2 id="details-title" className="flex items-center gap-3 text-xl font-black uppercase"><FiUser className="text-[#f7b928]" /> Contact details</h2>
<div className="mt-5 grid gap-4 sm:grid-cols-2">
<label className="text-sm font-bold text-white/70">Your name<input required autoComplete="name" name="name" value={checkout.values.name} onBlur={checkout.handleBlur} onChange={checkout.handleChange} className={inputClass} placeholder="Full name" />{checkout.touched.name && checkout.errors.name && <span className="mt-1 block text-xs text-red-300">{checkout.errors.name}</span>}</label>
<label className="text-sm font-bold text-white/70">Phone number<input required autoComplete="tel" name="phone" inputMode="tel" pattern="[0-9+ -]{10,15}" value={checkout.values.phone} onBlur={checkout.handleBlur} onChange={checkout.handleChange} className={inputClass} placeholder="10-digit mobile number" />{checkout.touched.phone && checkout.errors.phone && <span className="mt-1 block text-xs text-red-300">{checkout.errors.phone}</span>}</label>
</div>
{orderType === "delivery" && <label className="mt-4 block text-sm font-bold text-white/70"><span className="flex items-center gap-2"><FiMapPin className="text-[#f7b928]" /> Delivery address</span><textarea required rows="3" name="address" value={checkout.values.address} onBlur={checkout.handleBlur} onChange={checkout.handleChange} className={`${inputClass} resize-none`} placeholder="House/shop number, street and landmark" />{checkout.touched.address && checkout.errors.address && <span className="mt-1 block text-xs text-red-300">{checkout.errors.address}</span>}</label>}
<label className="mt-4 block text-sm font-bold text-white/70">Cooking note <span className="font-normal text-white/35">(optional)</span><input name="note" value={checkout.values.note} onChange={checkout.handleChange} maxLength="120" className={inputClass} placeholder="Less spicy, no onion, etc." /></label>
</section>

<section className="rounded-2xl border border-white/10 bg-[#13100b] p-5 sm:p-6" aria-labelledby="payment-title">
<h2 id="payment-title" className="flex items-center gap-3 text-xl font-black uppercase"><FiCreditCard className="text-[#f7b928]" /> Payment options</h2>
<div className="mt-5 grid gap-3 sm:grid-cols-4">
{["upi", "card", "wallet", "cash"].map((type) => <button type="button" key={type} aria-pressed={checkout.values.payment === type} onClick={() => checkout.setFieldValue("payment", type)} className={`rounded-xl border px-4 py-3 text-sm font-black uppercase ${checkout.values.payment === type ? "border-[#f7b928] bg-[#f7b928] text-black" : "border-white/12 text-white/58"}`}>{type}</button>)}
</div>
<p className="mt-4 text-sm text-white/45">UPI, card, wallet and cash options are ready in the checkout flow. Final payment can be confirmed by the cafe.</p>
</section>
</div>

<aside className="h-fit rounded-2xl border border-[#f7b928]/25 bg-[#13100b] p-6 lg:sticky lg:top-28">
<h2 className="text-2xl font-black uppercase">Order summary</h2>
<div className="mt-6 grid grid-cols-2 rounded-xl bg-black/30 p-1" role="group" aria-label="Order type">
{["delivery", "pickup"].map((type) => <button type="button" key={type} aria-pressed={orderType === type} onClick={() => setOrderType(type)} className={`rounded-lg py-3 text-sm font-bold capitalize ${orderType === type ? "bg-[#f7b928] text-black" : "text-white/50"}`}>{type}</button>)}
</div>
<label className="mt-6 flex items-center gap-3 rounded-xl border border-[#8a6428]/45 bg-black/25 px-4 py-3">
<FiPercent className="text-[#f7b928]" />
<input name="coupon" value={checkout.values.coupon} onChange={checkout.handleChange} placeholder="Apply coupon: CHALIYE20" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/32" />
</label>
<div className="mt-6 space-y-3 text-sm">
<div className="flex justify-between text-white/55"><span>Subtotal</span><span>Rs. {subtotal}</span></div>
<div className="flex justify-between text-white/55"><span>Delivery</span><span>{deliveryFee ? `Rs. ${deliveryFee}` : "Free"}</span></div>
<div className="border-t border-white/10 pt-4 text-lg font-black"><div className="flex justify-between"><span>Total</span><span className="text-[#ffd46c]">Rs. {total}</span></div></div>
</div>
<p className="mt-5 rounded-xl bg-[#f7b928]/10 p-3 text-xs leading-5 text-[#ffe7a6]">No online payment required. Your order is confirmed only after the cafe replies or answers your call.</p>
<div className="mt-5 rounded-xl border border-[#8a6428]/45 bg-black/25 p-4 text-sm">
<p className="font-black uppercase text-[#ffd46c]">Modern price breakdown</p>
<div className="mt-3 space-y-2">
<div className="flex justify-between text-white/58"><span>Packing</span><span>Rs. {packingFee}</span></div>
<div className="flex justify-between text-white/58"><span>Taxes</span><span>Rs. {taxes}</span></div>
{discount > 0 && <div className="flex justify-between text-emerald-300"><span>Coupon discount</span><span>- Rs. {discount}</span></div>}
<div className="border-t border-dashed border-[#8a6428]/50 pt-3 text-lg font-black"><div className="flex justify-between"><span>Grand Total</span><span className="text-[#ffd46c]">Rs. {total}</span></div></div>
</div>
</div>
{error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
<button disabled={submitting} type="submit" className="mt-5 w-full rounded-xl bg-[#f7b928] py-4 font-black text-black transition hover:bg-[#ffd05a] disabled:opacity-50">{submitting ? "Creating order..." : "Place order"}</button>
</aside>
</form>
)}
</div>
);
};

export default Cart;
