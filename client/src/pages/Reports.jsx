import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Sidebar from "../components/Sidebar.jsx";
import API from "../services/api.js";

const Reports = () => {
const [days, setDays] = useState(30);
const [orders, setOrders] = useState(null);
const [waste, setWaste] = useState(null);
const [error, setError] = useState("");

useEffect(() => {
Promise.all([API.get(`/orders/summary?days=${days}`), API.get(`/waste/summary?days=${days}`)])
.then(([orderResponse, wasteResponse]) => { setOrders(orderResponse.data); setWaste(wasteResponse.data); setError(""); })
.catch((requestError) => setError(requestError.response?.data?.message || "Could not load reports"));
}, [days]);

const chart = useMemo(() => {
const values = new Map();
(orders?.daily || []).forEach((row) => values.set(row._id, { date: row._id.slice(5), revenue: row.revenue, waste: 0 }));
(waste?.daily || []).forEach((row) => values.set(row._id, { ...(values.get(row._id) || { date: row._id.slice(5), revenue: 0 }), waste: row.quantity }));
return [...values.values()];
}, [orders, waste]);

return <div className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-24 xl:grid-cols-[320px_1fr]">
<Sidebar />
<section><div className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold">Reports</h1><p className="mt-3 text-slate-300">Live revenue, order and waste analytics.</p></div><select value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-xl bg-slate-900 px-4 py-3"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></div>
{error && <p role="alert" className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-200">{error}</p>}
<div className="mt-7 grid gap-4 md:grid-cols-3"><article className="rounded-2xl border border-white/10 p-5"><p className="text-slate-400">All-time revenue</p><p className="mt-2 text-3xl font-bold">₹{orders?.totals?.revenue || 0}</p></article><article className="rounded-2xl border border-white/10 p-5"><p className="text-slate-400">Orders</p><p className="mt-2 text-3xl font-bold">{orders?.totals?.orders || 0}</p></article><article className="rounded-2xl border border-white/10 p-5"><p className="text-slate-400">All-time waste</p><p className="mt-2 text-3xl font-bold">{waste?.totalWaste || 0} kg</p></article></div>
<div className="mt-7 h-96 rounded-2xl border border-white/10 bg-slate-950/80 p-5"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><CartesianGrid stroke="rgba(255,255,255,.08)" /><XAxis dataKey="date" /><YAxis /><Tooltip contentStyle={{ background: "#0f172a" }} /><Area dataKey="revenue" stroke="#fbbf24" fill="#fbbf2433" /><Area dataKey="waste" stroke="#f472b6" fill="#f472b633" /></AreaChart></ResponsiveContainer></div>
<div className="mt-7 rounded-2xl border border-white/10 bg-slate-950/80 p-6"><h2 className="text-xl font-semibold">Most ordered items</h2><ol className="mt-4 space-y-3">{(orders?.topItems || []).map((item) => <li key={item._id} className="flex justify-between border-b border-white/5 pb-3"><span>{item._id}</span><span>{item.quantity} sold · ₹{item.revenue}</span></li>)}</ol></div>
</section>
</div>;
};

export default Reports;
