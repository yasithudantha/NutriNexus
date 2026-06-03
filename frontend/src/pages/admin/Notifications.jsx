import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Activity, Trash2, ShieldAlert, Plus, Send, Radio, UserCircle } from "lucide-react";

export default function AdminNotifications() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [isPosting, setIsPosting] = useState(false);
    
    const [form, setForm] = useState({
        message: "",
        targetRole: "",
        targetUserId: ""
    });

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/notifications/all");
            setNotifications(data || []);
        } catch {
            setErr("Failed to load global notifications");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const createNotification = async (e) => {
        e.preventDefault();
        setIsPosting(true);
        try {
            await api.post("/api/notifications", form);
            setForm({ message: "", targetRole: "", targetUserId: "" });
            fetchNotifications();
        } catch {
            alert("Failed to broadcast notification");
        } finally {
            setIsPosting(false);
        }
    };

    const deleteNotification = async (id) => {
        if (!window.confirm("Delete this notification? It will be removed from user inboxes.")) return;
        try {
            await api.delete(`/api/notifications/${id}`);
            fetchNotifications();
        } catch {
            alert("Failed to delete notification");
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
            
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        Broadcasts <Bell size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Send and manage system-wide alerts and messages.</p>
                </motion.header>

                <AnimatePresence>
                    {err && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-sm font-semibold mb-6">
                            <ShieldAlert size={20} /> {err}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="grid lg:grid-cols-3 gap-8">
                    
                    {/* Compose Column */}
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="lg:col-span-1">
                        <div className="glass-panel p-6 rounded-[2rem] depth-2 sticky top-28 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-400/20 rounded-full blur-2xl" />
                            
                            <h3 className="font-bold text-slate-800 text-xl tracking-tight mb-6 relative z-10 flex items-center gap-2">
                                <span className="p-2 bg-brand-100 text-brand-600 rounded-xl"><Plus size={18}/></span> New Broadcast
                            </h3>
                            
                            <form onSubmit={createNotification} className="space-y-4 relative z-10">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Message Content</label>
                                    <textarea
                                        name="message" value={form.message} onChange={handleChange} required rows="4" placeholder="Type your announcement here..."
                                        className="w-full glass-input px-4 py-3 rounded-2xl text-slate-800 font-medium resize-none focus:ring-2 focus:ring-brand-400"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Target Audience (Role)</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                            <Radio size={18} />
                                        </div>
                                        <select
                                            name="targetRole" value={form.targetRole} onChange={handleChange}
                                            className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium appearance-none focus:ring-2 focus:ring-brand-400"
                                        >
                                            <option value="">Broadcast to All Users</option>
                                            <option value="PATIENT">Patients Only</option>
                                            <option value="DOCTOR">Doctors Only</option>
                                            <option value="NUTRITIONIST">Nutritionists Only</option>
                                            <option value="ADMIN">Admins Only</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Target Specific User (Optional)</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                            <UserCircle size={18} />
                                        </div>
                                        <input
                                            type="number" name="targetUserId" value={form.targetUserId} onChange={handleChange} placeholder="User ID"
                                            className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400"
                                        />
                                    </div>
                                    <p className="text-[10px] text-slate-500 ml-1">If provided, overrides Role targeting.</p>
                                </div>

                                <motion.button
                                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={isPosting}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white py-3.5 rounded-2xl font-bold shadow-[0_8px_20px_rgba(34,197,94,0.3)] disabled:opacity-70 mt-2"
                                >
                                    {isPosting ? <><Activity size={20} className="animate-spin"/> Sending...</> : <><Send size={20} /> Publish Broadcast</>}
                                </motion.button>
                            </form>
                        </div>
                    </motion.div>

                    {/* Feed Column */}
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="lg:col-span-2 space-y-4">
                        <h3 className="font-bold text-slate-800 text-xl tracking-tight mb-4 flex items-center gap-2">Broadcast History</h3>
                        
                        {loading ? (
                            <div className="flex justify-center py-20">
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                                    <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                                </motion.div>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                                <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                                    <Radio size={32} />
                                </div>
                                <h3 className="font-bold text-slate-800 text-lg">No Broadcasts Yet</h3>
                                <p className="text-slate-500 mt-2">Messages sent to users will appear in this feed.</p>
                            </div>
                        ) : (
                            notifications.map((n) => {
                                const isGlobal = !n.targetRole && !n.targetUserId;
                                const isDirect = !!n.targetUserId;

                                return (
                                    <motion.div variants={itemVariants} key={n.id} className="glass-card p-5 sm:p-6 rounded-2xl relative overflow-hidden group border border-slate-100">
                                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                            <div className="flex gap-4">
                                                <div className={`p-2.5 rounded-xl shrink-0 mt-1 border ${isGlobal ? 'bg-purple-50 text-purple-600 border-purple-100' : isDirect ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                    <Bell size={20} />
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                                        {isGlobal ? (
                                                            <span className="text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest bg-purple-100 text-purple-700">Global (All Users)</span>
                                                        ) : isDirect ? (
                                                            <span className="text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest bg-amber-100 text-amber-700">Direct to #{n.targetUserId}</span>
                                                        ) : (
                                                            <span className="text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest bg-blue-100 text-blue-700">Role: {n.targetRole}</span>
                                                        )}
                                                        <span className="text-xs font-bold text-slate-400">{new Date(n.dateSent).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                                    </div>
                                                    <p className="text-slate-700 font-medium leading-relaxed">{n.message}</p>
                                                </div>
                                            </div>
                                            
                                            <motion.button
                                                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                onClick={() => deleteNotification(n.id)}
                                                className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors shrink-0"
                                                title="Delete Broadcast"
                                            >
                                                <Trash2 size={20} />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
