import { useEffect, useState } from "react";
/* eslint-disable-next-line no-unused-vars */
import { motion } from "framer-motion";
import Sidebar from "../components/Sidebar.jsx";
import API from "../services/api.js";

const Waste = () => {
const [entries, setEntries] = useState([]);
const [itemName, setItemName] = useState("");
const [quantity, setQuantity] = useState("");
const [reason, setReason] = useState("");
const [status, setStatus] = useState("");

useEffect(() => {
(async () => {
try {
const response = await API.get("/waste");
setEntries(response.data);
} catch (err) {
console.error(err);
}
})();
}, []);

const fetchEntries = async () => {
try {
const response = await API.get("/waste");
setEntries(response.data);
} catch (err) {
console.error(err);
}
};

const handleSubmit = async (event) => {
event.preventDefault();
try {
await API.post("/waste", {
itemName,
quantity: Number(quantity),
reason,
});
setStatus("Entry saved successfully");
setItemName("");
setQuantity("");
setReason("");
fetchEntries();
} catch (err) {
console.error(err);
setStatus("Unable to save waste entry");
}
};

return (
<div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-24 xl:grid-cols-[320px_1fr]">
<Sidebar />
<section className="space-y-8">
<div className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-8 shadow-[0_36px_120px_rgba(15,23,42,0.26)]">
<h1 className="text-3xl font-semibold text-white">Waste Tracker</h1>
<p className="mt-3 text-slate-300">
Add waste records and review your recent dashboard entries in one
clean interface.
</p>
</div>

<motion.div
whileHover={{ y: -4 }}
className="glass-card rounded-[2rem] border border-white/10 p-8 shadow-xl"
>
<h2 className="text-xl font-semibold text-white">
Record a new waste entry
</h2>
<form onSubmit={handleSubmit} className="mt-8 space-y-5">
<div className="grid gap-5 lg:grid-cols-3">
<input
value={itemName}
onChange={(e) => setItemName(e.target.value)}
placeholder="Item name"
required
className="rounded-3xl border border-white/10 bg-slate-900/70 px-5 py-4 text-slate-100 outline-none focus:border-fuchsia-400"
/>
<input
value={quantity}
onChange={(e) => setQuantity(e.target.value)}
type="number"
min="0"
placeholder="Quantity (kg)"
required
className="rounded-3xl border border-white/10 bg-slate-900/70 px-5 py-4 text-slate-100 outline-none focus:border-fuchsia-400"
/>
<input
value={reason}
onChange={(e) => setReason(e.target.value)}
placeholder="Reason"
required
className="rounded-3xl border border-white/10 bg-slate-900/70 px-5 py-4 text-slate-100 outline-none focus:border-fuchsia-400"
/>
</div>
<button
type="submit"
className="glow-button inline-flex rounded-full bg-fuchsia-500 px-6 py-4 text-sm font-semibold text-white transition hover:bg-fuchsia-400"
>
Save Entry
</button>
{status && <p className="text-sm text-emerald-300">{status}</p>}
</form>
</motion.div>

<div className="grid gap-4">
{entries.map((entry) => (
<motion.article
key={entry._id}
whileHover={{ y: -3 }}
className="glass-card rounded-[2rem] border border-white/10 p-6 shadow-xl"
>
<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
<div>
<h3 className="text-xl font-semibold text-white">
{entry.itemName}
</h3>
<p className="mt-1 text-sm text-slate-400">
Reason: {entry.reason}
</p>
</div>
<span className="rounded-full bg-amber-400/15 px-4 py-2 text-sm text-amber-200">
{entry.quantity} kg
</span>
</div>
<p className="mt-4 text-sm text-slate-300">
Recorded on {new Date(entry.date).toLocaleDateString()}
</p>
</motion.article>
))}
</div>
</section>
</div>
);
};

export default Waste;
