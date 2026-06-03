import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Apple, Plus, FileText, Target, Activity, Edit3, Trash2, Save, X, AlertCircle, Search } from "lucide-react";

export default function NutritionistDietPlans() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [plans, setPlans] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    const [creatingPlan, setCreatingPlan] = useState(false);
    const [expanded, setExpanded] = useState({});

    const [form, setForm] = useState({
        patientId: "",
        title: "",
        mealPlan: "",
        goal: "",
        type: "",
        notes: "",
    });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/diet-plans/my");
            setPlans(data || []);
        } catch {
            setErr("Failed to load diet plans");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const createPlan = async (e) => {
        e.preventDefault();
        setCreatingPlan(true);
        try {
            await api.post("/api/diet-plans", form);
            setForm({
                patientId: "",
                title: "",
                mealPlan: "",
                goal: "",
                type: "",
                notes: "",
            });
            setIsCreating(false);
            fetchPlans();
        } catch (e) {
            alert(e?.response?.data || "Failed to create plan");
        } finally {
            setCreatingPlan(false);
        }
    };

    const updatePlan = async (id, p) => {
        const newTitle = prompt("Update title:", p.title);
        const newGoal = prompt("Update goal:", p.goal);
        const newType = prompt("Update type (e.g. Keto, Vegan):", p.type || "");
        const newNotes = prompt("Update notes:", p.notes || "");

        if (!newTitle) return;

        try {
            await api.put(`/api/diet-plans/${id}`, {
                title: newTitle,
                mealPlan: p.mealPlan,
                goal: newGoal,
                type: newType,
                notes: newNotes,
            });
            fetchPlans();
        } catch {
            alert("Failed to update plan");
        }
    };

    const deletePlan = async (id) => {
        if (!window.confirm("Are you sure you want to delete this diet plan?")) return;
        try {
            await api.delete(`/api/diet-plans/${id}`);
            fetchPlans();
        } catch {
            alert("Failed to delete plan");
        }
    };

    const toggleExpand = (id) => {
        setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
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
                            Diet Plans <Apple size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Create and manage meal plans for your patients.</p>
                    </motion.div>
                    
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <button 
                            onClick={() => setIsCreating(!isCreating)}
                            className="glass-button bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-brand-500/30 flex items-center gap-2"
                        >
                            {isCreating ? <><X size={20} /> Cancel</> : <><Plus size={20} /> Create Plan</>}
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
                            <form onSubmit={createPlan} className="glass-panel p-6 sm:p-8 rounded-[2rem] depth-3 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-400/20 rounded-full blur-2xl" />
                                <h3 className="font-bold text-slate-800 text-xl tracking-tight mb-6 flex items-center gap-2">
                                    <span className="p-2 bg-brand-100 text-brand-600 rounded-xl"><Plus size={18}/></span> Draft New Plan
                                </h3>
                                
                                <div className="grid md:grid-cols-2 gap-5 relative z-10">
                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Patient ID</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Search size={18} /></div>
                                            <input type="number" name="patientId" placeholder="e.g. 101" value={form.patientId} onChange={handleChange} required className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Plan Title</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><FileText size={18} /></div>
                                            <input type="text" name="title" placeholder="e.g. 7-Day Keto Cut" value={form.title} onChange={handleChange} required className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Primary Goal</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Target size={18} /></div>
                                            <input type="text" name="goal" placeholder="e.g. Fat Loss" value={form.goal} onChange={handleChange} className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Diet Type</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Apple size={18} /></div>
                                            <input type="text" name="type" placeholder="e.g. Ketogenic" value={form.type} onChange={handleChange} className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Full Meal Plan</label>
                                        <div className="relative group">
                                            <div className="absolute top-3 left-0 pl-4 pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><FileText size={18} /></div>
                                            <textarea name="mealPlan" placeholder="Monday: Breakfast...&#10;Tuesday: Breakfast..." value={form.mealPlan} onChange={handleChange} required rows="5" className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium resize-none focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Additional Notes</label>
                                        <div className="relative group">
                                            <div className="absolute top-3 left-0 pl-4 pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Edit3 size={18} /></div>
                                            <textarea name="notes" placeholder="Hydration requirements, allergies..." value={form.notes} onChange={handleChange} rows="2" className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium resize-none focus:ring-2 focus:ring-brand-400" />
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-6 flex justify-end">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={creatingPlan} className="flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-brand-500/30 disabled:opacity-70">
                                        {creatingPlan ? <><Activity size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> Save Plan</>}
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
                ) : plans.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Apple size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Diet Plans Yet</h3>
                        <p className="text-slate-500 mt-2">You haven't created any meal plans. Click "Create Plan" to begin.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-2 gap-6">
                        {plans.map((p) => (
                            <motion.div key={p.id} variants={itemVariants} className="glass-card p-6 sm:p-8 rounded-[2rem] border-l-4 border-l-emerald-500 relative overflow-hidden group hover:shadow-lg transition-all flex flex-col h-full">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-100/30 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700" />
                                
                                <div className="flex justify-between items-start mb-6 relative z-10">
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{p.title}</h3>
                                        <div className="flex gap-2 mt-2">
                                            <span className="text-[10px] font-bold bg-brand-50 text-brand-700 px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1"><Target size={12}/> {p.goal || "Maintenance"}</span>
                                            <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md uppercase tracking-wider">{p.type || "General"}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 bg-white/60 p-1.5 rounded-xl border border-slate-100">
                                        <button onClick={() => updatePlan(p.id, p)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Edit Properties">
                                            <Edit3 size={18} />
                                        </button>
                                        <button onClick={() => deletePlan(p.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="flex-1 space-y-4 relative z-10 mb-4">
                                    {p.notes && (
                                        <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100/50">
                                            <div className="text-xs font-bold text-amber-600/70 uppercase tracking-wide mb-1">Dietitian Notes</div>
                                            <div className="text-sm font-medium text-slate-700">{p.notes}</div>
                                        </div>
                                    )}

                                    <div className="border border-slate-200/60 rounded-xl overflow-hidden bg-slate-50/50">
                                        <button 
                                            onClick={() => toggleExpand(p.id)}
                                            className="w-full flex items-center justify-between p-3 bg-white hover:bg-slate-50 transition-colors font-bold text-sm text-slate-700"
                                        >
                                            <span className="flex items-center gap-2"><FileText size={16} className="text-brand-500" /> View Meal Plan</span>
                                            <motion.div animate={{ rotate: expanded[p.id] ? 180 : 0 }}><Activity size={16} className="text-slate-400" /></motion.div>
                                        </button>
                                        
                                        <AnimatePresence>
                                            {expanded[p.id] && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                                                    <div className="p-4 border-t border-slate-200/60 bg-white/40">
                                                        <pre className="whitespace-pre-wrap font-sans text-sm text-slate-600 leading-relaxed font-medium">
                                                            {p.mealPlan}
                                                        </pre>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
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
