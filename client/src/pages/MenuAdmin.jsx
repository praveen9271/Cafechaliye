import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import API from "../services/api.js";

const emptyForm = { slug: "", name: "", category: "", description: "", price: "", image: "", available: true, popular: false };

const MenuAdmin = () => {
const [items, setItems] = useState([]);
const [form, setForm] = useState(emptyForm);
const [editing, setEditing] = useState(null);
const [error, setError] = useState("");

const load = async () => {
try { setItems((await API.get("/menu/admin")).data); setError(""); }
catch (requestError) { setError(requestError.response?.data?.message || "Could not load menu"); }
};
useEffect(() => {
let active = true;
API.get("/menu/admin")
.then((response) => { if (active) { setItems(response.data); setError(""); } })
.catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Could not load menu"); });
return () => { active = false; };
}, []);

const submit = async (event) => {
event.preventDefault();
try {
const payload = { ...form, price: Number(form.price) };
if (editing) await API.patch(`/menu/${editing}`, payload);
else await API.post("/menu", payload);
setEditing(null); setForm(emptyForm); await load();
} catch (requestError) { setError(requestError.response?.data?.message || "Could not save menu item"); }
};
const edit = (item) => {
setEditing(item._id);
setForm({ name: item.name, category: item.category, description: item.description, price: item.price, image: item.image || "", available: item.available, popular: item.popular, slug: item.slug });
window.scrollTo({ top: 0, behavior: "smooth" });
};
const toggle = async (item) => {
const response = await API.patch(`/menu/${item._id}`, { available: !item.available });
setItems((current) => current.map((entry) => entry._id === item._id ? response.data : entry));
};
const remove = async (item) => {
if (!window.confirm(`Delete ${item.name}?`)) return;
await API.delete(`/menu/${item._id}`);
setItems((current) => current.filter((entry) => entry._id !== item._id));
};

return <div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-24 xl:grid-cols-[320px_1fr]">
<Sidebar />
<section><h1 className="text-3xl font-semibold">Menu Manager</h1><p className="mt-3 text-slate-300">Manage the canonical MongoDB menu used by customers.</p>
{error && <p role="alert" className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-200">{error}</p>}
<form onSubmit={submit} className="mt-7 grid gap-3 rounded-2xl border border-white/10 bg-slate-950/80 p-5 sm:grid-cols-2">
{!editing && <input required placeholder="Stable slug (example: veg-burger)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />}
<input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<input required placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<input required type="number" min="0" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<input placeholder="Image URL/path" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3" />
<textarea required placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-xl bg-slate-900 px-4 py-3 sm:col-span-2" />
<label className="flex items-center gap-2"><input type="checkbox" checked={form.popular} onChange={(e) => setForm({ ...form, popular: e.target.checked })} /> Popular</label>
<label className="flex items-center gap-2"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available</label>
<div className="flex gap-3 sm:col-span-2"><button className="rounded-xl bg-amber-400 px-6 py-3 font-bold text-black">{editing ? "Save changes" : "Add item"}</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyForm); }} className="rounded-xl border border-white/10 px-6 py-3">Cancel</button>}</div>
</form>
<div className="mt-7 grid gap-4 md:grid-cols-2">{items.map((item) => <article key={item._id} className="rounded-2xl border border-white/10 bg-slate-950/80 p-5"><div className="flex justify-between gap-4"><div><h2 className="font-semibold">{item.name}</h2><p className="text-sm text-slate-400">{item.category} · ₹{item.price}</p></div><span className={item.available ? "text-emerald-300" : "text-red-300"}>{item.available ? "Live" : "Hidden"}</span></div><div className="mt-4 flex gap-4 text-sm"><button onClick={() => edit(item)} className="text-amber-300">Edit</button><button onClick={() => toggle(item)}>{item.available ? "Hide" : "Publish"}</button><button onClick={() => remove(item)} className="text-red-300">Delete</button></div></article>)}</div>
</section>
</div>;
};

export default MenuAdmin;
