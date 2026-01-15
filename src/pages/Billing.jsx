import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft } from "lucide-react";

const API = "http://localhost:5000/api/products";


/* ---------- SAFE HELPERS ---------- */
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const getEffectivePrice = (discountedPrice, actualPrice) => discountedPrice ?? actualPrice;


const createBill = (items, total) => ({
  billNo: crypto.randomUUID(),
  billDate: new Date().toISOString(),
  items,
  total,
});

const Billing = () => {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef(null);
  const listRef = useRef([]);
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(API);
        const formatted = res.data.map((p) => ({
          id: p.id,
          name: p.name,
          saleType: p.saleType,
          baseUnit: p.baseUnit,
          actualPrice: p.actualPrice,
          discountedPrice: p.discountedPrice,
        }));

        setProducts(formatted);
      } catch (err) {
        console.error("Failed to load products", err);
      }
    };

    fetchProducts();
  }, []);

  /* ---------- AUTO FOCUS ---------- */
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* ---------- ESC KEY TO GO HOME ---------- */
  useEffect(() => {
    const handleEscapeKey = (e) => {
      if (e.key === "Escape") {
        navigate("/");
      }
    };

    window.addEventListener("keydown", handleEscapeKey);
    return () => window.removeEventListener("keydown", handleEscapeKey);
  }, [navigate]);

  /* ---------- SEARCH ---------- */
  const searchText = search.toLowerCase().trim();

  const getPriority = (name) => {
    if (!searchText) return 0;
    const words = name.split(" ");

    if (searchText.length <= 2) {
      return words.some((w) => w.startsWith(searchText)) ? 1 : 5;
    }
    if (name === searchText) return 1;
    if (words.some((w) => w === searchText)) return 2;
    if (words.some((w) => w.startsWith(searchText))) return 3;
    if (name.includes(searchText)) return 4;
    return 5;
  };

  const filteredProducts = products
    .map((p) => ({ ...p, _priority: getPriority(p.name.toLowerCase()) }))
    .filter((p) => p._priority < 5)
    .sort((a, b) => a._priority - b._priority);

  useEffect(() => {
    listRef.current[selectedIndex]?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  /* ---------- SELECTED PRODUCTS (NEW - SAFE) ---------- */
  const selectedProductIds = new Set(cart.map((item) => item.productId));


  /* ---------- PRODUCT SELECT ---------- */
  const handleProductSelect = (product) => {
    if (product.saleType === "UNIT") {
      addUnit(product);
    } else {
      addWeight(product, 100); // default 100g
    }
  };

  /* ---------- ADD UNIT ---------- */
  const addUnit = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      const effectivePrice = getEffectivePrice(product.discountedPrice, product.actualPrice);

      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? {
              ...i,
              quantity: i.quantity + 1,
              lineTotal: round2((i.quantity + 1) * effectivePrice),
            }
            : i
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          saleType: "UNIT",
          quantity: 1,
          unit: product.baseUnit,
          actualPrice: product.actualPrice,
          discountedPrice: product.discountedPrice,
          lineTotal: round2(effectivePrice),
        },
      ];
    });
  };

  /* ---------- ADD WEIGHT ---------- */
  const addWeight = (product, grams) => {
    const effectivePrice = getEffectivePrice(product.discountedPrice, product.actualPrice);
    const pricePerGram = effectivePrice / 1000;

    setCart((prev) => [
      ...prev,
      {
        productId: product.id,
        name: product.name,
        saleType: "WEIGHT",
        quantity: grams,
        unit: product.baseUnit,
        actualPrice: product.actualPrice,
        discountedPrice: product.discountedPrice,
        lineTotal: round2(grams * pricePerGram),
      },
    ]);
  };

  /* ---------- BILL ITEM UPDATERS ---------- */
  const updateWeight = (id, grams) => {
    setCart((prev) =>
      prev.map((item) => {
        const effectivePrice = getEffectivePrice(item.discountedPrice, item.actualPrice);
        const pricePerGram = effectivePrice / 1000;
        return item.productId === id
          ? {
            ...item,
            quantity: Math.max(0, grams),
            lineTotal: round2(Math.max(0, grams) * pricePerGram),
          }
          : item;
      })
    );
  };

  const incWeight = (id, step = 100) =>
    updateWeight(
      id,
      cart.find((i) => i.productId === id)?.quantity + step
    );

  const decWeight = (id, step = 100) =>
    updateWeight(
      id,
      cart.find((i) => i.productId === id)?.quantity - step
    );

  const incUnit = (id) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.productId === id) {
          const effectivePrice = getEffectivePrice(i.discountedPrice, i.actualPrice);
          return {
            ...i,
            quantity: i.quantity + 1,
            lineTotal: round2((i.quantity + 1) * effectivePrice),
          };
        }
        return i;
      })
    );
  };

  const decUnit = (id) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.productId === id) {
            const effectivePrice = getEffectivePrice(i.discountedPrice, i.actualPrice);
            return {
              ...i,
              quantity: i.quantity - 1,
              lineTotal: round2((i.quantity - 1) * effectivePrice),
            };
          }
          return i;
        })
        .filter((i) => i.quantity > 0)
    );
  };

  /* ---------- KEYBOARD ---------- */
  const handleKeyDown = (e) => {
    if (!filteredProducts.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) =>
        Math.min(i + 1, filteredProducts.length - 1)
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    }

    if (e.key === "Enter") {
      e.preventDefault();
      handleProductSelect(filteredProducts[selectedIndex]);
      setSearch("");
      setSelectedIndex(0);
    }
  };

  const total = round2(cart.reduce((s, i) => s + i.lineTotal, 0));

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.productId !== id));
  };


  /* ---------- GENERATE BILL ---------- */
  const generateBill = async () => {
    if (!cart.length) return alert("Cart is empty");

    const bill = createBill(cart, total);

    try {
      // Persist bill to backend
      await axios.post("http://localhost:5000/api/bills", bill);

      // Only navigate after successful persistence
      navigate('/bill', { state: { bill } });

      // Clear cart and search after navigation
      setCart([]);
      setSearch("");
      setSelectedIndex(0);
    } catch (err) {
      console.error("Failed to save bill:", err);
      alert("Failed to generate bill. Please try again.");
    }
  };


  /* ---------- UI ---------- */
  return (

    <div className="screen-only min-h-screen p-6 grid md:grid-cols-2 gap-6 bg-linear-to-br from-slate-50 via-slate-50 to-emerald-50/20">

      {/* PRODUCTS */}
      <div className="flex flex-col h-[calc(100vh-3rem)] bg-white/95 backdrop-blur-sm rounded-2xl border border-emerald-200/40 shadow-xl shadow-emerald-500/5">

        {/* FIXED SEARCH BAR */}
        <div className="p-4 border-b border-emerald-100/50 bg-linear-to-r from-white/80 to-emerald-50/40 backdrop-blur-sm sticky top-0 z-10 flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="rounded-lg flex items-center justify-center p-2.5
          bg-emerald-500/8 backdrop-blur-md
          border border-emerald-300/40
          shadow-md shadow-emerald-500/5
          text-emerald-600
          transition-all duration-300 ease-in-out
          hover:bg-emerald-500/15
          hover:border-emerald-400/50
          hover:shadow-lg hover:shadow-emerald-500/15
          hover:scale-105 hover:-translate-y-0.5
          active:scale-95 active:translate-y-0
          focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
            title="Back to home"
          >
            <ArrowLeft size={20} />
          </button>
          <input
            ref={inputRef}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search product"
            className="    w-full
                          px-4 py-3
                          rounded-lg
                          bg-white/90 backdrop-blur-sm
                          border border-emerald-200/50
                          placeholder-emerald-500/60 
                          shadow-sm
                          transition-all duration-300 ease-in-out
                          focus:outline-none
                          focus:border-emerald-400
                          focus:ring-2 focus:ring-emerald-400/40
                          focus:bg-white focus:shadow-md focus:shadow-emerald-500/8
                          hover:border-emerald-300/70 hover:shadow-sm hover:shadow-emerald-400/5"
          />
        </div>

        {/* SCROLLABLE PRODUCT LIST */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {(search ? filteredProducts : products)
            .filter(p => !selectedProductIds.has(p.id))
            .map((p, i) => (
              <div
                key={p.id}
                ref={(el) => (listRef.current[i] = el)}
                onClick={() => handleProductSelect(p)}
                className={`p-3 border rounded-lg cursor-pointer flex items-center justify-between
    transition-all duration-250 ease-out
    ${search && i === selectedIndex
                    ? "bg-emerald-100/60 border-emerald-400 border-2 shadow-md shadow-emerald-400/15 scale-[1.01]"
                    : "border-slate-200/60 hover:bg-emerald-50/40 hover:border-emerald-300/60 hover:shadow-sm hover:shadow-emerald-400/8 active:scale-[0.98]"}
  `}
              >
                {/* LEFT: PRODUCT NAME */}
                <span className="font-medium truncate">
                  {p.name}
                </span>

                {/* RIGHT: PRICE */}
                <div className="text-sm font-semibold text-slate-700 whitespace-nowrap flex items-center gap-2">
                  {p.discountedPrice && p.discountedPrice !== p.actualPrice ? (
                    <>
                      <span className="line-through text-slate-400">₹{p.actualPrice}</span>
                      <span className="font-bold text-emerald-700">₹{p.discountedPrice}</span>
                    </>
                  ) : (
                    <span>₹{p.actualPrice}</span>
                  )}
                </div>
              </div>

            ))}
        </div>

      </div>


      <div className="flex flex-col sticky top-6 h-[calc(100vh-3rem)] bg-white/95 backdrop-blur-sm rounded-2xl border border-emerald-200/40 shadow-xl shadow-emerald-500/5 relative">

        <img
          src="/src/assets/icon.png"
          alt=""
          className="absolute top-1/2 left-1/2 w-96 h-96 -translate-x-1/2 -translate-y-1/2 opacity-[0.1] pointer-events-none"
          aria-hidden="true"
        />

        <h2 className="p-4 border-b border-emerald-100/50 font-bold bg-gradient-to-r from-white/80 to-emerald-50/40 text-slate-800 relative z-10">
          Current Bill
        </h2>

        <div className="p-4 space-y-2 flex-1 overflow-y-auto relative z-10">
          {cart.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-20
          py-2 px-3
          hover:bg-emerald-50/40
          transition-all duration-200 ease-out
          rounded-lg border border-transparent hover:border-emerald-200/40"
            >
              {/* NAME */}
              <div className="flex-1">
                <p className="font-medium truncate text-slate-800">
                  {item.name}
                </p>
              </div>

              {/* CONTROLS */}
              <div className="flex items-center justify-center gap-2 w-40">
                {item.saleType === "WEIGHT" && (
                  <>
                    <button
                      onClick={() => decWeight(item.productId)}
                      className="px-2 py-1 rounded
                  bg-red-100/70 text-red-700
                  hover:bg-red-200/80 hover:shadow-sm hover:shadow-red-300/20
                  active:bg-red-300/80 active:scale-95
                  transition-all duration-200 ease-out
                  border border-red-200/50"
                    >
                      −
                    </button>

                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        updateWeight(
                          item.productId,
                          Number(e.target.value || 0)
                        )
                      }
                      className="w-20 border border-emerald-200/60 rounded text-center bg-white/90
                  focus:outline-none
                  focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400
                  transition-all duration-200 ease-out
                  hover:border-emerald-300/80
                  text-slate-700"
                    />

                    <button
                      onClick={() => incWeight(item.productId)}
                      className="px-2 py-1 rounded
                  bg-emerald-100/70 text-emerald-700
                  hover:bg-emerald-200/80 hover:shadow-sm hover:shadow-emerald-300/20
                  active:bg-emerald-300/80 active:scale-95
                  transition-all duration-200 ease-out
                  border border-emerald-200/50"
                    >
                      +
                    </button>
                  </>
                )}

                {item.saleType === "UNIT" && (
                  <>
                    <button
                      onClick={() => decUnit(item.productId)}
                      className="px-2 py-1 rounded
                  bg-red-100/70 text-red-700
                  hover:bg-red-200/80 hover:shadow-sm hover:shadow-red-300/20
                  active:bg-red-300/80 active:scale-95
                  transition-all duration-200 ease-out
                  border border-red-200/50"
                    >
                      −
                    </button>

                    <span className="text-center min-w-5 text-slate-800 font-medium">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => incUnit(item.productId)}
                      className="px-2 py-1 rounded
                  bg-emerald-100/70 text-emerald-700
                  hover:bg-emerald-200/80 hover:shadow-sm hover:shadow-emerald-300/20
                  active:bg-emerald-300/80 active:scale-95
                  transition-all duration-200 ease-out
                  border border-emerald-200/50"
                    >
                      +
                    </button>
                  </>
                )}
              </div>

              {/* PRICE + DELETE */}
              <div className="w-28 flex items-center justify-end gap-6">
                <div className="flex flex-col items-end">
                  {item.discountedPrice && item.discountedPrice !== item.actualPrice && (
                    <span className="text-xs line-through text-slate-400">₹{item.actualPrice.toFixed(2)}</span>
                  )}
                  <span className="font-semibold text-slate-900 whitespace-nowrap">
                    ₹{item.lineTotal.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => removeItem(item.productId)}
                  className="text-red-500/60
              hover:text-red-700 hover:scale-110
              transition-all duration-250 ease-out
              rounded-full p-1.5 hover:bg-red-50/80
              border border-transparent hover:border-red-200/40"
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* TOTAL */}
        <div className="border-t border-emerald-100/50 p-4 bg-gradient-to-r from-white/80 to-emerald-50/30 relative z-10">
          <div className="font-bold mb-2 text-slate-900">
            Total: ₹{total.toFixed(2)}
          </div>
          <button
            onClick={generateBill}
            className="w-full bg-emerald-600 text-white py-2.5 rounded-lg
        hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-600/25
        active:scale-95 active:shadow-md
        transition-all duration-250 ease-out
        font-medium
        border border-emerald-600/80"
          >
            Generate Bill
          </button>
        </div>
      </div>
    </div>
  );
};

export default Billing;
