import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import api from "../../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Activity, Check, CheckCircle2, RefreshCw } from "lucide-react";

export default function NutritionistNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = async () => {
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.get("/api/notifications");
      const arr = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : [];
      setItems(arr);
    } catch (e) {
      setErr(e?.response?.data || "Failed to load notifications");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
      setIsRefreshing(true);
      load();
  };

  const markRead = async (id) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true, isRead: true } : n)));
    } catch { }
  };

  const markAllRead = async () => {
    const toMark = items.filter((n) => !n.read && !n.isRead);
    await Promise.all(toMark.map((n) => api.put(`/api/notifications/${n.id}/read`).catch(() => {})));
    setItems((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
  };

  useEffect(() => {
    load();
  }, []);

  const unread = items.filter((n) => !n.read && !n.isRead).length;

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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <motion.header initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                    Inbox <Bell size={36} className="text-brand-500" />
                </h2>
                <p className="text-slate-500 font-medium mt-2 text-lg">System alerts and patient updates.</p>
            </motion.header>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="flex items-center gap-3 bg-white/60 p-2 rounded-2xl backdrop-blur-md shadow-sm border border-slate-200/50">
                <span className="px-3 py-1.5 bg-brand-100 text-brand-700 font-bold text-sm rounded-xl border border-brand-200">
                    {unread} Unread
                </span>
                <button onClick={handleRefresh} className="p-2 text-slate-500 hover:text-brand-600 hover:bg-white rounded-xl transition-colors">
                    <RefreshCw size={18} className={isRefreshing ? "animate-spin" : ""} />
                </button>
                <button 
                    onClick={markAllRead} disabled={unread === 0}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                >
                    <CheckCircle2 size={16} /> Mark All Read
                </button>
            </motion.div>
        </div>

        {err && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-rose-50 text-rose-700 p-4 rounded-2xl mb-6 font-semibold border border-rose-200">
                {err}
            </motion.div>
        )}

        {loading && !isRefreshing ? (
            <div className="flex justify-center py-20">
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                    <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                </motion.div>
            </div>
        ) : items.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                    <Bell size={32} />
                </div>
                <h3 className="font-bold text-slate-800 text-lg">Inbox Zero</h3>
                <p className="text-slate-500 mt-2">You're all caught up with your notifications.</p>
            </motion.div>
        ) : (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="glass-panel rounded-[2rem] overflow-hidden depth-1">
                <div className="divide-y divide-slate-100">
                    <AnimatePresence>
                        {items.map((n) => {
                            const isUnread = !n.read && !n.isRead;
                            return (
                                <motion.div 
                                    key={n.id} variants={itemVariants} layout
                                    className={`p-4 sm:p-6 transition-all duration-300 flex items-start gap-4 group ${isUnread ? 'bg-white hover:bg-slate-50/80 border-l-4 border-brand-500' : 'bg-slate-50/50 hover:bg-slate-100/50 border-l-4 border-transparent'}`}
                                >
                                    <div className={`p-2.5 rounded-full shrink-0 ${isUnread ? 'bg-brand-100 text-brand-600' : 'bg-slate-200 text-slate-400'}`}>
                                        <Bell size={20} />
                                    </div>
                                    
                                    <div className="flex-1 min-w-0">
                                        <h4 className={`font-bold text-base truncate ${isUnread ? 'text-slate-800' : 'text-slate-600'}`}>{n.title || "Notification"}</h4>
                                        <p className="text-sm text-slate-600 mt-1 line-clamp-2 leading-relaxed">{n.message || n.body}</p>
                                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mt-2">
                                            {formatAgo(n.createdAt || n.created_at)}
                                        </div>
                                    </div>

                                    {isUnread && (
                                        <motion.button
                                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                            onClick={() => markRead(n.id)}
                                            title="Mark as read"
                                            className="p-2 rounded-full bg-slate-100 text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                        >
                                            <Check size={18} />
                                        </motion.button>
                                    )}
                                    {!isUnread && (
                                        <div className="p-2 text-slate-300 shrink-0"><CheckCircle2 size={18} /></div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </motion.div>
        )}
      </main>
    </div>
  );
}

function formatAgo(dateLike) {
  if (!dateLike) return "";
  const t = +new Date(dateLike);
  if (Number.isNaN(t)) return "";
  const s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return `Just now`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}
