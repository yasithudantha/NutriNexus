import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion } from "framer-motion";
import { Activity, Users, ShieldAlert, ShieldCheck, ClipboardList, Apple, ArrowRight, UserCircle2, Stethoscope, BriefcaseMedical, Bell } from "lucide-react";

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
            <div className="relative z-10 h-full">
                {children}
            </div>
        </motion.div>
    );
}

export default function AdminDashboard() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);

    const [stats, setStats] = useState({
        patients: 0,
        doctors: 0,
        nutritionists: 0,
        admins: 0,
        registrations: 0,
    });

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);

                const [usersRes, regsRes] = await Promise.all([
                    api.get("/api/users"),
                    api.get("/api/registrations?status=PENDING"),
                ]);

                const users = usersRes.data || [];
                const roleCount = { PATIENT: 0, DOCTOR: 0, NUTRITIONIST: 0, ADMIN: 0 };
                users.forEach((u) => {
                    if (roleCount[u.role] !== undefined) roleCount[u.role]++;
                });

                setStats({
                    patients: roleCount.PATIENT,
                    doctors: roleCount.DOCTOR,
                    nutritionists: roleCount.NUTRITIONIST,
                    admins: roleCount.ADMIN,
                    registrations: regsRes.data?.length || 0,
                });
            } catch (e) {
                setErr("Failed to load dashboard data");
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
                        <ShieldCheck size={32} />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d">
                            Command Center
                        </h2>
                        <p className="text-slate-500 font-medium mt-1 text-lg">System administration and moderation.</p>
                    </div>
                </motion.header>

                {err && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel border-rose-200 bg-rose-50/80 text-rose-700 p-4 rounded-2xl mb-6 font-semibold shadow-sm flex items-center gap-2">
                        <ShieldAlert size={20}/> {err}
                    </motion.div>
                )}
                
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
                        
                        {/* Users Stats */}
                        <div className="lg:col-span-2">
                            <Card 
                                title="Platform Demographics" 
                                icon={<Users size={22} />}
                                action={
                                    <Link to="/admin/users" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                        Manage Directory <ArrowRight size={14} />
                                    </Link>
                                }
                            >
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                                        <div className="p-2 bg-blue-100 text-blue-600 rounded-xl mb-3"><UserCircle2 size={24}/></div>
                                        <div className="text-3xl font-black text-slate-800">{stats.patients}</div>
                                        <div className="text-xs font-bold text-slate-400 uppercase mt-1">Patients</div>
                                    </div>
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                                        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl mb-3"><Stethoscope size={24}/></div>
                                        <div className="text-3xl font-black text-slate-800">{stats.doctors}</div>
                                        <div className="text-xs font-bold text-slate-400 uppercase mt-1">Doctors</div>
                                    </div>
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                                        <div className="p-2 bg-amber-100 text-amber-600 rounded-xl mb-3"><Apple size={24}/></div>
                                        <div className="text-3xl font-black text-slate-800">{stats.nutritionists}</div>
                                        <div className="text-xs font-bold text-slate-400 uppercase mt-1">Dietitians</div>
                                    </div>
                                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
                                        <div className="p-2 bg-purple-100 text-purple-600 rounded-xl mb-3"><ShieldCheck size={24}/></div>
                                        <div className="text-3xl font-black text-slate-800">{stats.admins}</div>
                                        <div className="text-xs font-bold text-slate-400 uppercase mt-1">Admins</div>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        {/* Registrations */}
                        <Card 
                            title="Approval Queue" 
                            icon={<BriefcaseMedical size={22} />}
                            action={
                                <Link to="/admin/registrations" className="text-sm font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1">
                                    Review <ArrowRight size={14} />
                                </Link>
                            }
                        >
                            <div className="h-full flex flex-col justify-center pb-8">
                                {stats.registrations === 0 ? (
                                    <div className="text-center p-6 bg-slate-50/50 rounded-2xl border border-slate-100 border-dashed">
                                        <ShieldCheck size={32} className="mx-auto text-emerald-400 mb-2" />
                                        <p className="text-slate-500 font-bold">Queue Empty</p>
                                        <p className="text-slate-400 text-xs mt-1">No pending registrations.</p>
                                    </div>
                                ) : (
                                    <div className="text-center p-6 bg-amber-50/80 rounded-2xl border border-amber-200">
                                        <div className="text-5xl font-black text-amber-600 mb-2">{stats.registrations}</div>
                                        <p className="font-bold text-amber-800">Pending Review</p>
                                        <p className="text-amber-600/80 text-xs mt-1">Action required for professional accounts.</p>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Additional Modules */}
                        <Card 
                            title="Medical Records" 
                            icon={<ClipboardList size={22} />}
                            action={<Link to="/admin/records" className="text-sm font-bold text-brand-600 hover:text-brand-700">Open <ArrowRight size={14} className="inline"/> </Link>}
                        >
                            <p className="text-slate-500 text-sm font-medium leading-relaxed">System-wide access to view, edit, or delete patient medical records for moderation purposes.</p>
                        </Card>

                        <Card 
                            title="Diet Plans" 
                            icon={<Apple size={22} />}
                            action={<Link to="/admin/diet-plans" className="text-sm font-bold text-brand-600 hover:text-brand-700">Open <ArrowRight size={14} className="inline"/> </Link>}
                        >
                            <p className="text-slate-500 text-sm font-medium leading-relaxed">System-wide access to view, update, or delete all patients’ diet plans for moderation purposes.</p>
                        </Card>

                        <Card 
                            title="Global Notifications" 
                            icon={<Bell size={22} />}
                            action={<Link to="/admin/notifications" className="text-sm font-bold text-brand-600 hover:text-brand-700">Open <ArrowRight size={14} className="inline"/> </Link>}
                        >
                            <p className="text-slate-500 text-sm font-medium leading-relaxed">Broadcast system-wide messages, announcements, and alerts to all users across the platform.</p>
                        </Card>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
