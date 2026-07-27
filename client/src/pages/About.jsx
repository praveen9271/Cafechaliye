import { createElement } from "react";
import { FiAward, FiCoffee, FiHeart, FiMusic, FiUsers } from "react-icons/fi";
import SafeImage from "../components/SafeImage.jsx";
import { ambienceImage } from "../data/siteContent.js";

const About = () => (
  <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
    <div className="mx-auto grid max-w-[1500px] gap-8 lg:grid-cols-[.95fr_1.05fr]">
      <div>
        <p className="section-label">About Us</p>
        <h1 className="section-title mt-3">Yaari, swaad aur <span className="gold-text">simple happiness.</span></h1>
        <p className="section-copy mt-5 max-w-2xl text-lg">
          Cafe Chaliye is built like a warm neighbourhood cafe: quick bites, vegetarian food, friendly seating and a Punjabi-vibe mood without making the ordering flow messy.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            [FiCoffee, "Fresh and hygienic food"],
            [FiHeart, "Made with love"],
            [FiAward, "Pocket friendly prices"],
            [FiUsers, "Great for friends"],
          ].map(([Icon, title]) => (
            <div key={title} className="glass-card flex items-center gap-4 p-5">
              {createElement(Icon, { className: "text-[#d4af37]", size: 28 })}
              <p className="font-black">{title}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative min-h-[520px] overflow-hidden rounded-2xl border border-[#d4af37]/18 bg-[#151515]">
        <SafeImage src={ambienceImage} alt="Cafe Chaliye ambience" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/48 to-black/18" />
        <div className="relative flex min-h-[520px] flex-col justify-end p-8">
          <FiMusic className="text-[#d4af37]" size={34} />
          <p className="font-display mt-5 max-w-md text-3xl font-bold leading-9">Where every meal begins with Chaliye.</p>
          <p className="font-luxury mt-4 text-xl italic text-[#d4af37]">- Cafe Chaliye</p>
        </div>
      </div>
    </div>
  </div>
);

export default About;
