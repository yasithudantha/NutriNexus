import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardList, Plus, FileText, UserCircle, Activity, Edit3, Trash2, Save, X, Stethoscope, AlertCircle, Users } from "lucide-react";

export default function DoctorRecords() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [records, setRecords] = useState([]);
    const [nutritionists, setNutritionists] = useState([]);
    const [nutritionistMap, setNutritionistMap] = useState({});
    const [isCreating, setIsCreating] = useState(false);
    const [creatingRecord, setCreatingRecord] = useState(false);

    const [form, setForm] = useState({
        patientId: "",
        diagnosis: "",
        prescription: "",
        notes: "",
        nutritionistId: "",
    });

    useEffect(() => {
        fetchRecords();
        fetchNutritionists();
    }, []);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/medical-records/my-patients");
            setRecords(data || []);
        } catch (e) {
            setErr(e?.response?.data || "Failed to load records");
        } finally {
            setLoading(false);
        }
    };

    const fetchNutritionists = async () => {
        try {
            const { data } = await api.get("/api/users/nutritionists");
            setNutritionists(data || []);
            const map = {};
            (data || []).forEach((n) => {
                map[n.id] = n;
            });
            setNutritionistMap(map);
        } catch {
            console.warn("⚠️ Failed to fetch nutritionists");
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const createRecord = async (e) => {
        e.preventDefault();
        setCreatingRecord(true);
        try {
            await api.post("/api/medical-records", form);
            setForm({
                patientId: "",
                diagnosis: "",
                prescription: "",
                notes: "",
                nutritionistId: "",
            });
            setIsCreating(false);
            fetchRecords();
        } catch (e) {
            alert(e?.response?.data || "Failed to create record");
        } finally {
            setCreatingRecord(false);
        }
    };

    const updateRecord = async (id, r) => {
        const newDiagnosis = prompt("Update diagnosis:", r.diagnosis);
        const newPrescription = prompt("Update prescription:", r.prescription);
        const newNotes = prompt("Update notes:", r.notes || "");
        const newNutritionist = prompt(
            "Update nutritionist ID (leave blank to keep current):",
            r.nutritionistId || ""
        );

        if (!newDiagnosis || !newPrescription) return;

        try {
            await api.put(`/api/medical-records/${id}`, {
                diagnosis: newDiagnosis,
                prescription: newPrescription,
                notes: newNotes,
                nutritionistId: newNutritionist || null,
            });
            fetchRecords();
        } catch (e) {
            alert(e?.response?.data || "Failed to update record");
        }
    };

    const deleteRecord = async (id) => {
        if (!window.confirm("Are you sure you want to delete this record?")) return;
        try {
            await api.delete(`/api/medical-records/${id}`);
            fetchRecords();
        } catch (e) {
            alert(e?.response?.data || "Failed to delete record");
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                            Patient Records <ClipboardList size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Manage diagnoses and assign nutritionists.</p>
                    </motion.div>
                    
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <button 
                            onClick={() => setIsCreating(!isCreating)}
                            className="glass-button bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-brand-500/30 flex items-center gap-2"
                        >
                            {isCreating ? <><X size={20} /> Cancel</> : <><Plus size={20} /> Create Record</>}
                        </button>
                    </motion.div>
                </div>

                <AnimatePresence>
                    {err && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-sm font-semibold mb-6">
                            <AlertCircle size={20} /> {err}
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence mode="wait">
                    {isCreating && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0, y: -20, height: 0 }}
                            className="mb-8"
                        >
                            <form onSubmit={createRecord} className="glass-panel p-6 sm:p-8 rounded-[2rem] depth-3 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-400/20 rounded-full blur-2xl" />
                                <h3 className="font-bold text-slate-800 text-xl tracking-tight mb-6 flex items-center gap-2">
                                    <span className="p-2 bg-brand-100 text-brand-600 rounded-xl"><Plus size={18}/></span> Add New Medical Record
                                </h3>
                                
                                <div className="grid md:grid-cols-2 gap-5 relative z-10">
                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Patient ID</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><UserCircle size={18} /></div>
                                            <input type="number" name="patientId" placeholder="e.g. 101" value={form.patientId} onChange={handleChange} required className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Assign Nutritionist (Optional)</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Users size={18} /></div>
                                            <select name="nutritionistId" value={form.nutritionistId} onChange={handleChange} className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium appearance-none focus:ring-2 focus:ring-brand-400">
                                                <option value="">Leave unassigned</option>
                                                {nutritionists.map((n) => (
                                                    <option key={n.id} value={n.id}>{n.fullName} ({n.email})</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Diagnosis</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Stethoscope size={18} /></div>
                                            <input type="text" name="diagnosis" placeholder="Primary diagnosis" value={form.diagnosis} onChange={handleChange} required className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Prescription / Treatment</label>
                                        <div className="relative group">
                                            <div className="absolute top-3 left-0 pl-4 pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><FileText size={18} /></div>
                                            <textarea name="prescription" placeholder="Medication and dosage" value={form.prescription} onChange={handleChange} required rows="3" className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium resize-none focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Additional Notes</label>
                                        <div className="relative group">
                                            <div className="absolute top-3 left-0 pl-4 pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Edit3 size={18} /></div>
                                            <textarea name="notes" placeholder="Observation notes..." value={form.notes} onChange={handleChange} rows="3" className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium resize-none focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-6 flex justify-end">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={creatingRecord} className="flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-brand-500/30 disabled:opacity-70">
                                        {creatingRecord ? <><Activity size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> Save Record</>}
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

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
                        <p className="text-slate-500 mt-2">You haven't created any medical records yet.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-2 gap-6">
                        {records.map((r) => (
                            <motion.div key={r.id} variants={itemVariants} className="glass-card p-6 rounded-[2rem] border-l-4 border-l-blue-500 relative overflow-hidden group hover:shadow-lg transition-all">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/30 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                                
                                <div className="flex justify-between items-start mb-4 relative z-10">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><UserCircle size={20} /></div>
                                        <h3 className="text-xl font-bold text-slate-800">Patient #{r.patientId}</h3>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => updateRecord(r.id, r)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Edit">
                                            <Edit3 size={18} />
                                        </button>
                                        <button onClick={() => deleteRecord(r.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="space-y-3 relative z-10">
                                    <div>
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Diagnosis</div>
                                        <div className="font-semibold text-slate-800">{r.diagnosis}</div>
                                    </div>
                                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Prescription</div>
                                        <div className="text-sm font-medium text-slate-700">{r.prescription}</div>
                                    </div>
                                    {r.notes && (
                                        <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100/50">
                                            <div className="text-xs font-bold text-amber-600/70 uppercase tracking-wide mb-1">Notes</div>
                                            <div className="text-sm font-medium text-slate-700">{r.notes}</div>
                                        </div>
                                    )}
                                    {r.nutritionistId && (
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 mt-2">
                                            <Users size={14} />
                                            <span className="text-xs font-bold">Assigned to: {nutritionistMap[r.nutritionistId] ? nutritionistMap[r.nutritionistId].fullName : `ID: ${r.nutritionistId}`}</span>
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
