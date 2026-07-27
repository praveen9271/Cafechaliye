import { FiCoffee } from "react-icons/fi";

const PageLoader = ({ compact = false }) => (
  <div className={`grid place-items-center px-5 ${compact ? "min-h-[260px]" : "min-h-[calc(100vh-88px)]"}`}>
    <div className="text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-[#d4af37]/35 bg-[#d4af37]/10 text-[#d4af37] shadow-[0_18px_48px_rgba(0,0,0,0.22)]">
        <FiCoffee size={30} />
      </span>
      <p className="mt-5 text-xs font-black uppercase tracking-[0.28em] text-[#d4af37]">
        Cafe Chaliye
      </p>
      <div className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
        <span className="page-loader-bar block h-full rounded-full bg-gradient-to-r from-[#d4af37] via-[#f4d03f] to-[#b8860b]" />
      </div>
    </div>
  </div>
);

export default PageLoader;
