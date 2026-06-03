import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion } from "framer-motion";
import { Activity, Apple, Users, ClipboardList, ArrowRight, Target, ChevronRight, CheckCircle2 } from "lucide-react";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 60 } }
};

function Card({ title, icon, action, children }) {
    return (
        <motion.div variants={cardVariants} className="glass-card rounded-[2rem] p-6 depth-1 relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-300/10 rounded-full blur-2xl group-hover:bg-brand-400/20 transition-colors duration-500" />
            <div className="flex items-center justify-between mb-5 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 text-brand-600 shadow-sm border border-brand-100">
                        {icon}
                    </div>
                    <h3 className="font-bold text-slate-800 text-lg tracking-tight">{title}</h3>
                </div> 
                {action}
            </div>
            <div className="relative z-10">
                {children}
            </div>
        </motion.div>
    );
}

export default function NutritionistDashboard() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const [patients, setPatients] = useState({});
    const [plans, setPlans] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);

                const [rPatients, rPlans] = await Promise.all([
                    api.get("/api/medical-records/nutritionist/my"),
                    api.get("/api/diet-plans/my")
                ]);

                setPatients(rPatients.data || {});
                setPlans(rPlans.data || []);
            } catch (e) {
                setErr(e?.response?.data || "Failed to load dashboard");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-x-hidden font-sans pb-12">
            <BackgroundDecor />
            <Navbar />
            
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8 flex items-center gap-4"
                >
                    <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-brand-600">
                        <Apple size={32} />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d">
                            Dietitian Portal
                        </h2>
                        <p className="text-slate-500 font-medium mt-1 text-lg">Manage your active clients and diet plans.</p>
                    </div>
                </motion.header>

                {err && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel border-rose-200 bg-rose-50/80 text-rose-700 p-4 rounded-2xl mb-6 font-semibold shadow-sm">
                        {err}
                    </motion.div>
                )}
                
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-2 gap-6">
                        
                        {/* Assigned Patients */}
                        <Card 
                            title="My Patients" 
                            icon={<Users size={22} />}
                            action={
                                <Link to="/nutritionist/patients" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                    View All <ArrowRight size={14} />
                                </Link>
                            }
                        >
                            {Object.keys(patients).length === 0 ? (
                                <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed">
                                    <p className="text-slate-500 font-medium">No patients assigned yet.</p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {Object.entries(patients).slice(0, 4).map(([pid, data]) => (
                                        <motion.li whileHover={{ x: 4 }} key={pid} className="p-4 rounded-xl bg-white shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
                                            <div>
                                                <div className="text-slate-800 font-bold flex items-center gap-2 mb-1">
                                                    Patient #{pid}
                                                </div>
                                                {data.questionnaire ? (
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-[10px] font-bold px-2 py-1 rounded bg-brand-50 text-brand-600 uppercase flex items-center gap-1"><Target size={10}/> {data.questionnaire.goal}</span>
                                                        <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-600 uppercase">{data.questionnaire.dietType}</span>
                                                    </div>
                                                ) : (
                                                    <div className="text-xs text-slate-400 font-medium italic">Profile pending...</div>
                                                )}
                                            </div>
                                            <div className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 flex items-center gap-2 shrink-0">
                                                <ClipboardList size={14} className="text-brand-500" />
                                                {(data.records || []).length} Records
                                            </div>
                                        </motion.li>
                                    ))}
                                </ul>
                            )}
                        </Card>

                        {/* Diet Plans */}
                        <Card 
                            title="My Diet Plans" 
                            icon={<Apple size={22} />}
                            action={
                                <Link to="/nutritionist/diet-plans" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                    Manage <ArrowRight size={14} />
                                </Link>
                            }
                        >
                            {plans.length === 0 ? (
                                <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed">
                                    <p className="text-slate-500 font-medium">No plans created yet.</p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {plans.slice(0, 4).map((p) => {
                                        const planId = p.dietPlan?.id || p.id;
                                        const planTitle = p.dietPlan?.title || p.title;
                                        const planGoal = p.dietPlan?.goal || p.goal;
                                        const planType = p.dietPlan?.type || p.type || "General";

                                        return (
                                            <motion.li whileHover={{ x: 4 }} key={planId} className="p-4 rounded-xl bg-white shadow-sm border border-slate-100 relative overflow-hidden group flex justify-between items-center">
                                                <div className="absolute left-0 top-0 w-1 h-full bg-emerald-500" />
                                                <div>
                                                    <div className="font-bold text-slate-800 flex items-center gap-2 mb-1">
                                                        {planTitle}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className="text-[10px] font-bold text-slate-500 uppercase">Goal: {planGoal}</span>
                                                        <span className="text-[10px] font-bold text-slate-400">|</span>
                                                        <span className="text-[10px] font-bold text-slate-500 uppercase">{planType}</span>
                                                    </div>
                                                </div>
                                                <ChevronRight size={18} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
                                            </motion.li>
                                        );
                                    })}
                                </ul>
                            )}
                        </Card>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
