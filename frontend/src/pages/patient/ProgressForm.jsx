import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Scale, HeartPulse, Droplet, ChevronLeft, CheckCircle2, AlertCircle } from "lucide-react";

export default function ProgressForm() {
    const nav = useNavigate();
    const [form, setForm] = useState({ weight: "", bloodPressure: "", bloodSugar: "" });
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(null);

    const submit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setErr(null);
            await api.post("/api/progress", form);
            nav("/patient/progress", { replace: true });
        } catch (e) {
            setErr(e?.response?.data || "Failed to save");
            setLoading(false);
        } 
    };

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans">
            <BackgroundDecor />
            <Navbar />
            
            <main className="max-w-xl mx-auto px-4 py-28 relative z-10">
                <motion.div 
                    initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, type: "spring", stiffness: 60 }}
                    className="glass-panel rounded-[2.5rem] p-8 sm:p-12 depth-3 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-40 h-40 bg-brand-400/20 rounded-full blur-2xl pointer-events-none" />
                    
                    <div className="mb-8 text-center relative z-10">
                        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }} className="inline-block mb-3 p-3 bg-brand-100 rounded-2xl text-brand-600 shadow-sm border border-brand-200">
                            <Activity size={32} />
                        </motion.div>
                        <h2 className="text-3xl font-black text-slate-800 text-3d tracking-tight">Log Vitals</h2>
                        <p className="text-slate-500 font-medium mt-1">Keep your health data up to date.</p>
                    </div>

                    <AnimatePresence>
                        {err && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-xl text-sm font-semibold mb-6">
                                <AlertCircle size={18} /> {String(err)}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={submit} className="space-y-5 relative z-10">
                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Body Weight</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <Scale size={20} />
                                </div>
                                <input
                                    type="number" step="0.1"
                                    className="w-full glass-input pl-11 pr-12 py-3.5 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 font-medium"
                                    placeholder="0.0"
                                    value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })}
                                />
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 font-bold text-sm">kg</div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Blood Pressure</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <HeartPulse size={20} />
                                </div>
                                <input
                                    type="text"
                                    className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 font-medium"
                                    placeholder="e.g. 120/80"
                                    value={form.bloodPressure} onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Blood Sugar</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <Droplet size={20} />
                                </div>
                                <input
                                    type="number" step="0.1"
                                    className="w-full glass-input pl-11 pr-14 py-3.5 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 font-medium"
                                    placeholder="0.0"
                                    value={form.bloodSugar} onChange={(e) => setForm({ ...form, bloodSugar: e.target.value })}
                                />
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 font-bold text-sm">mg/dL</div>
                            </div>
                        </div>

                        <div className="pt-4 flex items-center gap-3">
                            <Link to="/patient/progress" className="flex-1 text-center bg-slate-200/50 hover:bg-slate-200 text-slate-700 py-3.5 rounded-2xl font-bold transition-colors">
                                Cancel
                            </Link>
                            <motion.button
                                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                type="submit" disabled={loading}
                                className="flex-[2] flex items-center justify-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white py-3.5 rounded-2xl font-bold shadow-[0_8px_20px_rgba(34,197,94,0.3)] disabled:opacity-70 transition-all"
                            >
                                {loading ? (
                                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                                        <Activity size={20} />
                                    </motion.div>
                                ) : (
                                    <><CheckCircle2 size={20} /> Save Progress</>
                                )}
                            </motion.button>
                        </div>
                    </form>
                </motion.div>
            </main>
        </div>
    );
}
