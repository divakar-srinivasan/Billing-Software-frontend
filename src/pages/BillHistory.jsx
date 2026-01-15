import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, RotateCcw, ChevronDown, ChevronRight } from "lucide-react";

const API = "http://localhost:5000/api";

const BillHistory = () => {
    const [bills, setBills] = useState([]);
    const [billItemsMap, setBillItemsMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedBill, setExpandedBill] = useState(null);

    // 🆕 NEW STATE FOR FILTERS
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split("T")[0] // Today in YYYY-MM-DD
    );
    const [searchBillNo, setSearchBillNo] = useState("");

    const navigate = useNavigate();

    /* ---------- FETCH BILL LIST (SUMMARY ONLY) ---------- */
    useEffect(() => {
        const fetchBills = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API}/bills`);
                setBills(res.data || []);
                setError(null);
            } catch (err) {
                console.error("Failed to fetch bills:", err);
                setError("Failed to load bill history");
                setBills([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBills();
    }, []);

    /* ---------- EXPAND / LOAD ITEMS ---------- */
    const toggleBillExpand = async (billNo) => {
        if (expandedBill === billNo) {
            setExpandedBill(null);
            return;
        }

        setExpandedBill(billNo);

        // Load items only once per bill
        if (!billItemsMap[billNo]) {
            try {
                const res = await axios.get(`${API}/bills/${billNo}`);
                setBillItemsMap((prev) => ({
                    ...prev,
                    [billNo]: res.data.items || [],
                }));
            } catch (err) {
                console.error("Failed to fetch bill items:", err);
                setBillItemsMap((prev) => ({
                    ...prev,
                    [billNo]: [],
                }));
            }
        }
    };

    /* ---------- REPRINT ---------- */
    const handleReprint = async (billNo) => {
        try {
            const res = await axios.get(
                `http://localhost:5000/api/bills/${billNo}`
            );

            const apiBill = res.data;

            // 🔑 Normalize bill shape for Bill.jsx
            const normalizedBill = {
                billNo: apiBill.billNo,
                date: new Date(apiBill.date).toLocaleString(),
                total: apiBill.total,
                items: apiBill.items.map((item) => ({
                    productId: null, // not needed for reprint
                    name: item.productName, // 🔴 key fix
                    saleType: item.saleType,
                    quantity: item.quantity,
                    unit: item.unit,
                    actualPrice: item.actualPrice,
                    discountedPrice: item.discountedPrice,
                    lineTotal: item.lineTotal,
                })),
            };

            navigate("/bill", { state: { bill: normalizedBill } });
        } catch (err) {
            console.error("Failed to reprint bill:", err);
            alert("Failed to load bill for reprint");
        }
    };

    /* ---------- 🆕 FILTER HELPERS ---------- */
    const isSameDay = (billDateISO, filterDate) => {
        if (!filterDate) return true; // No filter = show all
        const billDay = new Date(billDateISO).toISOString().split("T")[0];
        return billDay === filterDate;
    };

    const getFilteredBills = () => {
        return bills.filter((bill) => {
            // Apply date filter
            const matchesDate = isSameDay(bill.billDate, selectedDate);
            // Apply search filter
            const matchesSearch = bill.billNo
                .toLowerCase()
                .includes(searchBillNo.toLowerCase());
            return matchesDate && matchesSearch;
        });
    };

    const getSummaryTotal = () => {
        return getFilteredBills().reduce(
            (sum, bill) => sum + (bill.totalAmount || 0),
            0
        );
    };

    const filteredBills = getFilteredBills();
    const summaryTotal = getSummaryTotal();

    /* ---------- 🆕 QUICK FILTER HANDLERS ---------- */
    const handleQuickFilter = (days) => {
        const date = new Date();
        date.setDate(date.getDate() - days);
        setSelectedDate(date.toISOString().split("T")[0]);
    };

    const handleShowAll = () => {
        setSelectedDate("");
        setSearchBillNo("");
    };


    /* ---------- ESC TO HOME ---------- */
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && navigate("/");
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [navigate]);

    /* ---------- UI ---------- */
    return (
        <div className="min-h-screen p-6 bg-linear-to-br from-slate-50 via-slate-50 to-emerald-50/20">
            {/* HEADER */}
            <div className="mb-6 flex items-center gap-4">
                <button
                    onClick={() => navigate("/")}
                    className="rounded-lg p-2.5 border border-emerald-300/40
                     bg-emerald-500/8 text-emerald-600 hover:bg-emerald-500/15"
                >
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-3xl font-bold text-slate-800">Bill History</h1>
            </div>

            {/* 🆕 FILTERS & SEARCH */}
            {!loading && !error && bills.length > 0 && (
                <div className="mb-6 space-y-4 bg-white rounded-2xl border border-emerald-200/40 p-4">
                    {/* DATE PICKER & QUICK FILTERS */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-semibold text-slate-600 mb-2">
                                Filter by Date
                            </label>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full px-3 py-2 border border-emerald-200/60 rounded-lg
                           focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                            />
                        </div>

                        {/* QUICK FILTER BUTTONS */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleQuickFilter(0)}
                                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${selectedDate === new Date().toISOString().split("T")[0]
                                        ? "bg-emerald-600 text-white"
                                        : "bg-emerald-100/60 text-emerald-700 hover:bg-emerald-200/60"
                                    }`}
                            >
                                Today
                            </button>
                            <button
                                onClick={() => handleQuickFilter(1)}
                                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${selectedDate === new Date(Date.now() - 86400000).toISOString().split("T")[0]
                                        ? "bg-emerald-600 text-white"
                                        : "bg-emerald-100/60 text-emerald-700 hover:bg-emerald-200/60"
                                    }`}
                            >
                                Yesterday
                            </button>
                            <button
                                onClick={handleShowAll}
                                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${!selectedDate && !searchBillNo
                                        ? "bg-emerald-600 text-white"
                                        : "bg-emerald-100/60 text-emerald-700 hover:bg-emerald-200/60"
                                    }`}
                            >
                                All
                            </button>
                        </div>
                    </div>

                    {/* BILL NUMBER SEARCH */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-2">
                            Search by Bill Number
                        </label>
                        <input
                            type="text"
                            value={searchBillNo}
                            onChange={(e) => setSearchBillNo(e.target.value)}
                            placeholder="Enter bill number..."
                            className="w-full px-3 py-2 border border-emerald-200/60 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                        />
                    </div>
                </div>
            )}

            {/* 🆕 SUMMARY BAR */}
            {!loading && !error && filteredBills.length > 0 && (
                <div className="mb-6 bg-linear-to-r from-emerald-50 to-emerald-100/40 rounded-2xl
                        border border-emerald-200/60 p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-600 uppercase tracking-wide">Total Bills</p>
                        <p className="text-2xl font-bold text-emerald-700">{filteredBills.length}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-600 uppercase tracking-wide">Total Sales</p>
                        <p className="text-2xl font-bold text-emerald-700">
                            ₹{summaryTotal.toFixed(2)}
                        </p>
                    </div>
                </div>
            )}

            {/* STATES */}
            {loading && <p className="text-center text-slate-600">Loading bill history…</p>}
            {error && <p className="text-center text-red-600">{error}</p>}
            {!loading && !error && bills.length === 0 && (
                <p className="text-center text-slate-600">No bills found</p>
            )}
            {!loading && !error && bills.length > 0 && filteredBills.length === 0 && (
                <p className="text-center text-slate-600">No bills match your filters</p>
            )}

            {/* LIST */}
            {!loading && !error && filteredBills.length > 0 && (
                <div className="space-y-3">
                    {filteredBills.map((bill) => (
                        <div
                            key={bill.billNo}
                            className="bg-white rounded-2xl border border-emerald-200/40 shadow-md overflow-hidden"
                        >
                            {/* HEADER ROW */}
                            <div
                                onClick={() => toggleBillExpand(bill.billNo)}
                                className="px-6 py-4 flex items-center justify-between
                           cursor-pointer hover:bg-emerald-50/40"
                            >
                                <div className="flex items-center gap-4 flex-1">
                                    {expandedBill === bill.billNo ? (
                                        <ChevronDown size={18} />
                                    ) : (
                                        <ChevronRight size={18} />
                                    )}

                                    <div className="grid grid-cols-3 gap-8 flex-1">
                                        <div>
                                            <p className="text-xs text-slate-500">BILL NO</p>
                                            <p className="font-mono text-sm font-semibold">
                                                {bill.billNo}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-500">DATE</p>
                                            <p className="text-sm">
                                                {bill.billDate
                                                    ? new Date(bill.billDate).toLocaleString()
                                                    : "—"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-500">TOTAL</p>
                                            <p className="font-semibold">
                                                ₹{bill.totalAmount.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleReprint(bill.billNo);
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg
                             bg-emerald-500/10 text-emerald-700
                             hover:bg-emerald-500/20 border border-emerald-300/40"
                                >
                                    <RotateCcw size={16} /> Reprint
                                </button>
                            </div>

                            {/* ITEMS */}
                            {expandedBill === bill.billNo && (
                                <div className="border-t bg-emerald-50/20 px-6 py-4">
                                    {billItemsMap[bill.billNo]?.length ? (
                                        <div className="space-y-2">
                                            <div className="grid grid-cols-[2fr_1fr_1fr_1fr]
                                      gap-4 text-xs font-bold text-slate-600 border-b pb-2">
                                                <span>ITEM</span>
                                                <span className="text-center">QTY</span>
                                                <span className="text-right">PRICE</span>
                                                <span className="text-right">AMOUNT</span>
                                            </div>

                                            {billItemsMap[bill.billNo].map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="grid grid-cols-[2fr_1fr_1fr_1fr]
                                     gap-4 text-sm py-1"
                                                >
                                                    <span className="font-medium">
                                                        {item.productName}
                                                    </span>
                                                    <span className="text-center">
                                                        {item.quantity} {item.unit}
                                                    </span>
                                                    <span className="text-right">
                                                        ₹{item.effectivePrice.toFixed(2)}
                                                    </span>
                                                    <span className="text-right font-semibold">
                                                        ₹{item.lineTotal.toFixed(2)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-sm italic text-slate-500">
                                            No items found for this bill
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BillHistory;
