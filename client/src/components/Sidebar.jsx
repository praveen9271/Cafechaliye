import { NavLink } from "react-router-dom";
import {
  FiArchive,
  FiBarChart2,
  FiCoffee,
  FiGrid,
  FiHome,
  FiPercent,
  FiSettings,
  FiShoppingBag,
  FiTag,
  FiTruck,
  FiUsers,
} from "react-icons/fi";

const primaryLinks = [
  { label: "Dashboard", path: "/dashboard", icon: FiHome },
  { label: "Orders", path: "/dashboard/orders", icon: FiShoppingBag },
  { label: "Menu", path: "/dashboard/menu", icon: FiCoffee },
  { label: "Categories", icon: FiGrid, disabled: true },
  { label: "Customers", icon: FiUsers, disabled: true },
  { label: "Offers & Coupons", path: "/offers", icon: FiPercent },
  { label: "Inventory", path: "/dashboard/inventory", icon: FiArchive },
  { label: "Staff", icon: FiTag, disabled: true },
  { label: "Reports", path: "/dashboard/reports", icon: FiBarChart2 },
  { label: "Settings", icon: FiSettings, disabled: true },
];

const additionalLinks = [
  { label: "Waste Management", path: "/dashboard/waste", icon: FiTruck },
];

const linkClasses = ({ isActive }) =>
  `flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
    isActive
      ? "bg-amber-300 text-black shadow-[0_14px_28px_rgba(234,179,8,0.18)]"
      : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
  }`;

const Sidebar = () => (
  <aside className="rounded-lg border border-white/10 bg-[#101010]/95 p-4 text-slate-100 shadow-[0_24px_70px_rgba(0,0,0,0.24)] xl:sticky xl:top-24 xl:h-[calc(100vh-7rem)] xl:overflow-y-auto">
    <div className="border-b border-white/10 pb-4">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300/80">
        Admin
      </p>
      <h2 className="mt-2 text-xl font-semibold text-white">Cafe Chaliye</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Orders, menu, sales, and daily operations.
      </p>
    </div>

    <nav className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-1" aria-label="Admin navigation">
      {primaryLinks.map((link) => {
        const Icon = link.icon;
        if (link.disabled) {
          return (
            <span
              key={link.label}
              className="flex min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-500"
              title="Coming soon"
            >
              <span className="flex items-center gap-3">
                <Icon aria-hidden="true" />
                {link.label}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-slate-600">Soon</span>
            </span>
          );
        }

        return (
          <NavLink key={link.path} to={link.path} end={link.path === "/dashboard"} className={linkClasses}>
            <Icon aria-hidden="true" />
            {link.label}
          </NavLink>
        );
      })}
    </nav>

    <div className="mt-5 border-t border-white/10 pt-4">
      <p className="px-3 text-xs font-bold uppercase tracking-[0.22em] text-slate-500">
        Additional Features
      </p>
      <nav className="mt-3 grid gap-2" aria-label="Additional admin features">
        {additionalLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink key={link.path} to={link.path} className={linkClasses}>
              <Icon aria-hidden="true" />
              {link.label}
            </NavLink>
          );
        })}
      </nav>
    </div>
  </aside>
);

export default Sidebar;
