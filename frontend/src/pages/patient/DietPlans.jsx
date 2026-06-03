import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Apple, Activity, Info, FileText, FileHeart, Goal, Target, ChevronDown } from "lucide-react";

function PlanCard({ plan }) {
    const { dietPlan, medicalRecord, bmi, bmr } = plan;
    const [isOpen, setIsOpen] = useState(false);

    return (
        <motion.div className="glass-card rounded-[2rem] p-6 sm:p-8 depth-2 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-brand-400/10 rounded-full blur-3xl group-hover:bg-brand-500/20 transition-colors duration-700" />
            
            <div className="relative z-10">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-brand-400 to-brand-600 rounded-2xl text-white shadow-lg shadow-brand-500/30">
                            <Apple size={28} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-slate-800 tracking-tight">{dietPlan.title}</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider bg-brand-100 text-brand-700 flex items-center gap-1">
                                    <Target size={12} /> {dietPlan.goal}
                                </span>
                                <span className="text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider bg-slate-100 text-slate-600">
                                    {dietPlan.type || "General"}
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        {bmi && (
                            <div className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl text-center">
                                <div className="text-[10px] font-bold text-slate-400 uppercase">BMI</div>
                                <div className="text-sm font-black text-slate-700">{bmi.toFixed(1)}</div>
                            </div>
                        )}
                        {bmr && (
                            <div className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl text-center">
                                <div className="text-[10px] font-bold text-slate-400 uppercase">BMR (kcal)</div>
                                <div className="text-sm font-black text-slate-700">{Math.round(bmr)}</div>
                            </div>
                        )}
                    </div>
                </div>

                {dietPlan.notes && (
                    <div className="mb-6 p-4 rounded-xl bg-amber-50/50 border border-amber-100/50 flex gap-3 text-sm">
                        <Info size={18} className="text-amber-500 shrink-0 mt-0.5" />
                        <span className="text-slate-600 font-medium">{dietPlan.notes}</span>
                    </div>
                )}

                <div className="border border-slate-200/60 rounded-2xl overflow-hidden bg-white/40">
                    <button 
                        onClick={() => setIsOpen(!isOpen)}
                        className="w-full flex items-center justify-between p-4 bg-white/60 hover:bg-white/80 transition-colors font-bold text-slate-700"
                    >
                        <span className="flex items-center gap-2"><FileText size={18} className="text-brand-500" /> View 7-Day Meal Plan</span>
                        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown size={20} className="text-slate-400" /></motion.div>
                    </button>
                    
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div 
                                initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            >
                                <div className="p-5 border-t border-slate-200/60">
                                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-600 leading-relaxed font-medium">
                                        {dietPlan.mealPlan}
                                    </pre>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {medicalRecord && (
                    <div className="mt-6 flex justify-end">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg">
                            <FileHeart size={14} /> Linked Record #{medicalRecord.id}
                        </span>
                    </div>
                )}
            </div>
        </motion.div>
    );
}

export default function DietPlans() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [plans, setPlans] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);
                const { data } = await api.get("/api/diet-plans");
                setPlans(data || []);
            } catch (e) {
                setErr(e?.response?.data || "Failed to load diet plans");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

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
            
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        Active Diet Plans <Apple size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Your personalized 3D nutrition strategies designed by experts.</p>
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
                ) : plans.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Apple size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Diet Plans Yet</h3>
                        <p className="text-slate-500 mt-2">Check back after your nutritionist has assigned a plan.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                        {plans.map((p, idx) => (
                            <motion.div key={idx} variants={itemVariants}>
                                <PlanCard plan={p} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </main>
        </div>
    );
}
