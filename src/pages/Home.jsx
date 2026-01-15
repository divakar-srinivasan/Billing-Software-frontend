import { useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import axios from "axios";
import { Settings } from "lucide-react";
import FeatureCard from "../components/common/FeaturedCard";
import billingBg from "../assets/home-bg.jpg";

const Home = () => {
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);
  const fileInputRef = useRef(null);
  const settingsRef = useRef(null);

  /* ---------- BACKUP HANDLER ---------- */
  const handleBackup = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/backup", {
        responseType: "blob",
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `backup_${new Date().getTime()}.db`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      setSettingsOpen(false);
      alert("Backup downloaded successfully!");
    } catch (err) {
      console.error("Backup failed:", err);
      alert("Failed to create backup. Please try again.");
    }
  };

  /* ---------- RESTORE HANDLER ---------- */
  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const confirmRestore = window.confirm(
      "Restoring will overwrite all existing data. Continue?"
    );
    if (!confirmRestore) {
      fileInputRef.current.value = "";
      return;
    }

    try {
      setRestoreLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      await axios.post("http://localhost:5000/api/restore", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(
        "Restore completed successfully!\nPlease restart the application to apply changes."
      );
      setSettingsOpen(false);
      fileInputRef.current.value = "";
    } catch (err) {
      console.error("Restore failed:", err);
      alert("Failed to restore backup. Please check the file and try again.");
    } finally {
      setRestoreLoading(false);
    }
  };

  /* ---------- CLOSE DROPDOWN ON ESC OR CLICK OUTSIDE ---------- */
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };

    const handleClickOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };

    if (settingsOpen) {
      window.addEventListener("keydown", handleEsc);
      window.addEventListener("mousedown", handleClickOutside);
      return () => {
        window.removeEventListener("keydown", handleEsc);
        window.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [settingsOpen]);

  return (
    <div
      className="min-h-screen bg-no-repeat bg-cover bg-center relative px-6 py-24 flex"
      style={{
        backgroundImage: `url(${billingBg})`,
      }}
    >
      {/* Warm Overlay (Brown Optimized) */}
      <div className="absolute inset-0 bg-[#2b1d12]/75"></div>

      {/* SETTINGS MENU - TOP RIGHT */}
      <div className="absolute top-6 right-6 z-20" ref={settingsRef}>
        <button
          onClick={() => setSettingsOpen(!settingsOpen)}
          className="p-2.5 rounded-lg bg-amber-600/20 backdrop-blur-sm border border-amber-400/40
           text-amber-300 transition-all duration-300 ease-out hover:bg-amber-600/30 
           hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-600/20 focus:outline-none 
           focus:ring-2 focus:ring-amber-400/40"
          title="Settings & Data Management"
        >
          <Settings size={20} />
        </button>

        {/* DROPDOWN MENU */}
        {settingsOpen && (
          <div className="absolute top-full right-0 mt-2 w-56 bg-white/95 backdrop-blur-md 
           rounded-xl border border-amber-200/40 shadow-xl shadow-black/20 overflow-hidden 
           transition-all duration-200 ease-out origin-top-right animate-in fade-in zoom-in-95">

            {/* BACKUP OPTION */}
            <button
              onClick={handleBackup}
              className="w-full px-4 py-3 text-left text-slate-800 hover:bg-amber-50/80 
               transition-colors duration-150 border-b border-amber-100/40 font-medium text-sm
               flex items-center gap-3"
            >
              <span>💾</span>
              Backup Data
            </button>

            {/* RESTORE OPTION */}
            <button
              onClick={handleRestoreClick}
              disabled={restoreLoading}
              className="w-full px-4 py-3 text-left transition-colors duration-150 font-medium text-sm
               flex flex-col gap-1 hover:bg-red-50/80 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <div className="flex items-center gap-3">
                <span>♻️</span>
                {restoreLoading ? "Restoring..." : "Restore Data"}
              </div>
              <p className="text-xs text-slate-500 font-normal ml-6">
                App restart required
              </p>
            </button>
          </div>
        )}
      </div>

      {/* Hidden file input for restore */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".db"
        onChange={handleFileSelect}
        className="hidden"
      />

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
            onClick={() => navigate("/bills")}
            icon="🧾"
            title="Billing & Invoice"
            desc="Generate professional invoices within seconds."
          />
          <FeatureCard
            onClick={() => navigate("/sales-report")}
            icon="📊"
            title="Sales Reports"
            desc="Weekly and monthly sales analysis with charts."
          />
        <FeatureCard
          onClick={() => navigate("/customers")}
          icon="👤"
          title="Customers"
          desc="Add, view and manage customers easily."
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
