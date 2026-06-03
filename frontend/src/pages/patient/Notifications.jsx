import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Activity, Check, CheckCircle2 } from "lucide-react";

export default function Notifications() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setErr(null);
                const { data } = await api.get("/api/notifications");
                setNotifications(data || []);
            } catch (e) {
                setErr("Failed to load notifications");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const markAsRead = async (id) => {
        try {
            await api.put(`/api/notifications/${id}/read`);
            setNotifications(
                notifications.map((n) =>
                    n.id === id ? { ...n, isRead: true } : n
                )
            );
        } catch (e) {
            alert("Failed to mark as read");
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
            
            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        Notifications <Bell size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Stay updated on your appointments and plans.</p>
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
                ) : notifications.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Bell size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">All Caught Up</h3>
                        <p className="text-slate-500 mt-2">You have no new notifications.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
                        <AnimatePresence>
                            {notifications.map((n) => (
                                <motion.div 
                                    key={n.id} variants={itemVariants} layout
                                    className={`glass-card p-5 rounded-[1.5rem] relative overflow-hidden transition-all duration-300 ${!n.isRead ? 'border-l-4 border-l-brand-500 shadow-[0_10px_30px_rgba(34,197,94,0.15)] bg-white/90' : 'border-l-4 border-l-slate-200 bg-white/50 opacity-70'}`}
                                >
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex items-start gap-3">
                                            <div className={`p-2 rounded-xl mt-1 shrink-0 ${!n.isRead ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 text-slate-400'}`}>
                                                <Bell size={18} />
                                            </div>
                                            <div>
                                                <p className={`font-semibold ${!n.isRead ? 'text-slate-800' : 'text-slate-600'}`}>{n.message}</p>
                                                <div className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wide">
                                                    {new Date(n.dateSent).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {!n.isRead && (
                                            <motion.button
                                                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                                onClick={() => markAsRead(n.id)}
                                                title="Mark as read"
                                                className="p-2 rounded-full bg-slate-100 text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition-colors shrink-0"
                                            >
                                                <Check size={18} />
                                            </motion.button>
                                        )}
                                        {n.isRead && (
                                            <div className="p-2 text-slate-300 shrink-0"><CheckCircle2 size={18} /></div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
