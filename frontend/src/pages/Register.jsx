import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Lock, Phone, UserCircle, Activity, AlertCircle, ArrowRight, CheckCircle2, ChevronDown, Calendar, Shield } from "lucide-react";
import BackgroundDecor from "../components/BackgroundDecor";

export default function Register() {
    const nav = useNavigate();
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        role: "PATIENT",
        age: "",
        gender: "",
        contactInfo: "",
    });
    const [err, setErr] = useState(null);
    const [ok, setOk] = useState(null);
    const [loading, setLoading] = useState(false);

    const onChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const submit = async (e) => {
        e.preventDefault();
        setErr(null);
        setOk(null);
        setLoading(true);

        if (!form.fullName || !form.email || !form.password) {
            setErr("Full name, email and password are required.");
            setLoading(false);
            return;
        }
        
        const payload = {
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            password: form.password,
            role: form.role,
            age: form.age ? Number(form.age) : null,
            gender: form.gender || null,
            contactInfo: form.contactInfo || null,
        };

        try {
            await api.post("/api/auth/register", payload);
            setOk("Account successfully created! Redirecting to login...");
            setTimeout(() => nav("/login"), 1500);
        } catch (e) {
            setErr(e?.response?.data || "Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden bg-slate-50">
            <BackgroundDecor />

            <motion.div 
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 60 }}
                className="w-full max-w-2xl glass-panel rounded-[2.5rem] p-6 sm:p-10 depth-3 relative z-10 my-8"
            >
                <div className="absolute -top-20 -left-20 w-40 h-40 bg-accent-400/20 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-brand-400/20 rounded-full blur-2xl pointer-events-none" />

                <div className="text-center mb-8 relative z-10">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="inline-block mb-3">
                        <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                    </motion.div>
                    <h2 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tight text-3d">
                        Join Diet & Health
                    </h2>
                    <p className="text-slate-500 font-medium mt-2">
                        Create your account to unlock personalized 3D health experiences.
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-5 relative z-10">
                    {/* Role Selection - Highlighted */}
                    <div className="p-1.5 bg-slate-100/50 rounded-2xl flex border border-slate-200/50 backdrop-blur-sm shadow-inner overflow-x-auto hide-scrollbar">
                        {["PATIENT", "DOCTOR", "NUTRITIONIST", "ADMIN"].map(r => (
                            <button
                                key={r} type="button"
                                onClick={() => setForm(f => ({ ...f, role: r }))}
                                className={`flex-1 py-2.5 px-3 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${
                                    form.role === r 
                                    ? "bg-white text-brand-600 shadow-[0_2px_10px_rgba(0,0,0,0.08)] border border-slate-100" 
                                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Full Name *</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <User size={20} />
                                </div>
                                <input
                                    name="fullName"
                                    className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
                                    placeholder="John Doe"
                                    value={form.fullName} onChange={onChange} required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Email Address *</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <Mail size={20} />
                                </div>
                                <input
                                    name="email" type="email"
                                    className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
                                    placeholder="you@example.com"
                                    value={form.email} onChange={onChange} required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Password *</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <Lock size={20} />
                                </div>
                                <input
                                    name="password" type="password"
                                    className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
                                    placeholder="••••••••"
                                    value={form.password} onChange={onChange} required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Age</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <Calendar size={20} />
                                </div>
                                <input
                                    name="age" type="number" min="0"
                                    className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
                                    placeholder="Optional"
                                    value={form.age} onChange={onChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">Gender</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <UserCircle size={20} />
                                </div>
                                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                                    <ChevronDown size={18} />
                                </div>
                                <select
                                    name="gender"
                                    className="w-full glass-input pl-11 pr-10 py-3.5 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-400 appearance-none bg-white/40"
                                    value={form.gender} onChange={onChange}
                                >
                                    <option value="">Select (Optional)</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">Contact Information</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                    <Phone size={20} />
                                </div>
                                <input
                                    name="contactInfo"
                                    className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
                                    placeholder="Phone / Address (Optional)"
                                    value={form.contactInfo} onChange={onChange}
                                />
                            </div>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {err && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-3.5 rounded-2xl text-sm font-semibold shadow-sm"
                            >
                                <AlertCircle size={18} className="shrink-0" />
                                <span>{String(err)}</span>
                            </motion.div>
                        )}
                        {ok && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl text-sm font-semibold shadow-sm"
                            >
                                <CheckCircle2 size={18} className="shrink-0" />
                                <span>{String(ok)}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        type="submit" disabled={loading}
                        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-600 text-white py-4 font-bold shadow-[0_8px_20px_rgba(34,197,94,0.3)] hover:shadow-[0_10px_25px_rgba(34,197,94,0.4)] disabled:opacity-70 disabled:cursor-not-allowed transition-all mt-4 text-lg"
                    >
                        {loading ? (
                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                                <Activity size={24} />
                            </motion.div>
                        ) : (
                            <>
                                Create Account <ArrowRight size={20} />
                            </>
                        )}
                    </motion.button>
                </form>

                <div className="mt-8 text-center text-slate-500 font-medium relative z-10">
                    Already have an account?{" "}
                    <Link to="/login" className="text-brand-600 font-bold hover:text-brand-700 hover:underline transition-all">
                        Sign in here
                    </Link>
                </div>
            </motion.div>

            {/* Back button */}
            <Link to="/" className="fixed top-6 left-6 p-3 bg-white/60 backdrop-blur-md rounded-full shadow-sm hover:bg-white transition-colors z-50 text-slate-500 hover:text-slate-800">
                <ChevronDown className="rotate-90" size={20} />
            </Link>
        </div>
    );
}
