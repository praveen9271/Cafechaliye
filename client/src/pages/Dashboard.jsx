import { useEffect, useMemo, useState } from "react";
/* eslint-disable-next-line no-unused-vars */
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FiActivity,
  FiBarChart2,
  FiCheckCircle,
  FiClock,
  FiCoffee,
  FiDollarSign,
  FiGift,
  FiList,
  FiPlus,
  FiShoppingBag,
  FiTrendingUp,
  FiUserPlus,
  FiUsers,
  FiXCircle,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import API from "../services/api.js";

const statusColors = {
  Pending: "#f59e0b",
  Preparing: "#38bdf8",
  Completed: "#22c55e",
  Cancelled: "#f43f5e",
};

const formatCurrency = (value) =>
  `Rs. ${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;

const formatDateKey = (date) => date.toISOString().slice(0, 10);

const isSameDay = (value, date) => {
  const orderDate = new Date(value);
  return (
    orderDate.getFullYear() === date.getFullYear() &&
    orderDate.getMonth() === date.getMonth() &&
    orderDate.getDate() === date.getDate()
  );
};

const buildSalesSeries = (summaryDaily = []) => {
  const values = new Map(
    summaryDaily.map((entry) => [
      entry._id,
      { date: entry._id.slice(5), orders: entry.orders || 0, revenue: entry.revenue || 0 },
    ]),
  );

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    const key = formatDateKey(date);
    return values.get(key) || {
      date: date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      orders: 0,
      revenue: 0,
    };
  });
};

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      setLoading(true);
      const [ordersResult, summaryResult, menuResult] = await Promise.allSettled([
        API.get("/orders"),
        API.get("/orders/summary?days=14"),
        API.get("/menu/admin"),
      ]);

      if (!active) return;

      if (ordersResult.status === "fulfilled") setOrders(ordersResult.value.data);
      if (summaryResult.status === "fulfilled") setSummary(summaryResult.value.data);
      if (menuResult.status === "fulfilled") setMenuItems(menuResult.value.data);

      const failed = [ordersResult, summaryResult, menuResult].some(
        (result) => result.status === "rejected",
      );
      setError(failed ? "Some dashboard data could not be refreshed. Showing what is available." : "");
      setLoading(false);
    };

    fetchDashboard();
    return () => {
      active = false;
    };
  }, []);

  const analytics = useMemo(() => {
    const today = new Date();
    const todaysOrders = orders.filter((order) => isSameDay(order.createdAt, today));
    const completedOrders = orders.filter((order) => order.status === "Completed");
    const pendingOrders = orders.filter((order) => order.status === "Pending");
    const cancelledOrders = orders.filter((order) => order.status === "Cancelled");
    const revenueOrders = orders.filter((order) => order.status !== "Cancelled");
    const totalRevenue =
      summary?.totals?.revenue ?? revenueOrders.reduce((total, order) => total + (order.total || 0), 0);
    const todaysRevenue = todaysOrders
      .filter((order) => order.status !== "Cancelled")
      .reduce((total, order) => total + (order.total || 0), 0);
    const customers = new Set(
      orders.map((order) => order.phone || order.customerName).filter(Boolean),
    );
    const statusData = ["Pending", "Preparing", "Completed", "Cancelled"]
      .map((status) => ({
        name: status,
        value: orders.filter((order) => order.status === status).length,
      }))
      .filter((entry) => entry.value > 0);

    return {
      activeMenuItems: menuItems.filter((item) => item.available).length,
      cancelledOrders: cancelledOrders.length,
      completedOrders: completedOrders.length,
      customerCount: customers.size,
      pendingOrders: pendingOrders.length,
      statusData,
      todayOrders: todaysOrders.length,
      todayRevenue: todaysRevenue,
      totalOrders: orders.length,
      totalRevenue,
    };
  }, [menuItems, orders, summary]);

  const salesData = useMemo(() => buildSalesSeries(summary?.daily || []), [summary]);

  const popularItems = useMemo(() => {
    if (summary?.topItems?.length) {
      return summary.topItems.slice(0, 5).map((item) => ({
        name: item._id,
        quantity: item.quantity,
        revenue: item.revenue,
      }));
    }

    const byItem = new Map();
    orders
      .filter((order) => order.status !== "Cancelled")
      .flatMap((order) => order.items || [])
      .forEach((item) => {
        const current = byItem.get(item.title) || { name: item.title, quantity: 0, revenue: 0 };
        const price = item.priceAtOrder ?? item.price ?? 0;
        current.quantity += item.quantity || 0;
        current.revenue += price * (item.quantity || 0);
        byItem.set(item.title, current);
      });

    return [...byItem.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  }, [orders, summary]);

  const customerActivity = useMemo(() => {
    const seen = new Set();
    return orders
      .filter((order) => {
        const key = order.phone || order.customerName;
        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 5);
  }, [orders]);

  const cards = [
    { label: "Total Orders", value: analytics.totalOrders, icon: FiShoppingBag, accent: "text-amber-300" },
    { label: "Today's Orders", value: analytics.todayOrders, icon: FiClock, accent: "text-sky-300" },
    { label: "Total Revenue", value: formatCurrency(analytics.totalRevenue), icon: FiDollarSign, accent: "text-emerald-300" },
    { label: "Today's Revenue", value: formatCurrency(analytics.todayRevenue), icon: FiTrendingUp, accent: "text-lime-300" },
    { label: "Pending Orders", value: analytics.pendingOrders, icon: FiActivity, accent: "text-orange-300" },
    { label: "Completed Orders", value: analytics.completedOrders, icon: FiCheckCircle, accent: "text-green-300" },
    { label: "Cancelled Orders", value: analytics.cancelledOrders, icon: FiXCircle, accent: "text-rose-300" },
    { label: "Active Menu Items", value: analytics.activeMenuItems, icon: FiCoffee, accent: "text-yellow-200" },
    { label: "Customer Count", value: analytics.customerCount, icon: FiUsers, accent: "text-cyan-300" },
  ];

  const quickActions = [
    { label: "Add Menu Item", path: "/dashboard/menu", icon: FiPlus },
    { label: "Create Offer", path: "/offers", icon: FiGift },
    { label: "View Orders", path: "/dashboard/orders", icon: FiList },
    { label: "Open Reports", path: "/dashboard/reports", icon: FiBarChart2 },
  ];

  return (
    <div className="mx-auto grid max-w-[1500px] gap-6 px-4 pb-10 sm:px-6 xl:grid-cols-[280px_1fr]">
      <Sidebar />
      <section className="min-w-0 space-y-6">
        <div className="rounded-lg border border-white/10 bg-[#111111]/90 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.25)] sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-amber-300/80">
                Cafe Operations
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
                Admin Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Track orders, revenue, menu performance, and customer activity from one focused workspace.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:min-w-[340px]">
              <div>
                <p className="text-xs text-slate-400">Open orders</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {analytics.pendingOrders + orders.filter((order) => order.status === "Preparing").length}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Avg. order value</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {formatCurrency(analytics.totalRevenue / Math.max(1, orders.filter((order) => order.status !== "Cancelled").length))}
                </p>
              </div>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-5 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-100">
              {error}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                whileHover={{ y: -3 }}
                className="rounded-lg border border-white/10 bg-[#151515]/90 p-4 shadow-[0_16px_44px_rgba(0,0,0,0.2)] transition hover:border-amber-300/30 hover:bg-[#191919]"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-300">{card.label}</p>
                  <span className={`grid h-10 w-10 place-items-center rounded-lg bg-white/[0.04] ${card.accent}`}>
                    <Icon aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-4 text-2xl font-semibold text-white">{card.value}</p>
              </motion.article>
            );
          })}
        </div>

        <div className="grid gap-6 2xl:grid-cols-[1.25fr_0.75fr]">
          <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
                  Sales Overview
                </p>
                <h2 className="mt-2 text-xl font-semibold text-white">Revenue and order trend</h2>
              </div>
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                Last 14 days
              </span>
            </div>
            <div className="mt-6 h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#111111",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "8px",
                    }}
                    formatter={(value, name) => (name === "revenue" ? formatCurrency(value) : value)}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    fill="url(#revenueGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
              Order Status Distribution
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">Kitchen pipeline</h2>
            <div className="mt-6 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.statusData.length ? analytics.statusData : [{ name: "No orders", value: 1 }]}
                    dataKey="value"
                    innerRadius={62}
                    outerRadius={92}
                    paddingAngle={4}
                  >
                    {(analytics.statusData.length ? analytics.statusData : [{ name: "No orders" }]).map((entry) => (
                      <Cell key={entry.name} fill={statusColors[entry.name] || "#64748b"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#111111",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {["Pending", "Preparing", "Completed", "Cancelled"].map((status) => (
                <div key={status} className="flex items-center gap-2 text-sm text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: statusColors[status] }}
                  />
                  {status}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
                  Recent Orders
                </p>
                <h2 className="mt-2 text-xl font-semibold text-white">Latest tickets</h2>
              </div>
              <Link to="/dashboard/orders" className="text-sm font-semibold text-amber-300 hover:text-amber-200">
                View all
              </Link>
            </div>
            <div className="mt-5 space-y-3">
              {loading && <p className="text-sm text-slate-400">Loading orders...</p>}
              {!loading && orders.length === 0 && (
                <p className="rounded-lg border border-white/10 p-4 text-sm text-slate-400">No orders yet.</p>
              )}
              {orders.slice(0, 5).map((order) => (
                <article key={order._id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{order.customerName || "Guest"}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleString()} - {(order.items || []).length} item
                        {(order.items || []).length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-amber-200">{formatCurrency(order.total)}</p>
                      <p className="mt-1 text-xs text-slate-400">{order.status}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
              Popular Menu Items
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">Best sellers</h2>
            <div className="mt-6 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularItems} layout="vertical" margin={{ top: 0, right: 16, left: 18, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" horizontal={false} />
                  <XAxis type="number" stroke="#94a3b8" fontSize={12} tickLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={92}
                    stroke="#94a3b8"
                    fontSize={12}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#111111",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="quantity" fill="#eab308" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
              Revenue Analytics
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">Operational signals</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-slate-400">Completed revenue</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {formatCurrency(orders.filter((order) => order.status === "Completed").reduce((sum, order) => sum + (order.total || 0), 0))}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-slate-400">Cancelled value</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {formatCurrency(orders.filter((order) => order.status === "Cancelled").reduce((sum, order) => sum + (order.total || 0), 0))}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
              Quick Actions
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">Common admin tasks</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    to={action.path}
                    className="group flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm font-semibold text-slate-100 transition hover:border-amber-300/40 hover:bg-amber-300/10"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-amber-300/10 text-amber-200 transition group-hover:bg-amber-300 group-hover:text-black">
                      <Icon aria-hidden="true" />
                    </span>
                    {action.label}
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <section className="rounded-lg border border-white/10 bg-[#111111]/90 p-5">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
            Recent Customer Activity
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">Latest customers</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {customerActivity.length === 0 && (
              <p className="rounded-lg border border-white/10 p-4 text-sm text-slate-400">No customer activity yet.</p>
            )}
            {customerActivity.map((order) => (
              <article key={`customer-${order._id}`} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-cyan-300/10 text-cyan-200">
                    <FiUserPlus aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{order.customerName || "Guest"}</p>
                    <p className="mt-1 truncate text-xs text-slate-400">{order.phone || "No phone recorded"}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-300">
                  Ordered {formatCurrency(order.total)} - {order.status}
                </p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
};

export default Dashboard;
