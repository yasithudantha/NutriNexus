import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, LogIn, Activity, AlertCircle, ArrowRight, X } from "lucide-react";
import BackgroundDecor from "../components/BackgroundDecor";

export default function Login() {
    const nav = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    
    // Parse role from query params if coming from Landing page
    const searchParams = new URLSearchParams(location.search);
    const defaultRole = searchParams.get("role") || "";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr(null);
        setLoading(true);
        try {
            const { data } = await api.post("/api/auth/login", { email, password });
            login({
                token: data.token,
                role: data.role,
                email: data.email,
                needsQuestionnaire: data.needsQuestionnaire,
            });

            if (data.role === "PATIENT" && data.needsQuestionnaire) {
                nav("/onboarding/questionnaire", { replace: true });
            } else if (data.role === "PATIENT") {
                nav("/patient/dashboard", { replace: true });
            } else if (data.role === "DOCTOR") {
                nav("/doctor/dashboard", { replace: true });
            } else if (data.role === "NUTRITIONIST") {
                nav("/nutritionist/dashboard", { replace: true });
            } else if (data.role === "ADMIN") {
                nav("/admin/dashboard", { replace: true });
            } else {
                nav("/", { replace: true });
            }
        } catch (e) {
            setErr(e?.response?.data || "Login failed. Please check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex relative overflow-hidden bg-slate-50">
            <BackgroundDecor />
            
            {/* Left Image Section */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden perspective-1000 items-center justify-center p-12">
                <motion.div 
                    initial={{ opacity: 0, x: -50, rotateY: -20 }}
                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="w-full max-w-lg aspect-square relative rounded-[3rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-8 border-white/20"
                >
                    <img
                        src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=1600&auto=format&fit=crop"
                        alt="Healthy lifestyle"
                        className="object-cover w-full h-full transform hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-tr from-brand-600/60 to-accent-600/40 mix-blend-multiply" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
                    
                    <div className="absolute bottom-12 left-12 right-12 text-white">
                        <motion.div 
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="inline-flex p-3 rounded-2xl bg-white/20 backdrop-blur-md mb-6 shadow-lg border border-white/30"
                        >
                            <Activity size={32} />
                        </motion.div>
                        <h1 className="text-5xl font-black drop-shadow-lg tracking-tight mb-4">Diet & Health</h1>
                        <p className="text-lg text-slate-200 font-medium leading-relaxed max-w-sm">
                            Step into the 3D wellness ecosystem. Log in to access your personalized health insights.
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Form Section */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10 relative">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="w-full max-w-md glass-panel p-8 sm:p-10 rounded-[2.5rem] depth-3 relative overflow-hidden"
                >
                    {/* Decorative blobs inside card */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-400/20 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-accent-400/20 rounded-full blur-2xl pointer-events-none" />

                    <div className="relative z-10">
                        <div className="flex items-center justify-center mb-2">
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
                                <Activity size={36} className="text-brand-500" strokeWidth={2.5} />
                            </motion.div>
                        </div>
                        <h2 className="text-3xl font-black text-slate-800 text-center tracking-tight text-3d mb-2">
                            Welcome Back
                        </h2>
                        <p className="text-center text-slate-500 font-medium mb-8">
                            {defaultRole ? `Sign in to your ${defaultRole.toLowerCase()} account` : "Enter your credentials to continue"}
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                        <Mail size={20} />
                                    </div>
                                    <input
                                        type="email"
                                        className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent font-medium"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between ml-1 pr-1">
                                    <label className="text-sm font-bold text-slate-700">Password</label>
                                    <a href="#" className="text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors">Forgot password?</a>
                                </div>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                        <Lock size={20} />
                                    </div>
                                    <input
                                        type="password"
                                        className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent font-medium"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <AnimatePresence>
                                {err && (
                                    <motion.div 
                                        initial={{ opacity: 0, height: 0 }} 
                                        animate={{ opacity: 1, height: "auto" }} 
                                        exit={{ opacity: 0, height: 0 }}
                                        className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-xl text-sm font-semibold"
                                    >
                                        <AlertCircle size={18} />
                                        {String(err)}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-600 text-white py-3.5 font-bold shadow-[0_8px_20px_rgba(34,197,94,0.3)] hover:shadow-[0_10px_25px_rgba(34,197,94,0.4)] disabled:opacity-70 disabled:cursor-not-allowed transition-all mt-6 text-lg"
                            >
                                {loading ? (
                                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                                        <Activity size={22} />
                                    </motion.div>
                                ) : (
                                    <>
                                        Sign In <ArrowRight size={20} />
                                    </>
                                )}
                            </motion.button>
                        </form>

                        <div className="mt-8 text-center text-slate-500 font-medium">
                            Don't have an account?{" "}
                            <Link to="/register" className="text-brand-600 font-bold hover:text-brand-700 hover:underline transition-all">
                                Create one now
                            </Link>
                        </div>
                    </div>
                </motion.div>
            </div>
            
            {/* Home button overlay */}
            <Link to="/" className="absolute top-6 right-6 p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm hover:bg-white transition-colors z-50 text-slate-500 hover:text-slate-800">
                <X size={20} />
            </Link>
        </div>
    );
}
