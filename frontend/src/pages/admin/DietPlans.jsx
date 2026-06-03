import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Apple, Activity, Edit3, Trash2, ShieldAlert, Search, FileText, Target, UserCircle2 } from "lucide-react";

export default function AdminDietPlans() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [plans, setPlans] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [expanded, setExpanded] = useState({});

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/diet-plans/admin"); // Admin endpoint
            setPlans(data || []);
        } catch (e) {
            setErr("Failed to load global diet plans");
        } finally {
            setLoading(false);
        }
    };

    const updatePlan = async (id, p) => {
        const newTitle = prompt("Update title:", p.title);
        const newGoal = prompt("Update goal:", p.goal);
        
        if (!newTitle) return;

        try {
            await api.put(`/api/diet-plans/${id}`, {
                title: newTitle,
                goal: newGoal || p.goal,
                mealPlan: p.mealPlan,
                notes: p.notes,
                type: p.type,
            });
            fetchPlans();
        } catch {
            alert("Failed to update diet plan");
        }
    };

    const deletePlan = async (id) => {
        if (!window.confirm("WARNING: Delete this diet plan? This action is irreversible.")) return;
        try {
            await api.delete(`/api/diet-plans/${id}`);
            setPlans(plans.filter((p) => p.id !== id));
        } catch {
            alert("Failed to delete diet plan");
        }
    };

    const toggleExpand = (id) => {
        setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const filteredPlans = plans.filter(p => 
        p.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        String(p.patientId) === searchQuery ||
        String(p.id) === searchQuery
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
                            Diet Plans <Apple size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Global oversight and moderation of nutritional plans.</p>
                    </motion.header>
                    
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full md:w-auto relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Search size={18} /></div>
                        <input 
                            type="text" 
                            placeholder="Search by title or patient ID..." 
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
                ) : filteredPlans.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Apple size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Diet Plans Found</h3>
                        <p className="text-slate-500 mt-2">Try adjusting your search criteria.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-2 gap-6">
                        {filteredPlans.map((p) => (
                            <motion.div key={p.id} variants={itemVariants} className="glass-card p-6 rounded-[2rem] depth-1 relative overflow-hidden group hover:shadow-lg transition-all border border-slate-100 flex flex-col">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                                
                                <div className="flex justify-between items-start mb-4 relative z-10">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase tracking-widest">Plan #{p.id}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800 mt-1">{p.title}</h3>
                                        <div className="flex gap-2 mt-1">
                                            <span className="text-[10px] font-bold bg-brand-50 text-brand-700 px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1"><Target size={12}/> {p.goal || "Maintenance"}</span>
                                            <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md uppercase tracking-wider">{p.type || "General"}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => updatePlan(p.id, p)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Edit Properties">
                                            <Edit3 size={18} />
                                        </button>
                                        <button onClick={() => deletePlan(p.id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="flex-1 space-y-3 relative z-10">
                                    <div className="bg-blue-50/50 p-2.5 rounded-xl border border-blue-100/50 flex items-center gap-2 inline-flex mb-2">
                                        <UserCircle2 size={16} className="text-blue-500"/>
                                        <div className="flex items-center gap-1">
                                            <span className="text-[10px] font-bold text-blue-400 uppercase">Patient</span>
                                            <span className="text-sm font-bold text-blue-700">#{p.patientId}</span>
                                        </div>
                                    </div>

                                    {p.notes && (
                                        <div className="p-3 bg-amber-50/30 rounded-xl border border-amber-100/50">
                                            <div className="text-xs font-bold text-amber-600/70 uppercase tracking-wide mb-1 flex items-center gap-1"><Edit3 size={14}/> Notes</div>
                                            <div className="text-sm font-medium text-slate-600">{p.notes}</div>
                                        </div>
                                    )}

                                    <div className="border border-slate-200/60 rounded-xl overflow-hidden bg-slate-50/50 mt-auto">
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
