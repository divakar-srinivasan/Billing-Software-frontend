import { useNavigate } from "react-router-dom";
import FeatureCard from "../components/common/FeaturedCard";
import billingBg from "../assets/home-bg.jpg";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen bg-no-repeat bg-cover bg-center relative px-6 py-24 flex"
      style={{
        backgroundImage: `url(${billingBg})`,
      }}
    >
      {/* Warm Overlay (Brown Optimized) */}
      <div className="absolute inset-0 bg-[#2b1d12]/75"></div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto w-full text-center text-[#f5f0e6]">

        {/* Intro Section */}
        <div className="mb-14 animate-slideDown">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-wide">
            Sakthi{" "}
            <span className="text-amber-400 drop-shadow">
              Stores
            </span>
          </h1>

          <p className="mt-4 text-lg md:text-xl text-[#e6ddcc]">
            Smart & Reliable Billing System for Retail Shops
          </p>

          <p className="mt-2 text-sm text-[#d6c7b2]">
            Fast Billing • Inventory Control • Sales Reports • Offline Support
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          <FeatureCard
            onClick={() => navigate("/product-management")}
            icon="📦"
            title="Product Management"
            desc="Manage products, prices and categories effortlessly."
          />
          <FeatureCard
            icon="🧾"
            title="Billing & Invoice"
            desc="Generate professional invoices within seconds."
          />
          <FeatureCard
            icon="📉"
            title="Stock Tracking"
            desc="Real-time stock updates with low-stock alerts."
          />
          <FeatureCard
            icon="📊"
            title="Sales Reports"
            desc="Daily, monthly and yearly sales analysis."
          />
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate("/billing")}
          className="
            bg-amber-600 hover:bg-amber-700
            text-[#2b1d12]
            px-12 py-4 rounded-xl text-lg font-semibold
            shadow-xl shadow-black/40
            transition transform hover:scale-105
          "
        >
          Start Billing
        </button>
      </div>
    </div>
  );
};

export default Home;
