import { Link } from "react-router-dom";
import { useState } from "react";
import { useFormik } from "formik";
import {
FiCoffee,
FiFacebook,
FiInstagram,
FiMail,
FiMapPin,
FiPhone,
FiTruck,
} from "react-icons/fi";
import { cafeDetails } from "../config/cafe.js";

const footerLinks = [
{ label: "Home", href: "/" },
{ label: "Menu", href: "/menu" },
{ label: "Orders", href: "/orders" },
{ label: "Offers", href: "/offers" },
{ label: "Gallery", href: "/gallery" },
{ label: "Reviews", href: "/reviews" },
{ label: "About Us", href: "/about" },
{ label: "Contact", href: "/contact" },
];

const supportLinks = [
{ label: "FAQs", href: "/faq" },
{ label: "Privacy Policy", href: "/privacy" },
{ label: "Terms", href: "/terms" },
];

const popularItems = [
"Classic Pizza",
"Paneer Burger",
"Mix Sauce Pasta",
"Cold Coffee",
"Veg Sandwich",
];

const Footer = () => {
const [subscribed, setSubscribed] = useState(false);
const newsletter = useFormik({
initialValues: { email: "" },
validate: (values) => {
const errors = {};
if (!values.email.trim()) errors.email = "Email is required";
else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email";
return errors;
},
onSubmit: (_, helpers) => {
setSubscribed(true);
helpers.resetForm();
window.setTimeout(() => setSubscribed(false), 2200);
},
});
const currentYear = new Date().getFullYear();
return (
<footer
id="contact"
className="border-t border-[#d4af37]/12 bg-[#0f0f0f] px-3 py-8 text-white sm:px-5 lg:px-8"
>
<div className="mx-auto grid max-w-[1500px] gap-8 rounded-2xl border border-white/[.06] bg-white/[.03] p-6 backdrop-blur-xl md:grid-cols-2 xl:grid-cols-[1.15fr_0.75fr_0.75fr_0.9fr_1.05fr_1.1fr]">
<div>
<Link to="/" className="inline-flex items-center gap-3">
<span className="grid h-14 w-14 place-items-center rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 text-[#d4af37]">
<FiCoffee size={27} />
</span>
<span className="font-display text-lg font-black leading-[0.9]">
Cafe
<span className="gold-text block text-3xl">Chaliye</span>
</span>
</Link>
<p className="mt-4 max-w-xs text-sm leading-6 text-white/62">
Punjabi style cafe for yaari, swaad aur garma-garam orders.
</p>
<div className="mt-4 flex gap-3">
{[FiInstagram, FiFacebook, FiMail].map((Icon, index) => (
<a
key={index}
href={index === 2 ? "mailto:cafechaliye@gmail.com" : "/"}
aria-label={index === 0 ? "Instagram" : index === 1 ? "Facebook" : "Email"}
className="grid h-9 w-9 place-items-center rounded-full border border-[#d4af37]/35 text-[#d4af37] transition hover:bg-[#d4af37] hover:text-black"
>
<Icon />
</a>
))}
</div>
</div>

<div>
<p className="font-black uppercase text-[#d4af37]">Quick Links</p>
<div className="mt-4 flex flex-col gap-2">
{footerLinks.map((link) => (
<Link
key={link.label}
to={link.href}
className="text-sm text-white/58 transition hover:text-[#d4af37]"
>
{link.label}
</Link>
))}
</div>
</div>

<div>
<p className="font-black uppercase text-[#d4af37]">Support</p>
<div className="mt-4 flex flex-col gap-2">
{supportLinks.map((link) => (
<Link
key={link.label}
to={link.href}
className="text-sm text-white/58 transition hover:text-[#d4af37]"
>
{link.label}
</Link>
))}
</div>
</div>

<div>
<p className="font-black uppercase text-[#d4af37]">Popular Items</p>
<div className="mt-4 flex flex-col gap-2">
{popularItems.map((item) => (
<Link
key={item}
to="/menu"
className="text-sm text-white/58 transition hover:text-[#d4af37]"
>
{item}
</Link>
))}
</div>
</div>

<div>
<p className="font-black uppercase text-[#d4af37]">Contact Us</p>
<div className="mt-4 space-y-3 text-sm text-white/66">
<p className="flex gap-3">
<FiMapPin className="mt-0.5 text-[#d4af37]" />
{cafeDetails.address}
</p>
<p className="flex gap-3">
<FiPhone className="mt-0.5 text-[#d4af37]" />
<a href={`tel:${cafeDetails.phoneHref}`}>{cafeDetails.phone}</a>
</p>
<p className="flex gap-3">
<FiMail className="mt-0.5 text-[#d4af37]" />
{cafeDetails.email}
</p>
<p>{cafeDetails.hours}</p>
</div>
</div>

<div className="rounded-xl border border-[#d4af37]/30 bg-[#151515] p-5">
<div className="flex items-start justify-between gap-4">
<div>
<p className="font-black uppercase text-[#d4af37]">We're Online!</p>
<p className="mt-3 text-sm leading-6 text-white/68">
Place your order and enjoy your favorite food.
</p>
</div>
<FiTruck className="text-[#d4af37]" size={36} />
</div>
<Link
to="/menu"
className="btn-filled mt-4 rounded-md px-5 py-2"
>
Order Now
</Link>
</div>
</div>
<div className="mx-auto mt-5 grid max-w-[1500px] gap-4 rounded-xl border border-[#d4af37]/16 bg-white/[.03] p-5 md:grid-cols-[1fr_auto] md:items-center">
<div>
<p className="font-black uppercase text-[#d4af37]">Get cafe updates</p>
<p className="mt-1 text-sm text-white/52">Offers, combo launches and weekend specials in your inbox.</p>
</div>
<form className="flex flex-col gap-2 sm:flex-row" onSubmit={newsletter.handleSubmit}>
<div>
<input name="email" type="email" value={newsletter.values.email} onBlur={newsletter.handleBlur} onChange={newsletter.handleChange} placeholder="Email address" className="form-input min-w-0 text-sm" />
{newsletter.touched.email && newsletter.errors.email && <p className="mt-1 text-xs text-red-300">{newsletter.errors.email}</p>}
</div>
<button className="btn-filled rounded-md px-5 py-3">Subscribe</button>
</form>
{subscribed && <p className="text-sm font-bold text-emerald-300 md:col-span-2">Thanks for subscribing. Fresh updates are on the way.</p>}
</div>
<div className="mx-auto mt-4 flex max-w-[1500px] flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-sm text-white/55">
<Link to="/privacy" className="hover:text-[#d4af37]">Privacy Policy</Link>
<Link to="/terms" className="hover:text-[#d4af37]">Terms</Link>
<Link to="/faq" className="hover:text-[#d4af37]">FAQs</Link>
<Link to="/reviews" className="hover:text-[#d4af37]">Reviews</Link>
</div>
<p className="mx-auto mt-4 max-w-[1500px] text-center text-sm text-white/42">
&copy; {currentYear} Cafe Chaliye. Built for fast orders, warm cups, and everyday cravings.
</p>
</footer>
);
};

export default Footer;
