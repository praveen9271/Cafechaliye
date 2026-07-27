import { useMemo, useState } from "react";
import { FiCamera, FiX } from "react-icons/fi";
import { AnimatePresence, motion as Motion } from "framer-motion";
import SafeImage from "../components/SafeImage.jsx";
import { galleryImages } from "../data/siteContent.js";

const filters = ["All", "Food", "Cafe", "Interior", "Coffee"];

const Gallery = () => {
  const [filter, setFilter] = useState("All");
  const [activeImage, setActiveImage] = useState(null);

  const images = useMemo(() => galleryImages.map((src, index) => ({
    src,
    category: ["Cafe", "Interior", "Coffee", "Food", "Coffee", "Food"][index] || "Cafe",
  })).filter((item) => filter === "All" || item.category === filter), [filter]);

  return (
    <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="section-label">Cafe Moments</p>
            <h1 className="section-title mt-3">Gallery</h1>
            <p className="section-copy mt-4 max-w-2xl">Cafe photos with category filters and lightbox view.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button key={item} type="button" onClick={() => setFilter(item)} className={`cat-tab ${filter === item ? "active" : ""}`}>{item}</button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-[#d4af37]/16 bg-white/[.03] p-4 backdrop-blur">
          <div className="mb-5 flex items-center gap-3">
            <FiCamera className="text-[#d4af37]" size={26} />
            <h2 className="font-display text-2xl font-black text-[#d4af37]">Cafe Chaliye Photos</h2>
          </div>
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-4">
            {images.map((image, index) => (
              <Motion.button key={image.src} type="button" onClick={() => setActiveImage(image.src)} className="gallery-item mb-4 block w-full overflow-hidden rounded-xl border border-white/[.07] bg-black/20 text-left" whileHover={{ y: -4 }}>
                <SafeImage src={image.src} alt={`Cafe Chaliye ${image.category}`} loading="lazy" className={`w-full object-cover ${index % 3 === 0 ? "h-80" : "h-56"}`} />
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-black text-[#d4af37]">{image.category}</span>
                  <span className="text-xs text-white/42">Zoom</span>
                </div>
              </Motion.button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activeImage && (
          <Motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/82 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button type="button" onClick={() => setActiveImage(null)} aria-label="Close image" className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white text-black"><FiX /></button>
            <Motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="max-h-[86vh] max-w-5xl overflow-hidden rounded-2xl border border-[#d4af37]/35">
              <SafeImage src={activeImage} alt="Cafe Chaliye enlarged gallery" className="max-h-[86vh] w-full object-contain" />
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
