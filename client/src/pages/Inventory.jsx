import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import API from "../services/api.js";

const emptyForm = { itemName: "", stock: "", threshold: "5", unit: "units" };

const Inventory = () => {
const [items, setItems] = useState([]);
const [form, setForm] = useState(emptyForm);
const [error, setError] = useState("");
const load = async () => {
try { setItems((await API.get("/inventory")).data); setError(""); }
catch (requestError) { setError(requestError.response?.data?.message || "Could not load inventory"); }
};
useEffect(() => {
let active = true;
API.get("/inventory")
.then((response) => { if (active) { setItems(response.data); setError(""); } })
.catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Could not load inventory"); });
return () => { active = false; };
}, []);

const create = async (event) => {
event.preventDefault();
try {
await API.post("/inventory", { ...form, stock: Number(form.stock), threshold: Number(form.threshold) });
setForm(emptyForm); await load();
} catch (requestError) { setError(requestError.response?.data?.message || "Could not add inventory item"); }
};
const changeStock = async (item, stock) => {
try {
const response = await API.patch(`/inventory/${item._id}`, { stock: Math.max(0, Number(stock)) });
setItems((current) => current.map((entry) => entry._id === item._id ? response.data : entry));
} catch (requestError) { setError(requestError.response?.data?.message || "Could not update stock"); }
};
const remove = async (id) => {
if (!window.confirm("Delete this inventory item?")) return;
await API.delete(`/inventory/${id}`);
setItems((current) => current.filter((item) => item._id !== id));
};

return (
<div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-24 xl:grid-cols-[320px_1fr]">
<Sidebar />
<section>
<h1 className="text-3xl font-semibold">Inventory</h1><p className="mt-3 text-slate-300">Track stock and highlight items at or below their threshold.</p>
{error && <p role="alert" className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-200">{error}</p>}
<form onSubmit={create} className="mt-8 grid gap-3 rounded-2xl border border-white/10 bg-slate-950/80 p-5 md:grid-cols-5">
<input required placeholder="Item name" value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<input required type="number" min="0" step="any" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<input required type="number" min="0" step="any" placeholder="Threshold" value={form.threshold} onChange={(e) => setForm({ ...form, threshold: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<input required placeholder="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<button className="rounded-xl bg-amber-400 px-5 py-3 font-bold text-black">Add item</button>
</form>
<div className="mt-6 grid gap-4 md:grid-cols-2">{items.map((item) => {
const low = item.stock <= item.threshold;
return <article key={item._id} className={`rounded-2xl border p-5 ${low ? "border-red-400/40 bg-red-500/5" : "border-white/10 bg-slate-950/80"}`}>
<div className="flex justify-between gap-4"><div><h2 className="text-lg font-semibold">{item.itemName}</h2><p className={low ? "text-red-300" : "text-emerald-300"}>{low ? "Low stock" : "Stock healthy"}</p></div><button onClick={() => remove(item._id)} className="text-sm text-red-300">Delete</button></div>
<label className="mt-4 block text-sm text-slate-400">Stock ({item.unit})<input type="number" min="0" step="any" value={item.stock} onChange={(e) => changeStock(item, e.target.value)} className="mt-2 w-full rounded-xl bg-slate-900 px-4 py-3 text-white" /></label>
<p className="mt-3 text-xs text-slate-500">Low-stock threshold: {item.threshold} {item.unit}</p>
</article>;
})}</div>
</section>
</div>
);
};

export default Inventory;
