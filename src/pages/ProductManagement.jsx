import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import bgImage from "../assets/product_management_bg.png";
import { Plus, Save, Pencil, Trash2, ArrowLeft } from "lucide-react";


const API = "http://localhost:5000/api/products";

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    saleType: "UNIT",
    baseUnit: "pack",
    actualPrice: "",
    discountedPrice: "",
  });

  /* ---------- TOAST STATE ---------- */
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  /* ---------- LOAD PRODUCTS ---------- */
  useEffect(() => {
    const fetchProducts = async () => {
      const res = await axios.get(API);
      setProducts(res.data);
    };
    fetchProducts();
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

  const loadProducts = async () => {
    const res = await axios.get(API);
    setProducts(res.data);
  };

  /* ---------- ADD / UPDATE ---------- */
  const saveProduct = async (e) => {
    e.preventDefault();

    const normalizedName = form.name.trim().toLowerCase();

    const duplicate = products.find(
      (p) =>
        p.name.trim().toLowerCase() === normalizedName &&
        p.id !== editId
    );

    if (duplicate) {
      showToast("Product already added");
      return;
    }

    if (
      form.discountedPrice !== "" &&
      Number(form.discountedPrice) >= Number(form.actualPrice)
    ) {
      showToast("Discounted price must be less than actual price");
      return;
    }

    const payload = {
      name: form.name,
      saleType: form.saleType,
      baseUnit: form.baseUnit,
      actualPrice: Number(form.actualPrice),
      discountedPrice:
        form.discountedPrice !== ""
          ? Number(form.discountedPrice)
          : null,
    };

    if (editId) {
      await axios.put(`${API}/${editId}`, payload);
      showToast("Product updated successfully", "success");
    } else {
      await axios.post(API, payload);
      showToast("Product added successfully", "success");

    }

    resetForm();
    loadProducts();
  };

  /* ---------- DELETE ---------- */
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete product?")) return;
    await axios.delete(`${API}/${id}`);
    loadProducts();
    showToast("Product deleted successfully", "success");
  };

  /* ---------- EDIT ---------- */
  const editProduct = (p) => {
    setEditId(p.id);
    setForm({
      name: p.name,
      saleType: p.saleType,
      baseUnit: p.baseUnit,
      actualPrice: p.actualPrice,
      discountedPrice: p.discountedPrice ?? "",
    });
  };

  const resetForm = () => {
    setForm({
      name: "",
      saleType: "UNIT",
      baseUnit: "pack",
      actualPrice: "",
      discountedPrice: "",
    });
    setEditId(null);
  };

  /* ---------- UI ---------- */
  return (
    /* FULL SCREEN BACKGROUND */
    <div
      className="min-h-screen w-full bg-fixed"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* BACK BUTTON - FIXED TOP LEFT */}
      <button
        onClick={() => navigate("/")}
        title="Back to home"
        className="
          fixed top-6 left-6 z-50 group
          flex items-center justify-center
          p-2.5 rounded-xl
          bg-emerald-500/10 backdrop-blur-md
          border border-emerald-400/30
          shadow-lg shadow-emerald-500/10
          text-emerald-400
          transition-all duration-300 ease-out
          hover:bg-emerald-500/20
          hover:border-emerald-400/60
          hover:shadow-xl hover:shadow-emerald-500/25
          hover:-translate-y-0.5
          active:translate-y-0
          focus:outline-none focus:ring-2 focus:ring-emerald-400/40
        "
      >
        <ArrowLeft
          className="
            w-8 h-8
            transition-transform duration-300
            group-hover:-translate-x-1
          "
        />
      </button>

      {/* DARK / BLUR OVERLAY */}
      <div className="min-h-screen bg-black/40 backdrop-blur-[2px]">

        {/* CONTENT CONTAINER (UNCHANGED WIDTH) */}
        <div className="p-6 max-w-7xl mx-auto relative flex justify-center">

          {/* TOAST */}
          {toast && (
            <div
              className={`
                fixed top-6 right-6 z-50 w-90
                backdrop-blur-md
                text-white
                rounded-xl overflow-hidden
                shadow-2xl
                border
                animate-alert-in
                ${toast.type === "success"
                  ? "bg-green-950/90 border-green-500/30"
                  : "bg-red-950/90 border-red-500/30"
                }
              `}
            >
              <div
                className={`h-1 ${toast.type === "success" ? "bg-green-500" : "bg-red-500"
                  } animate-toast-progress`}
              />

              <div className="flex gap-4 p-4">
                <div className="shrink-0">
                  <div
                    className={`
                      w-10 h-10 flex items-center justify-center
                      rounded-full text-xl animate-pulse
                      ${toast.type === "success"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                      }
                    `}
                  >
                    {toast.type === "success" ? "✔️" : "⚠️"}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm tracking-wide">
                    {toast.type === "success" ? "Success" : "Warning"}
                  </h4>
                  <p className="text-sm opacity-90 leading-snug">
                    {toast.message}
                  </p>
                </div>
              </div>
            </div>
          )}


          {/* CONTENT CARD */}
          <div
            className="
            bg-white/20
            backdrop-blur-xl
            rounded-2xl
            shadow-2xl
            border border-white/20
            flex flex-col
            max-h-[88vh]
            w-full
          "
          >
            {/* 🔹 TOP FIXED SECTION */}
            <div
              className="
              p-6
              border-b border-white/30
              bg-white/40
              backdrop-blur-xl
              sticky top-0 z-10
              rounded-t-2xl
            "
            >
              <h2 className="text-2xl font-bold mb-5 text-gray-900">
                Product Management
              </h2>

              {/* FORM */}
              <form
                onSubmit={saveProduct}
                className="grid grid-cols-5 gap-3"
              >
                <input
                  className="form-input"
                  placeholder="Product name"
                  value={form.name}
                  required
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />

                <div className="form-select-wrapper">
                  <select
                    className="form-select"
                    value={form.saleType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        saleType: e.target.value,
                        baseUnit: e.target.value === "WEIGHT" ? "gram" : "pack",
                      })
                    }
                  >
                    <option value="UNIT">UNIT</option>
                    <option value="WEIGHT">WEIGHT</option>
                  </select>

                  <span className="form-select-icon">▾</span>
                </div>


                <input
                  type="number"
                  className="form-input"
                  placeholder="Actual price *"
                  value={form.actualPrice}
                  required
                  onChange={(e) =>
                    setForm({
                      ...form,
                      actualPrice: e.target.value,
                    })
                  }
                />

                <input
                  type="number"
                  className="form-input"
                  placeholder="Discounted price"
                  value={form.discountedPrice}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discountedPrice: e.target.value,
                    })
                  }
                />

                <button className="form-button flex items-center justify-center gap-2">
                  {editId ? (
                    <>
                      <Save className="w-4 h-4 transition-transform duration-200 group-active:scale-90" />
                      Update
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 transition-transform duration-200 group-active:scale-90" />
                      Add
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* 🔹 SCROLLABLE TABLE SECTION */}
            <div className="overflow-auto flex-1 no-scrollbar bg-white/25 backdrop-blur-lg rounded-b-2xl">
              <table className="w-full border-collapse text-sm text-gray-900">
                <thead
                  className="
    sticky top-0 z-30
    bg-white/80 dark:bg-slate-900/75
    backdrop-blur-2xl backdrop-saturate-200
    border-b border-white/40 dark:border-slate-700/80
    shadow-[0_1px_0_rgba(255,255,255,0.35)]
    dark:shadow-[0_1px_0_rgba(0,0,0,0.6)]
  "
                >
                  <tr>
                    {["#", "Name", "Type", "Unit", "Actual ₹", "Discount ₹", "Actions"].map(
                      (h) => (
                        <th
                          key={h}
                          className="
            px-5 py-3.5
            text-[13.5px] font-bold
            tracking-[0.08em] uppercase
            font-sans
            text-slate-800 dark:text-slate-200
            bg-gradient-to-black
            from-white/60 via-white/30 to-white/5
            dark:from-slate-800/70 dark:via-slate-900/40 dark:to-slate-950/20
            border-b border-white/25 dark:border-slate-700/70
            whitespace-nowrap
          "
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>


                <tbody>
                  {products.map((p, index) => (
                    <tr
                      key={p.id}
                      className="hover:bg-white/50 transition"
                    >
                      <td className="td">
                        {index + 1}
                      </td>
                      <td className="td">{p.name}</td>
                      <td className="td">{p.saleType}</td>
                      <td className="td">{p.baseUnit}</td>
                      <td className="td">₹{p.actualPrice}</td>
                      <td className="td6">
                        {p.discountedPrice ? `₹${p.discountedPrice}` : "—"}
                      </td>
                      <td className="border-b border-white/20 p-3 space-x-2">

                        {/* Edit */}
                        <button
                          onClick={() => editProduct(p)}
                          className="edit-button"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="delete-button"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>
    </div>
  );

};

export default ProductManagement;