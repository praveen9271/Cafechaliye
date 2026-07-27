import SpecialOffers from "../components/SpecialOffers.jsx";

const Offers = () => (
  <div className="luxury-page min-h-screen px-4 py-12 text-white sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1500px]">
      <div className="mb-8">
        <p className="section-label">Cafe Deals</p>
        <h1 className="section-title mt-3">Special <span className="gold-text">Offers</span></h1>
        <p className="section-copy mt-4 max-w-2xl">All active Cafe Chaliye deals in one clean black-gold experience.</p>
      </div>

      <SpecialOffers standalone />
    </div>
  </div>
);

export default Offers;
