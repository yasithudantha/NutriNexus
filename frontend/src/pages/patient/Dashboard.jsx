import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion } from "framer-motion";
import { Apple, Calendar, Activity, ClipboardList, UserCircle2, ArrowRight, Plus } from "lucide-react";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 60 } }
};

function Card({ title, icon, action, children, delay = 0 }) {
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

export default function PatientDashboard() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const [q, setQ] = useState(null);
    const [plans, setPlans] = useState([]);
    const [appts, setAppts] = useState([]);
    const [progress, setProgress] = useState([]);
    const [records, setRecords] = useState([]);

    const nav = useNavigate();

    useEffect(() => {
        (async () => {
            try {
                setErr(null);
                setLoading(true);
                const [rq, rp, ra, rg, rr] = await Promise.all([
                    api.get("/api/questionnaire/me"),
                    api.get("/api/diet-plans"),
                    api.get("/api/appointments"),
                    api.get("/api/progress"),
                    api.get("/api/medical-records"),
                ]);
                setQ(rq.data || null);
                setPlans(rp.data || []);
                setAppts(ra.data || []);
                setProgress(rg.data || []);
                setRecords(rr.data || []);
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
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        Welcome back <motion.span animate={{ rotate: [0, 20, 0, 20, 0] }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}>👋</motion.span>
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Here’s a quick 3D snapshot of your health journey.</p>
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
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-3 gap-6">
                        
                        {/* Left Column (2 spans wide on lg) */}
                        <div className="lg:col-span-2 space-y-6">
                            
                            {/* Appointments - Featured Wide Card */}
                            <Card 
                                title="Upcoming Appointments" 
                                icon={<Calendar size={22} />}
                                action={
                                    <Link to="/patient/appointments" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                        View All <ArrowRight size={14} />
                                    </Link>
                                }
                            >
                                {appts.length === 0 ? (
                                    <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed">
                                        <p className="text-slate-500 font-medium">No appointments scheduled.</p>
                                    </div>
                                ) : (
                                    <ul className="grid sm:grid-cols-2 gap-4">
                                        {appts.slice(0, 2).map((a) => (
                                            <motion.li whileHover={{ y: -2, scale: 1.01 }} key={a.id} className="p-4 rounded-xl bg-white shadow-sm border border-slate-100 flex flex-col gap-2 relative overflow-hidden group">
                                                <div className={`absolute top-0 left-0 w-1 h-full ${a.status === 'CONFIRMED' ? 'bg-brand-500' : 'bg-amber-400'}`} />
                                                <div className="flex justify-between items-start">
                                                    <div className="font-bold text-slate-700">{a.doctorName || "Doctor Consultation"}</div>
                                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${a.status === 'CONFIRMED' ? 'bg-brand-50 text-brand-700' : 'bg-amber-50 text-amber-700'}`}>
                                                        {a.status}
                                                    </span>
                                                </div>
                                                <div className="text-sm font-semibold text-slate-500 flex items-center gap-1.5">
                                                    <Calendar size={14} className="text-slate-400" />
                                                    {new Date(a.appointmentDateTime).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </motion.li>
                                        ))}
                                    </ul>
                                )}
                            </Card>

                            <div className="grid sm:grid-cols-2 gap-6">
                                {/* Diet Plans */}
                                <Card
                                    title="Active Diet Plans"
                                    icon={<Apple size={22} />}
                                    action={<Link to="/patient/diet-plans" className="text-sm font-bold text-brand-600 hover:underline">View</Link>}
                                >
                                    {plans.length === 0 ? (
                                        <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed"><p className="text-slate-500 font-medium text-sm">No plans assigned.</p></div>
                                    ) : (
                                        <ul className="space-y-3">
                                            {plans.slice(0, 2).map((p) => (
                                                <li key={p.dietPlan.id} className="p-3 rounded-xl bg-white shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                                                    <div className="font-bold text-slate-800">{p.dietPlan.title}</div>
                                                    <div className="text-xs font-semibold text-brand-600 uppercase tracking-wide mt-1">
                                                        {p.dietPlan.goal} · {p.dietPlan.type || "General"}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </Card>

                                {/* Progress */}
                                <Card
                                    title="Recent Progress"
                                    icon={<Activity size={22} />}
                                    action={
                                        <div className="flex gap-2">
                                            <Link to="/patient/progress" className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg"><ArrowRight size={18} /></Link>
                                            <button onClick={() => nav("/patient/progress/new")} className="p-1.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 shadow-sm"><Plus size={18} /></button>
                                        </div>
                                    }
                                >
                                    {progress.length === 0 ? (
                                        <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed"><p className="text-slate-500 font-medium text-sm">No entries logged.</p></div>
                                    ) : (
                                        <ul className="space-y-3">
                                            {progress.slice(0, 3).map((m) => (
                                                <li key={m.id} className="p-3 rounded-xl bg-white shadow-sm border border-slate-100 flex justify-between items-center">
                                                    <div className="text-xs font-bold text-slate-400">
                                                        {new Date(m.dateRecorded).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                    </div>
                                                    <div className="font-bold text-slate-700 text-sm">
                                                        {m.weight ? `${m.weight} kg` : "—"}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </Card>
                            </div>

                        </div>

                        {/* Right Column */}
                        <div className="space-y-6">
                            
                            {/* Profile Snapshot */}
                            <Card title="Health Profile" icon={<UserCircle2 size={22} />}>
                                {q ? (
                                    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 relative overflow-hidden">
                                        <div className="absolute -right-6 -bottom-6 opacity-5"><UserCircle2 size={120} /></div>
                                        <div className="space-y-3 text-sm relative z-10">
                                            <div className="flex justify-between border-b border-slate-100 pb-2">
                                                <span className="font-semibold text-slate-400">Name</span>
                                                <span className="font-bold text-slate-700">{q.name}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-100 pb-2">
                                                <span className="font-semibold text-slate-400">Metrics</span>
                                                <span className="font-bold text-slate-700">{q.heightCm} cm / {q.weightKg} kg</span>
                                            </div>
                                            <div className="flex justify-between border-b border-slate-100 pb-2">
                                                <span className="font-semibold text-slate-400">Target</span>
                                                <span className="font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">{q.goal}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="font-semibold text-slate-400">Diet Type</span>
                                                <span className="font-bold text-slate-700">{q.dietType}</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-8"><p className="text-slate-500 font-medium">Profile incomplete.</p></div>
                                )}
                            </Card>

                            {/* Medical Records */}
                            <Card
                                title="Medical Records"
                                icon={<ClipboardList size={22} />}
                                action={<Link to="/patient/medical-records" className="text-sm font-bold text-brand-600 hover:underline">View</Link>}
                            >
                                {records.length === 0 ? (
                                    <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed"><p className="text-slate-500 font-medium text-sm">No records available.</p></div>
                                ) : (
                                    <ul className="space-y-3">
                                        {records.slice(0, 2).map((r) => (
                                            <li key={r.id} className="p-3.5 rounded-xl bg-white shadow-sm border border-slate-100 hover:border-brand-200 transition-colors cursor-default">
                                                <div className="text-sm font-bold text-slate-800 line-clamp-1">{r.diagnosis}</div>
                                                <div className="text-xs font-medium text-slate-500 mt-1 line-clamp-2">{r.prescription}</div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Card>
                        </div>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
