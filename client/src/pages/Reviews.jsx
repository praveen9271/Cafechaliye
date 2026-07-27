import { useState } from "react";
import { FiCamera, FiFilter, FiHeart, FiStar, FiThumbsUp } from "react-icons/fi";
import SafeImage from "../components/SafeImage.jsx";
import { galleryImages } from "../data/siteContent.js";

const reviews = [
  ["Simran K.", "Paneer burger and cold coffee were fresh. Delivery was quick and packaging felt neat.", "Paneer Burger", 5, true],
  ["Arjun S.", "Pocket-friendly cafe with proper hangout vibes. Fries and pasta are my repeat order.", "Mix Sauce Pasta", 5, true],
  ["Mehak R.", "Loved the ambience and the coffee. The ordering flow is simple and clean now.", "Cold Coffee", 4, true],
  ["Harpreet G.", "Good taste, fast service and friendly staff. Cafe Chaliye feels local but polished.", "Classic Pizza", 5, false],
];

const Reviews = () => {
  const [filter, setFilter] = useState("All");
  const visibleReviews = filter === "All" ? reviews : reviews.filter((review) => review[3] >= Number(filter));

  return (
    <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="section-label">Customer Love</p>
            <h1 className="section-title mt-3">Reviews</h1>
            <p className="section-copy mt-4 max-w-2xl">Verified-style customer feedback, photo moments and rating filters for trust building.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["All", "5", "4"].map((item) => (
              <button key={item} type="button" onClick={() => setFilter(item)} className={`cat-tab ${filter === item ? "active" : ""}`}>
                {item === "All" ? "All Reviews" : `${item}+ Stars`}
              </button>
            ))}
          </div>
        </div>

        <section className="mt-8 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <div className="glass-card p-6">
            <p className="section-label">Overall Rating</p>
            <div className="mt-4 flex items-end gap-3">
              <span className="gold-text font-display text-7xl font-black">4.8</span>
              <div className="pb-2">
                <div className="flex gap-1 text-[#d4af37]">{Array.from({ length: 5 }).map((_, index) => <FiStar key={index} fill="currentColor" />)}</div>
                <p className="mt-2 text-sm text-white/52">Based on local cafe orders and visits.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-3">
              {["Taste", "Packaging", "Delivery", "Ambience"].map((item, index) => (
                <div key={item}>
                  <div className="flex justify-between text-sm font-bold text-white/68"><span>{item}</span><span>{96 - index * 4}%</span></div>
                  <div className="mt-2 h-2 rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-[#d4af37] to-[#f4d03f]" style={{ width: `${96 - index * 4}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {visibleReviews.map(([name, copy, dish, rating, verified], index) => (
              <article key={name} className="glass-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-black">{name}</p>
                    <p className="mt-1 text-xs text-[#ffd071]">{dish}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#d4af37] px-3 py-1 text-xs font-black text-black"><FiStar fill="currentColor" /> {rating}.0</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-white/62">{copy}</p>
                <SafeImage src={galleryImages[index]} alt={`${dish} review`} className="mt-4 h-36 w-full rounded-xl object-cover" />
                <div className="mt-4 flex items-center justify-between text-xs text-white/45">
                  <span className="inline-flex items-center gap-2">{verified ? <FiThumbsUp className="text-[#d4af37]" /> : <FiCamera className="text-[#d4af37]" />} {verified ? "Verified customer" : "Photo review"}</span>
                  <button type="button" className="inline-flex items-center gap-1 transition hover:text-[#d4af37]"><FiHeart /> Like</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-6 rounded-2xl border border-[#d4af37]/16 bg-white/[.03] p-5">
          <div className="flex items-center gap-3 text-[#d4af37]"><FiFilter /> <span className="font-black uppercase">Next step</span></div>
          <p className="mt-2 text-sm text-white/55">Future backend review support can connect this page to real orders, moderation and item-level ratings.</p>
        </div>
      </div>
    </div>
  );
};

export default Reviews;
