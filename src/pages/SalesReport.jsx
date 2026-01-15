import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

const API = "http://localhost:5000/api";

const SalesReport = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    /* ---------- FETCH BILLS ---------- */
    useEffect(() => {
        const fetchBills = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API}/bills`);
                setBills(res.data || []);
                setError(null);
            } catch (err) {
                console.error("Failed to fetch bills:", err);
                setError("Failed to load sales data");
                setBills([]);
            } finally {
                setLoading(false);
            }
        };

        fetchBills();
    }, []);

    /* ---------- HELPER: GET CURRENT WEEK & MONTH ---------- */
    const getCurrentWeekRange = () => {
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday
        const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust to Monday
        const monday = new Date(today.setDate(diff));
        const sunday = new Date(monday);
        sunday.setDate(sunday.getDate() + 6);
        return { monday, sunday };
    };

    const getCurrentMonth = () => {
        const today = new Date();
        return { year: today.getFullYear(), month: today.getMonth() };
    };

    /* ---------- AGGREGATE WEEKLY DATA ---------- */
    const getWeeklyData = () => {
        const { monday } = getCurrentWeekRange();
        const weekData = {
            Mon: 0,
            Tue: 0,
            Wed: 0,
            Thu: 0,
            Fri: 0,
            Sat: 0,
            Sun: 0,
        };
        const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

        bills.forEach((bill) => {
            const billDate = new Date(bill.billDate);
            const billYear = billDate.getFullYear();
            const billMonth = billDate.getMonth();
            const mondayYear = monday.getFullYear();
            const mondayMonth = monday.getMonth();

            // Only count bills from current week
            if (billYear === mondayYear && billMonth === mondayMonth) {
                const dayDiff = billDate.getDate() - monday.getDate();
                if (dayDiff >= 0 && dayDiff <= 6) {
                    const dayName = dayNames[(billDate.getDay() + 6) % 7]; // Adjust for Monday start
                    weekData[dayName] = (weekData[dayName] || 0) + (bill.totalAmount || 0);
                }
            }
        });

        return weekData;
    };

    /* ---------- AGGREGATE MONTHLY DATA ---------- */
    const getMonthlyData = () => {
        const { year, month } = getCurrentMonth();
        const monthlyData = {
            "Week 1": 0,
            "Week 2": 0,
            "Week 3": 0,
            "Week 4": 0,
        };

        bills.forEach((bill) => {
            const billDate = new Date(bill.billDate);
            if (billDate.getFullYear() === year && billDate.getMonth() === month) {
                const day = billDate.getDate();
                let week;
                if (day <= 7) week = "Week 1";
                else if (day <= 14) week = "Week 2";
                else if (day <= 21) week = "Week 3";
                else week = "Week 4";

                monthlyData[week] = (monthlyData[week] || 0) + (bill.totalAmount || 0);
            }
        });

        return monthlyData;
    };

    /* ---------- CALCULATE SUMMARY ---------- */
    const getTotalSales = () => {
        return bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);
    };

    const getWeeklyTotal = () => {
        const weekData = getWeeklyData();
        return Object.values(weekData).reduce((sum, val) => sum + val, 0);
    };

    /* ---------- CHART COMPONENT ---------- */
    const ChartComponent = ({ data, title }) => {
        return (
            <div className="bg-white/80 backdrop-blur-md rounded-lg border border-emerald-200/40 
             p-6 transition-all duration-300 ease-out hover:bg-white hover:border-emerald-300/60 
             hover:shadow-lg hover:shadow-emerald-500/10">
                <h3 className="text-lg font-semibold text-slate-800 mb-4 transition-colors 
                 duration-200">
                    {title}
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                            dataKey="name"
                            stroke="#64748b"
                            style={{ fontSize: "12px" }}
                        />
                        <YAxis
                            stroke="#64748b"
                            style={{ fontSize: "12px" }}
                            label={{ value: "₹", angle: -90, position: "insideLeft" }}
                        />
                        <Tooltip
                            formatter={(value) => `₹${value.toFixed(2)}`}
                            contentStyle={{
                                backgroundColor: "#f8fafc",
                                border: "1px solid #e2e8f0",
                                borderRadius: "8px",
                            }}
                        />
                        <Legend />
                        <Bar dataKey="sales" fill="#10b981" name="Sales" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        );
    };

    /* ---------- GET DATA ---------- */
    const weeklyData = getWeeklyData();
    const monthlyData = getMonthlyData();

    // Transform data for recharts format
    const weeklyChartData = Object.entries(weeklyData).map(([day, sales]) => ({
        name: day,
        sales: parseFloat(sales.toFixed(2)),
    }));

    const monthlyChartData = Object.entries(monthlyData).map(([week, sales]) => ({
        name: week,
        sales: parseFloat(sales.toFixed(2)),
    }));

    const totalSales = getTotalSales();
    const weeklyTotal = getWeeklyTotal();
    const { monday, sunday } = getCurrentWeekRange();
    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ];
    const currentMonth = monthNames[getCurrentMonth().month];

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
                    className="rounded-lg p-2.5 border border-emerald-300/40 bg-emerald-500/8 
                     text-emerald-600 backdrop-blur-sm transition-all duration-300 ease-out
                     hover:bg-emerald-500/15 hover:border-emerald-400/60 hover:shadow-lg 
                     hover:shadow-emerald-500/10 hover:scale-105 hover:-translate-y-0.5
                     active:scale-95 active:translate-y-0 focus:outline-none focus:ring-2 
                     focus:ring-emerald-400/40"
                >
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-3xl font-bold text-slate-800">Sales Report</h1>
            </div>

            {/* LOADING & ERROR */}
            {loading && (
                <p className="text-center text-slate-600">Loading sales data…</p>
            )}
            {error && <p className="text-center text-red-600">{error}</p>}

            {!loading && !error && bills.length === 0 && (
                <p className="text-center text-slate-600">No bills found</p>
            )}

            {!loading && !error && bills.length > 0 && (
                <>
                    {/* SUMMARY BAR */}
                    <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-200/40 
                         p-4 transition-all duration-300 ease-out hover:bg-white hover:border-emerald-300/60 
                         hover:shadow-lg hover:shadow-emerald-500/10 hover:scale-102 group">
                            <p className="text-xs text-slate-600 uppercase tracking-wide mb-1 
                             transition-colors duration-200 group-hover:text-emerald-600">
                                Total Bills
                            </p>
                            <p className="text-3xl font-bold text-emerald-700 transition-transform 
                             duration-300 group-hover:translate-y-px">
                                {bills.length}
                            </p>
                        </div>
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-200/40 
                         p-4 transition-all duration-300 ease-out hover:bg-white hover:border-emerald-300/60 
                         hover:shadow-lg hover:shadow-emerald-500/10 hover:scale-102 group">
                            <p className="text-xs text-slate-600 uppercase tracking-wide mb-1 
                             transition-colors duration-200 group-hover:text-emerald-600">
                                Total Sales
                            </p>
                            <p className="text-3xl font-bold text-emerald-700 transition-transform 
                             duration-300 group-hover:translate-y-px">
                                ₹{totalSales.toFixed(2)}
                            </p>
                        </div>
                        <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-200/40 
                         p-4 transition-all duration-300 ease-out hover:bg-white hover:border-emerald-300/60 
                         hover:shadow-lg hover:shadow-emerald-500/10 hover:scale-102 group">
                            <p className="text-xs text-slate-600 uppercase tracking-wide mb-1 
                             transition-colors duration-200 group-hover:text-emerald-600">
                                This Week
                            </p>
                            <p className="text-3xl font-bold text-emerald-700 transition-transform 
                             duration-300 group-hover:translate-y-px">
                                ₹{weeklyTotal.toFixed(2)}
                            </p>
                        </div>
                    </div>

                    {/* DATE INDICATORS */}
                    <div className="mb-6 text-sm text-slate-600">
                        <p>
                            Week:{" "}
                            <span className="font-semibold text-slate-800">
                                {monday.toLocaleDateString()} – {sunday.toLocaleDateString()}
                            </span>
                        </p>
                        <p>
                            Month:{" "}
                            <span className="font-semibold text-slate-800">{currentMonth}</span>
                        </p>
                    </div>

                    {/* CHARTS */}
                    <div className="space-y-8">
                        <ChartComponent
                            data={weeklyChartData}
                            title="Weekly Sales (Current Week)"
                        />
                        <ChartComponent
                            data={monthlyChartData}
                            title="Monthly Sales (Current Month)"
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default SalesReport;
