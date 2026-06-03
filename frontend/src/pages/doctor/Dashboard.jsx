import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion } from "framer-motion";
import { Activity, Users, Calendar, ClipboardList, ArrowRight, UserCircle2, ChevronRight, Stethoscope } from "lucide-react";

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

export default function DoctorDashboard() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const [appts, setAppts] = useState([]);
    const [records, setRecords] = useState([]);
    const [questionnaires, setQuestionnaires] = useState({});

    useEffect(() => {
        (async () => {
            setErr(null);
            setLoading(true);
            try {
                const [apptsRes, recsRes] = await Promise.allSettled([
                    api.get("/api/appointments/doctor/my"),
                    api.get("/api/medical-records/my-patients"),
                ]);

                if (apptsRes.status === "fulfilled") {
                    setAppts(apptsRes.value.data || []);
                }

                if (recsRes.status === "fulfilled") {
                    const recs = recsRes.value.data || [];
                    setRecords(recs);

                    const patientIds = [...new Set(recs.map(r => r.patientId))];
                    const qMap = {};
                    await Promise.all(
                        patientIds.map(async (pid) => {
                            try {
                                const res = await api.get(`/api/questionnaire/${pid}`);
                                qMap[pid] = res.data;
                            } catch {
                                qMap[pid] = null;
                            }
                        })
                    );
                    setQuestionnaires(qMap);
                }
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
                        <Stethoscope size={32} />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d">
                            Doctor Portal
                        </h2>
                        <p className="text-slate-500 font-medium mt-1 text-lg">Manage your patients and schedule dynamically.</p>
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
                        
                        {/* Doctor's Appointments */}
                        <Card 
                            title="Recent Appointments" 
                            icon={<Calendar size={22} />}
                            action={
                                <Link to="/doctor/appointments" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                    View All <ArrowRight size={14} />
                                </Link>
                            }
                        >
                            {appts.length === 0 ? (
                                <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed">
                                    <p className="text-slate-500 font-medium">No appointments scheduled.</p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {appts.slice(0, 4).map((a) => (
                                        <motion.li whileHover={{ x: 4 }} key={a.id} className="p-4 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-between group">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${a.status === 'CONFIRMED' ? 'bg-brand-100 text-brand-700' : 'bg-amber-100 text-amber-700'}`}>
                                                        {a.status}
                                                    </span>
                                                    <span className="text-sm font-semibold text-slate-500">
                                                        {new Date(a.appointmentDateTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                                <div className="text-slate-800 font-bold flex items-center gap-2">
                                                    <UserCircle2 size={16} className="text-slate-400" /> Patient #{a.patientId}
                                                </div>
                                                {a.notes && <div className="text-xs text-slate-500 mt-1 line-clamp-1">Notes: {a.notes}</div>}
                                            </div>
                                            <ChevronRight size={18} className="text-slate-300 group-hover:text-brand-500 transition-colors" />
                                        </motion.li>
                                    ))}
                                </ul>
                            )}
                        </Card>

                        {/* Patient Records */}
                        <Card 
                            title="Patient Records & Profiles" 
                            icon={<ClipboardList size={22} />}
                            action={
                                <Link to="/doctor/records" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                    Manage <ArrowRight size={14} />
                                </Link>
                            }
                        >
                            {records.length === 0 ? (
                                <div className="text-center py-6 bg-slate-50/50 rounded-xl border border-slate-100 border-dashed">
                                    <p className="text-slate-500 font-medium">No patient records available.</p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {records.slice(0, 4).map((r) => (
                                        <motion.li whileHover={{ x: 4 }} key={r.id} className="p-4 rounded-xl bg-white shadow-sm border border-slate-100 relative overflow-hidden group">
                                            <div className="absolute left-0 top-0 w-1 h-full bg-blue-500" />
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="font-bold text-slate-800 flex items-center gap-2">
                                                    <Users size={16} className="text-slate-400" /> Patient #{r.patientId}
                                                </div>
                                                <div className="text-xs font-bold text-slate-400 uppercase">Rec #{r.id}</div>
                                            </div>
                                            <div className="text-sm font-semibold text-slate-700 mb-1">{r.diagnosis}</div>
                                            
                                            {questionnaires[r.patientId] ? (
                                                <div className="flex gap-2 mt-2">
                                                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-600 uppercase">Goal: {questionnaires[r.patientId].goal}</span>
                                                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-brand-50 text-brand-600 uppercase">{questionnaires[r.patientId].dietType}</span>
                                                </div>
                                            ) : (
                                                <div className="text-xs text-slate-400 font-medium italic mt-1">Profile data pending...</div>
                                            )}
                                        </motion.li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
