import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ShieldCheck, BriefcaseMedical, CheckCircle2, XCircle, Trash2, AlertCircle, Clock } from "lucide-react";

export default function AdminRegistrations() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [registrations, setRegistrations] = useState([]);

    useEffect(() => {
        fetchRegistrations();
    }, []);

    const fetchRegistrations = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/registrations"); // requires ADMIN
            setRegistrations(Array.isArray(data) ? data : []);
        } catch (e) {
            const msg = e?.response?.data ?? e?.message ?? "Failed to load registrations";
            setErr(String(msg));
        } finally {
            setLoading(false);
        }
    };

    const approve = async (id) => {
        try {
            await api.put(`/api/registrations/${id}/approve`);
            await fetchRegistrations();
        } catch (e) {
            alert(String(e?.response?.data ?? "Failed to approve"));
        }
    };

    const reject = async (id) => {
        try {
            await api.put(`/api/registrations/${id}/reject`);
            await fetchRegistrations();
        } catch (e) {
            alert(String(e?.response?.data ?? "Failed to reject"));
        }
    };

    const remove = async (id) => {
        if (!window.confirm("Are you sure you want to delete this registration request?")) return;
        try {
            await api.delete(`/api/registrations/${id}`);
            await fetchRegistrations();
        } catch (e) {
            alert(String(e?.response?.data ?? "Failed to delete"));
        }
    };

    const fmt = (d) => {
        try {
            if (!d) return "—";
            const dt = new Date(d);
            return isNaN(dt.getTime()) ? "—" : dt.toLocaleString();
        } catch {
            return "—";
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };
    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 60 } }
    };

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans pb-12">
            <BackgroundDecor />
            <Navbar />
            
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        Approval Queue <BriefcaseMedical size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Manage pending professional account registrations.</p>
                </motion.header>

                <AnimatePresence>
                    {err && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-sm font-semibold mb-6">
                            <AlertCircle size={20} /> {err}
                        </motion.div>
                    )}
                </AnimatePresence>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : registrations.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <ShieldCheck size={32} className="text-emerald-500" />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">Queue Empty</h3>
                        <p className="text-slate-500 mt-2">There are currently no pending registrations to review.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
                        {registrations.map((r) => {
                            const isPending = r.status === "PENDING";
                            const isApproved = r.status === "APPROVED";
                            
                            return (
                                <motion.div 
                                    key={r.id} variants={itemVariants} layout
                                    className={`glass-panel p-5 sm:p-6 rounded-[2rem] relative overflow-hidden group flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 ${isPending ? 'border-l-4 border-l-amber-400 shadow-md' : 'opacity-70 border-l-4 border-l-slate-300'}`}
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest flex items-center gap-1 ${isPending ? 'bg-amber-100 text-amber-700' : isApproved ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                {isPending && <Clock size={12}/>}
                                                {r.status}
                                            </span>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                                                ID: {r.id}
                                            </span>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2">
                                            <BriefcaseMedical size={20} className="text-slate-400" /> Professional #{r.professionalId}
                                        </h3>
                                        <div className="text-sm font-medium text-slate-500 bg-white/60 inline-flex px-3 py-1.5 rounded-lg border border-slate-100">
                                            Submitted: {fmt(r.createdAt)}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        {isPending && (
                                            <>
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                    onClick={() => approve(r.id)}
                                                    className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold shadow-sm transition-colors text-sm"
                                                >
                                                    <CheckCircle2 size={16} /> Approve
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                    onClick={() => reject(r.id)}
                                                    className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 px-4 py-2.5 rounded-xl font-bold transition-colors text-sm"
                                                >
                                                    <XCircle size={16} /> Reject
                                                </motion.button>
                                            </>
                                        )}
                                        <motion.button
                                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                            onClick={() => remove(r.id)}
                                            className="p-2.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                                            title="Delete Request"
                                        >
                                            <Trash2 size={20} />
                                        </motion.button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </main>
        </div>
    );
}
