import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Plus, Edit2, Trash2, X } from "lucide-react";

const API = "http://localhost:5000/api";

const Customers = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: "", mobile: "" });
    const [submitting, setSubmitting] = useState(false);
    const formRef = useRef(null);

    /* ---------- FETCH CUSTOMERS ---------- */
    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async (searchQuery = "") => {
        try {
            setLoading(true);
            const url = searchQuery
                ? `${API}/customers?search=${encodeURIComponent(searchQuery)}`
                : `${API}/customers`;
            const res = await axios.get(url);
            setCustomers(res.data || []);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch customers:", err);
            setError("Failed to load customers");
        } finally {
            setLoading(false);
        }
    };

    /* ---------- HANDLE SEARCH ---------- */
    const handleSearch = (e) => {
        const query = e.target.value;
        setSearch(query);
        fetchCustomers(query);
    };

    /* ---------- CLOSE FORM ON ESC ---------- */
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape") {
                resetForm();
            }
        };

        if (showForm) {
            window.addEventListener("keydown", handleEsc);
            return () => window.removeEventListener("keydown", handleEsc);
        }
    }, [showForm]);

    /* ---------- RESET FORM ---------- */
    const resetForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({ name: "", mobile: "" });
    };

    /* ---------- HANDLE ADD/EDIT SUBMIT ---------- */
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.mobile.trim()) {
            alert("Please fill in all fields");
            return;
        }

        try {
            setSubmitting(true);

            if (editingId) {
                // Edit customer
                await axios.put(`${API}/customers/${editingId}`, {
                    name: formData.name.trim(),
                    mobile: formData.mobile.trim(),
                });

                setCustomers((prev) =>
                    prev.map((c) =>
                        c.id === editingId
                            ? { ...c, name: formData.name.trim(), mobile: formData.mobile.trim() }
                            : c
                    )
                );
            } else {
                // Add new customer
                const res = await axios.post(`${API}/customers`, {
                    name: formData.name.trim(),
                    mobile: formData.mobile.trim(),
                });

                setCustomers((prev) => [...prev, res.data]);
            }

            resetForm();
        } catch (err) {
            console.error("Failed to save customer:", err);
            alert("Failed to save customer. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    /* ---------- HANDLE EDIT ---------- */
    const handleEdit = (customer) => {
        setEditingId(customer.id);
        setFormData({ name: customer.name, mobile: customer.mobile });
        setShowForm(true);
        setTimeout(() => formRef.current?.focus(), 0);
    };

    /* ---------- HANDLE DELETE ---------- */
    const handleDelete = async (id) => {
        if (window.confirm("Delete this customer?")) {
            try {
                await axios.delete(`${API}/customers/${id}`);
                setCustomers((prev) => prev.filter((c) => c.id !== id));
            } catch (err) {
                console.error("Failed to delete customer:", err);
                alert("Failed to delete customer. Please try again.");
            }
        }
    };

    /* ---------- HANDLE INPUT CHANGE ---------- */
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    /* ---------- UI ---------- */
    return (
        <div className="min-h-screen p-6 bg-gradient-to-br from-slate-50 via-slate-50 to-emerald-50/20">
            {/* HEADER */}
            <div className="mb-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate("/")}
                        className="rounded-lg p-2.5 border border-emerald-300/40 bg-emerald-500/8 
             text-emerald-600 backdrop-blur-sm transition-all duration-300 ease-out
             hover:bg-emerald-500/15 hover:border-emerald-400/60 hover:shadow-lg 
             hover:shadow-emerald-500/10 hover:scale-105 hover:-translate-y-0.5
             active:scale-95 active:translate-y-0 focus:outline-none focus:ring-2 
             focus:ring-emerald-400/40"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-3xl font-bold text-slate-800">Customers</h1>
                </div>

                <button
                    onClick={() => {
                        setShowForm(true);
                        setEditingId(null);
                        setFormData({ name: "", mobile: "" });
                        setTimeout(() => formRef.current?.focus(), 0);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white
           transition-all duration-300 ease-out hover:bg-emerald-700 hover:shadow-lg 
           hover:shadow-emerald-600/25 active:scale-95 font-medium"
                >
                    <Plus size={18} />
                    Add Customer
                </button>
            </div>

            {/* SEARCH BAR */}
            {customers.length > 0 && !loading && (
                <div className="mb-6">
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearch}
                        placeholder="Search by name or mobile..."
                        className="w-full px-4 py-2 border border-emerald-200/60 rounded-lg bg-white/90
             focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400
             transition-all duration-200"
                    />
                </div>
            )}

            {/* FORM MODAL */}
            {showForm && (
                <div className="mb-6 bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-200/40 
         p-6 shadow-lg shadow-emerald-500/10">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-slate-800">
                            {editingId ? "Edit Customer" : "Add New Customer"}
                        </h2>
                        <button
                            onClick={resetForm}
                            className="p-1 text-slate-600 hover:text-slate-800 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Customer Name
                            </label>
                            <input
                                ref={formRef}
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Enter customer name"
                                className="w-full px-3 py-2 border border-emerald-200/60 rounded-lg bg-white/90
                 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400
                 transition-all duration-200"
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Mobile Number
                            </label>
                            <input
                                type="tel"
                                name="mobile"
                                value={formData.mobile}
                                onChange={handleInputChange}
                                placeholder="Enter mobile number"
                                className="w-full px-3 py-2 border border-emerald-200/60 rounded-lg bg-white/90
                 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400
                 transition-all duration-200"
                            />
                        </div>

                        <div className="flex gap-3 justify-end">
                            <button
                                type="button"
                                onClick={resetForm}
                                disabled={submitting}
                                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700
                 hover:bg-slate-50 transition-colors duration-200 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="px-4 py-2 rounded-lg bg-emerald-600 text-white
                 hover:bg-emerald-700 transition-colors duration-200 font-medium disabled:opacity-50"
                            >
                                {submitting ? "Saving..." : editingId ? "Update" : "Save"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* LOADING STATE */}
            {loading && (
                <div className="text-center py-12">
                    <p className="text-slate-600">Loading customers...</p>
                </div>
            )}

            {/* ERROR STATE */}
            {error && (
                <div className="mb-6 p-4 bg-red-100/80 border border-red-300 rounded-lg text-red-700">
                    {error}
                </div>
            )}

            {/* CUSTOMERS LIST */}
            {!loading && customers.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-slate-600 text-lg">
                        {search ? "No customers found" : "No customers yet"}
                    </p>
                    <p className="text-slate-500 text-sm mt-1">Click "Add Customer" to get started</p>
                </div>
            ) : (
                !loading && (
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-200/40 
           overflow-hidden shadow-lg shadow-emerald-500/5">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gradient-to-r from-white/80 to-emerald-50/40 border-b 
                   border-emerald-100/50">
                                        <th className="px-6 py-3 text-left font-semibold text-slate-800">Name</th>
                                        <th className="px-6 py-3 text-left font-semibold text-slate-800">Mobile</th>
                                        <th className="px-6 py-3 text-center font-semibold text-slate-800">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {customers.map((customer) => (
                                        <tr
                                            key={customer.id}
                                            className="border-t border-emerald-100/50 hover:bg-emerald-50/40 
                       transition-colors duration-150"
                                        >
                                            <td className="px-6 py-3 text-slate-800 font-medium">
                                                {customer.name}
                                            </td>
                                            <td className="px-6 py-3 text-slate-700">{customer.mobile}</td>
                                            <td className="px-6 py-3 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => handleEdit(customer)}
                                                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 
                             transition-colors duration-150"
                                                        title="Edit customer"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(customer.id)}
                                                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 
                             transition-colors duration-150"
                                                        title="Delete customer"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* CUSTOMER COUNT */}
                        <div className="px-6 py-3 bg-emerald-50/40 border-t border-emerald-100/50 text-sm 
             text-slate-600">
                            Total: <span className="font-semibold text-emerald-700">{customers.length}</span> customer(s)
                        </div>
                    </div>
                )
            )}
        </div>
    );
};

export default Customers;
