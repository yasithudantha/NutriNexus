import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, LogOut, User as UserIcon, Activity } from "lucide-react";

export default function Navbar() {
    const nav = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [unread, setUnread] = useState(0);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const u = { email: localStorage.getItem("email"), role: localStorage.getItem("role") };
        setUser(u.email ? u : null); // Only set if email exists

        const fetchNotifications = async () => {
            try {
                if(u.email) {
                    const { data } = await api.get("/api/notifications");
                    const unreadCount = (data || []).filter((n) => !n.read && !n.isRead).length;
                    setUnread(unreadCount);
                }
            } catch {
                setUnread(0);
            }
        };
        fetchNotifications();

        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const logout = () => {
        localStorage.clear();
        nav("/login", { replace: true });
    };

    const notifPath = (() => {
        const r = (user?.role || "").toUpperCase();
        if (r === "DOCTOR") return "/doctor/notifications";
        if (r === "NUTRITIONIST") return "/nutritionist/notifications";
        if (r === "ADMIN") return "/admin/notifications";
        return "/patient/notifications"; // default
    })();

    // Hide Navbar completely on the public landing page if desired, or just adapt it.
    // The user wants a premium UI, usually landing pages have their own nav, but if this is global, let's make it float.
    const isLanding = location.pathname === "/";
    if (isLanding) return null; // Landing has its own nav inside it

    return (
        <motion.nav 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled ? "py-2" : "py-4"
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="glass-nav rounded-2xl px-6 py-3 flex justify-between items-center depth-1">
                    <Link to="/" className="flex items-center gap-2 group">
                        <motion.div 
                            whileHover={{ rotate: 180 }} 
                            transition={{ duration: 0.5 }}
                            className="p-1.5 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl text-white shadow-lg"
                        >
                            <Activity size={20} strokeWidth={2.5} />
                        </motion.div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight group-hover:from-brand-600 group-hover:to-brand-800 transition-all">
                            Diet & Health
                        </span>
                    </Link>

                    {user && (
                        <div className="flex items-center gap-5">
                            <Link to={notifPath} className="relative group p-2 hover:bg-slate-100/50 rounded-full transition-colors">
                                <motion.div whileHover={{ scale: 1.1, rotate: 10 }}>
                                    <Bell className="text-slate-600 group-hover:text-brand-600 transition-colors" size={22} />
                                </motion.div>
                                <AnimatePresence>
                                    {unread > 0 && (
                                        <motion.span 
                                            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                                            className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 border-2 border-white rounded-full shadow-sm"
                                        />
                                    )}
                                </AnimatePresence>
                            </Link>

                            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/60 rounded-full border border-slate-200/60 shadow-sm backdrop-blur-sm">
                                <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-brand-200 to-accent-200 flex items-center justify-center text-xs font-bold text-slate-700">
                                    {user.role?.[0]?.toUpperCase()}
                                </div>
                                <span className="text-sm font-medium text-slate-700 hidden sm:block">
                                    {user.email.split('@')[0]}
                                </span>
                            </div>

                            <motion.button 
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={logout} 
                                className="flex items-center gap-1.5 bg-white border border-rose-200 text-rose-500 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm"
                            >
                                <LogOut size={16} />
                                <span className="hidden sm:inline">Logout</span>
                            </motion.button>
                        </div>
                    )}
                </div>
            </div>
        </motion.nav>
    );
}
