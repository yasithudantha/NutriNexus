import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion } from "framer-motion";
import { Users, Activity, Target, Apple, Ruler, Weight, UserCircle2, ClipboardList, AlertCircle } from "lucide-react";

export default function NutritionistPatients() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [patients, setPatients] = useState({});

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/medical-records/nutritionist/my");
            setPatients(data || {});
        } catch {
            setErr("Failed to load patients");
        } finally {
            setLoading(false);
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
            
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        My Clients <Users size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Review profiles, goals, and medical history.</p>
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
                ) : Object.keys(patients).length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Users size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Clients Assigned</h3>
                        <p className="text-slate-500 mt-2">You currently have no patients in your roster.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-2 gap-6">
                        {Object.entries(patients).map(([patientId, data]) => (
                            <motion.div key={patientId} variants={itemVariants} className="glass-card p-6 sm:p-8 rounded-[2rem] depth-2 relative overflow-hidden group hover:shadow-lg transition-all flex flex-col h-full">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-200/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                                
                                <div className="flex items-center gap-4 mb-6 relative z-10 border-b border-slate-100 pb-4">
                                    <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl shadow-sm border border-brand-100">
                                        <UserCircle2 size={32} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-800">
                                            {data.questionnaire?.name || `Patient #${patientId}`}
                                        </h3>
                                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wide mt-1">ID: {patientId}</div>
                                    </div>
                                </div>

                                <div className="flex-1 space-y-6 relative z-10">
                                    {/* Profile Snapshot */}
                                    <div className="bg-white/60 p-4 rounded-2xl border border-slate-100">
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><Target size={14} className="text-brand-500" /> Profile Snapshot</h4>
                                        {data.questionnaire ? (
                                            <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-slate-100 rounded-md text-slate-500"><UserCircle2 size={14} /></div>
                                                    <div>
                                                        <div className="text-[10px] font-bold text-slate-400 uppercase">Age/Gender</div>
                                                        <div className="text-sm font-bold text-slate-700">{data.questionnaire.age} / {data.questionnaire.gender}</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-slate-100 rounded-md text-slate-500"><Ruler size={14} /></div>
                                                    <div>
                                                        <div className="text-[10px] font-bold text-slate-400 uppercase">Height</div>
                                                        <div className="text-sm font-bold text-slate-700">{data.questionnaire.heightCm} cm</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="p-1.5 bg-slate-100 rounded-md text-slate-500"><Weight size={14} /></div>
                                                    <div>
                                                        <div className="text-[10px] font-bold text-slate-400 uppercase">Weight</div>
                                                        <div className="text-sm font-bold text-slate-700">{data.questionnaire.weightKg} kg</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 col-span-2 mt-2 pt-2 border-t border-slate-100/50">
                                                    <div className="p-1.5 bg-brand-100 rounded-md text-brand-600"><Target size={14} /></div>
                                                    <div>
                                                        <div className="text-[10px] font-bold text-brand-500/70 uppercase">Primary Goal</div>
                                                        <div className="text-sm font-bold text-slate-800">{data.questionnaire.goal}</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 col-span-2">
                                                    <div className="p-1.5 bg-emerald-100 rounded-md text-emerald-600"><Apple size={14} /></div>
                                                    <div>
                                                        <div className="text-[10px] font-bold text-emerald-600/70 uppercase">Diet Preference</div>
                                                        <div className="text-sm font-bold text-slate-800">{data.questionnaire.dietType}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-3 rounded-xl border border-amber-100">
                                                <AlertCircle size={16} /> Profile questionnaire pending
                                            </div>
                                        )}
                                    </div>

                                    {/* Medical Records */}
                                    <div>
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2"><ClipboardList size={14} className="text-blue-500" /> Medical Context</h4>
                                        {data.records && data.records.length > 0 ? (
                                            <div className="space-y-3">
                                                {data.records.map((r) => (
                                                    <div key={r.id} className="bg-blue-50/50 p-3.5 rounded-xl border border-blue-100/50">
                                                        <div className="font-bold text-slate-800 mb-1">{r.diagnosis}</div>
                                                        <div className="text-sm text-slate-600"><span className="font-semibold">Rx:</span> {r.prescription}</div>
                                                        {r.notes && <div className="text-xs text-slate-500 mt-1.5 bg-white/60 p-2 rounded-lg border border-slate-100/50 italic">{r.notes}</div>}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-slate-500 italic px-2">No medical records linked.</div>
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
