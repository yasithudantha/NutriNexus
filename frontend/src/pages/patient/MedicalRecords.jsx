import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion } from "framer-motion";
import { ClipboardList, Activity, Stethoscope, Apple, AlertCircle, Calendar, FileText } from "lucide-react";

export default function PatientMedicalRecords() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [records, setRecords] = useState([]);

    const [doctorMap, setDoctorMap] = useState({});
    const [nutritionistMap, setNutritionistMap] = useState({});

    useEffect(() => {
        fetchRecords();
        fetchDoctors();
        fetchNutritionists();
    }, []);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/medical-records");
            setRecords(data || []);
        } catch (e) {
            setErr(e?.response?.data || "Failed to load medical records");
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            const { data } = await api.get("/api/users/doctors");
            const map = {};
            (data || []).forEach((d) => {
                map[d.id] = d.fullName || d.email;
            });
            setDoctorMap(map);
        } catch {
            console.warn("⚠️ Failed to fetch doctors");
        }
    };

    const fetchNutritionists = async () => {
        try {
            const { data } = await api.get("/api/users/nutritionists");
            const map = {};
            (data || []).forEach((n) => {
                map[n.id] = n.fullName || n.email;
            });
            setNutritionistMap(map);
        } catch {
            console.warn("⚠️ Failed to fetch nutritionists");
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
                        Medical Vault <ClipboardList size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Secure, 3D encrypted health history and diagnoses.</p>
                </motion.header>

                {err && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-rose-50 text-rose-700 p-4 rounded-2xl mb-6 font-semibold border border-rose-200">
                        {err}
                    </motion.div>
                )}

                {loading ? (
                    <div className="flex justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : records.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <ClipboardList size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Records Found</h3>
                        <p className="text-slate-500 mt-2">Your medical history will appear here once updated by your doctor.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                        {records.map((r) => (
                            <motion.div key={r.id} variants={itemVariants} className="glass-panel p-6 sm:p-8 rounded-[2rem] depth-2 relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-500" />
                                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-300/10 rounded-full blur-2xl group-hover:bg-brand-400/20 transition-colors duration-700" />
                                
                                <div className="flex justify-between items-start mb-4 relative z-10">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-brand-100 text-brand-600 rounded-xl shadow-sm"><AlertCircle size={20} /></div>
                                        <h3 className="text-xl font-bold text-slate-800">{r.diagnosis}</h3>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide bg-slate-100 px-2 py-1 rounded-md">ID: {r.id}</span>
                                        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1"><Calendar size={12}/> {new Date(r.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                
                                <div className="space-y-4 relative z-10">
                                    <div className="p-4 bg-white/60 rounded-xl border border-slate-100 shadow-sm">
                                        <div className="text-xs font-bold text-brand-600 uppercase tracking-wide mb-1 flex items-center gap-1"><FileText size={14}/> Prescription</div>
                                        <div className="font-medium text-slate-700">{r.prescription}</div>
                                    </div>

                                    {r.notes && (
                                        <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100/50">
                                            <div className="text-xs font-bold text-amber-600 uppercase tracking-wide mb-1">Notes</div>
                                            <div className="font-medium text-slate-700">{r.notes}</div>
                                        </div>
                                    )}

                                    <div className="flex flex-wrap gap-3 pt-2">
                                        {r.doctorId && (
                                            <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl">
                                                <Stethoscope size={16} className="text-blue-500" />
                                                <div className="text-sm font-semibold text-blue-700">Dr. {doctorMap[r.doctorId] || r.doctorId}</div>
                                            </div>
                                        )}
                                        {r.nutritionistId && (
                                            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-xl">
                                                <Apple size={16} className="text-emerald-500" />
                                                <div className="text-sm font-semibold text-emerald-700">{nutritionistMap[r.nutritionistId] || r.nutritionistId}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </main>
        </div>
    );
}
