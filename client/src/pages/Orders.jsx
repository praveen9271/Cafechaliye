import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import API from "../services/api.js";

const statuses = ["Pending", "Preparing", "Completed", "Cancelled"];

const Orders = () => {
const [orders, setOrders] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
let active = true;
API.get("/orders")
.then((response) => { if (active) { setOrders(response.data); setError(""); } })
.catch((requestError) => { if (active) setError(requestError.response?.data?.message || "Could not load orders"); })
.finally(() => { if (active) setLoading(false); });
return () => { active = false; };
}, []);

const setStatus = async (id, status) => {
try {
const response = await API.patch(`/orders/${id}/status`, { status });
setOrders((current) => current.map((order) => order._id === id ? response.data : order));
} catch (requestError) {
setError(requestError.response?.data?.message || "Could not update order");
}
};

return (
<div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-24 xl:grid-cols-[320px_1fr]">
<Sidebar />
<section>
<h1 className="text-3xl font-semibold text-white">Orders</h1>
<p className="mt-3 text-slate-300">Live customer orders with server-verified pricing.</p>
{error && <p role="alert" className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-200">{error}</p>}
{loading ? <p className="mt-8 text-slate-400">Loading orders…</p> : (
<div className="mt-8 space-y-5">
{orders.length === 0 && <p className="rounded-2xl border border-white/10 p-8 text-slate-400">No orders yet.</p>}
{orders.map((order) => (
<article key={order._id} className="rounded-2xl border border-white/10 bg-slate-950/80 p-6">
<div className="flex flex-wrap items-start justify-between gap-4">
<div><h2 className="text-xl font-semibold">{order.customerName}</h2><p className="mt-1 text-sm text-slate-400">{order.phone} · {new Date(order.createdAt).toLocaleString()}</p></div>
<p className="text-xl font-bold text-amber-300">₹{order.total}</p>
</div>
<ul className="mt-5 space-y-2 text-sm text-slate-300">{order.items.map((item) => <li key={`${order._id}-${item.itemId}`}>{item.title} × {item.quantity} — ₹{item.price * item.quantity}</li>)}</ul>
{order.address && <p className="mt-4 text-sm text-slate-400">Delivery: {order.address}</p>}
{order.note && <p className="mt-2 text-sm text-slate-400">Note: {order.note}</p>}
<label className="mt-5 block max-w-xs text-sm text-slate-400">Status
<select value={order.status} onChange={(event) => setStatus(order._id, event.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white">
{statuses.map((status) => <option key={status}>{status}</option>)}
</select>
</label>
</article>
))}
</div>
)}
</section>
</div>
);
};

export default Orders;
