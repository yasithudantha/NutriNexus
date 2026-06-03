import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardList, Activity, Edit3, Trash2, ShieldAlert, UserCircle2, Stethoscope, Search, FileText } from "lucide-react";

export default function AdminMedicalRecords() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [records, setRecords] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchRecords = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/medical-records/all");
            setRecords(data || []);
        } catch {
            setErr("Failed to load global medical records");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const updateRecord = async (r) => {
        const diagnosis = prompt("Edit diagnosis:", r.diagnosis);
        const prescription = prompt("Edit prescription:", r.prescription);
        const notes = prompt("Edit notes:", r.notes || "");

        if (!diagnosis || !prescription) return;

        try {
            const { data } = await api.put(`/api/medical-records/${r.id}`, {
                diagnosis,
                prescription,
                notes,
            });
            setRecords(records.map((x) => (x.id === r.id ? data : x)));
        } catch {
            alert("Failed to update record");
        }
    };

    const deleteRecord = async (id) => {
        if (!window.confirm("WARNING: Delete this record? Linked diet plans will be detached. This action is irreversible.")) return;
        try {
            await api.delete(`/api/medical-records/${id}`);
            setRecords(records.filter((r) => r.id !== id));
        } catch {
            alert("Failed to delete record");
        }
    };

    const filteredRecords = records.filter(r => 
        r.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        String(r.patientId) === searchQuery ||
        String(r.doctorId) === searchQuery ||
        String(r.id) === searchQuery
    );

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
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                    <motion.header initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                            Medical Records <ClipboardList size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Global oversight and moderation of health data.</p>
                    </motion.header>
                    
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full md:w-auto relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Search size={18} /></div>
                        <input 
                            type="text" 
                            placeholder="Search by diagnosis or ID..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full md:w-80 glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400 shadow-sm"
                        />
                    </motion.div>
                </div>

                <AnimatePresence>
                    {err && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-sm font-semibold mb-6">
                            <ShieldAlert size={20} /> {err}
                        </motion.div>
                    )}
                </AnimatePresence>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : filteredRecords.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <ClipboardList size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Records Found</h3>
                        <p className="text-slate-500 mt-2">Try adjusting your search criteria.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-2 gap-6">
                        {filteredRecords.map((r) => (
                            <motion.div key={r.id} variants={itemVariants} className="glass-card p-6 rounded-[2rem] depth-1 relative overflow-hidden group hover:shadow-lg transition-all border border-slate-100">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                                
                                <div className="flex justify-between items-start mb-4 relative z-10">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase tracking-widest">Rec #{r.id}</span>
                                            <span className="text-xs font-bold text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800 mt-1">{r.diagnosis}</h3>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => updateRecord(r)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Edit Properties">
                                            <Edit3 size={18} />
                                        </button>
                                        <button onClick={() => deleteRecord(r.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="space-y-3 relative z-10">
                                    <div className="flex gap-2 mb-4">
                                        <div className="flex-1 bg-blue-50/50 p-2 rounded-xl border border-blue-100/50 flex items-center gap-2">
                                            <UserCircle2 size={16} className="text-blue-500"/>
                                            <div>
                                                <div className="text-[9px] font-bold text-blue-400 uppercase">Patient</div>
                                                <div className="text-sm font-bold text-blue-700">#{r.patientId}</div>
                                            </div>
                                        </div>
                                        <div className="flex-1 bg-emerald-50/50 p-2 rounded-xl border border-emerald-100/50 flex items-center gap-2">
                                            <Stethoscope size={16} className="text-emerald-500"/>
                                            <div>
                                                <div className="text-[9px] font-bold text-emerald-400 uppercase">Doctor</div>
                                                <div className="text-sm font-bold text-emerald-700">#{r.doctorId}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-3 bg-white/80 rounded-xl border border-slate-100 shadow-sm">
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1"><FileText size={14}/> Prescription</div>
                                        <div className="text-sm font-medium text-slate-700">{r.prescription}</div>
                                    </div>
                                    
                                    {r.notes && (
                                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 flex items-center gap-1"><Edit3 size={14}/> Notes</div>
                                            <div className="text-sm font-medium text-slate-600">{r.notes}</div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </main>
        </div>
    );
}
