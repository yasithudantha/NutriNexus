// src/pages/Landing.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import nutritionistImg from "../assets/nutritionist.png";
import { Activity, Apple, Calendar, Clipboard, ShieldCheck, Lock, Award, HeartPulse, ChevronRight, X, Globe, MessageCircle, Share2, Phone, Mail } from "lucide-react";

const IMAGES = {
    bg: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1600&auto=format&fit=crop",
    left: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=900&auto=format&fit=crop",
    center: "https://images.unsplash.com/photo-1478145046317-39f10e56b5e9?q=80&w=1200&auto=format&fit=crop",
    right: "https://images.unsplash.com/photo-1510626176961-4b57d4fbad03?q=80&w=900&auto=format&fit=crop",
};

const FALLBACKS = { generic: "https://picsum.photos/seed/healthapp/800/600" };

// Staggered animation variants
const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 50 } }
};

export default function Landing() {
    const location = useLocation();
    const { scrollYProgress } = useScroll();
    const yHero = useTransform(scrollYProgress, [0, 1], [0, 200]);
    const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

    const homeRef = useRef(null);
    const featuresRef = useRef(null);
    const nutritionistsRef = useRef(null);
    const aboutRef = useRef(null);
    const contactRef = useRef(null);

    const [activeSection, setActiveSection] = useState("home");
    const navLockRef = useRef(0);

    useEffect(() => {
        const targets = [
            { id: "home", el: homeRef.current },
            { id: "features", el: featuresRef.current },
            { id: "nutritionists", el: nutritionistsRef.current },
            { id: "about", el: aboutRef.current },
            { id: "contact", el: contactRef.current },
        ].filter((t) => t.el);

        const observer = new IntersectionObserver(
            (entries) => {
                if (Date.now() < navLockRef.current) return;
                const top = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
                if (top) {
                    const found = targets.find((t) => t.el === top.target);
                    if (found) setActiveSection(found.id);
                }
            },
            { rootMargin: "-40% 0px -55% 0px", threshold: [0.1, 0.25, 0.5, 0.75] }
        );

        targets.forEach((t) => observer.observe(t.el));
        return () => observer.disconnect();
    }, []);

    const scrollToId = (id) => {
        setActiveSection(id);
        navLockRef.current = Date.now() + 900;
        const map = {
            home: homeRef.current,
            features: featuresRef.current,
            nutritionists: nutritionistsRef.current,
            about: aboutRef.current,
            contact: contactRef.current,
        };
        const el = map[id];
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: "smooth" });
        window.setTimeout(() => { navLockRef.current = 0; }, 1200);
    };

    return (
        <div className="min-h-screen w-full bg-slate-50 relative overflow-hidden font-sans">
            {/* Cinematic Animated Background */}
            <div className="fixed inset-0 -z-50 overflow-hidden bg-slate-50">
                <div className="absolute inset-0 gradient-mesh opacity-30 mix-blend-multiply" />
                <motion.div animate={{ x: [0, -50, 0], y: [0, 50, 0] }} transition={{ duration: 20, repeat: Infinity }} className="absolute -top-32 -right-32 h-[40rem] w-[40rem] rounded-full bg-brand-300/40 blur-[120px]" />
                <motion.div animate={{ x: [0, 60, 0], y: [0, -40, 0] }} transition={{ duration: 25, repeat: Infinity }} className="absolute -bottom-40 -left-40 h-[45rem] w-[45rem] rounded-full bg-accent-300/30 blur-[130px]" />
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMTAwTTEwMCAwIiBzdHJva2U9InJnYmEoMCwwLDAsMC4wMikiIHN0cm9rZS13aWR0aD0iMSIvPgo8L3N2Zz4=')] opacity-50" />
            </div>

            {/* Global Navbar for Landing */}
            <motion.header 
                initial={{ y: -100 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 100 }}
                className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 py-4"
            >
                <div className="max-w-7xl mx-auto glass-nav rounded-2xl px-6 py-3 flex justify-between items-center depth-1">
                    <div className="flex items-center gap-2 group">
                        <motion.div whileHover={{ rotate: 180 }} className="p-1.5 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl text-white shadow-lg">
                            <Activity size={20} strokeWidth={2.5} />
                        </motion.div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight text-3d group-hover:from-brand-600 group-hover:to-brand-800 transition-all">
                            Diet & Health
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
                        {[{ id: "home", label: "Home" }, { id: "features", label: "Features" }, { id: "nutritionists", label: "Nutritionists" }, { id: "about", label: "About" }, { id: "contact", label: "Contact" }].map((n) => (
                            <button
                                key={n.id} onClick={() => scrollToId(n.id)}
                                className={`relative outline-none transition-colors ${activeSection === n.id ? "text-brand-600" : "hover:text-slate-900"}`}
                            >
                                {n.label}
                                {activeSection === n.id && (
                                    <motion.div layoutId="underline" className="absolute left-0 right-0 -bottom-1 h-[2px] bg-brand-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <Link to="/login" className="glass-button bg-white/80 border border-slate-200 px-5 py-2.5 rounded-xl text-slate-800 font-semibold backdrop-blur-md">
                            Login
                        </Link>
                        <Link to="/register" className="glass-button bg-gradient-to-r from-brand-500 to-brand-600 border border-brand-400 px-5 py-2.5 rounded-xl text-white font-semibold shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                            Register
                        </Link>
                    </div>
                </div>
            </motion.header>

            <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28">
                {/* 1. Cinematic Hero */}
                <motion.section ref={homeRef} id="home" className="min-h-[85vh] flex items-center grid grid-cols-1 lg:grid-cols-2 gap-12 pt-10 pb-20" style={{ y: yHero, opacity: opacityHero }}>
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="order-2 lg:order-1 relative z-10">
                        <motion.h1 variants={itemVariants} className="text-5xl sm:text-6xl font-black tracking-tighter text-slate-900 leading-[1.1] text-3d drop-shadow-xl">
                            Master Your <br />
                            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-accent-500 pb-2 text-glow">
                                Nutrition Journey
                            </span>
                        </motion.h1>
                        <motion.p variants={itemVariants} className="mt-6 max-w-xl text-lg text-slate-600 font-medium leading-relaxed">
                            Evidence-based 3D meal planning powered by advanced BMI/BMR algorithms. Connect with elite experts, visualize progress dynamically, and keep records in one secure hub.
                        </motion.p>

                        <motion.div variants={itemVariants} className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <PortalBtn to="/login?role=patient" label="Patient" icon={<HeartPulse size={18} />} color="from-brand-500 to-brand-600" />
                            <PortalBtn to="/login?role=doctor" label="Doctor" icon={<Activity size={18} />} color="from-blue-500 to-blue-600" />
                            <PortalBtn to="/login?role=nutritionist" label="Dietitian" icon={<Apple size={18} />} color="from-emerald-500 to-teal-600" />
                            <PortalBtn to="/login?role=admin" label="Admin" icon={<ShieldCheck size={18} />} color="from-slate-700 to-slate-900" />
                        </motion.div>

                        <motion.div variants={itemVariants} className="mt-12 grid grid-cols-3 max-w-md gap-4">
                            {[
                                { k: "BMI/BMR", v: "Auto-calculated" },
                                { k: "7-Day", v: "Smart Planner" },
                                { k: "Secure", v: "JWT Protected" },
                            ].map((s, i) => (
                                <div key={i} className="glass-card rounded-2xl p-4 text-center group hover:bg-white/90 transition-colors cursor-default">
                                    <div className="text-lg font-black text-slate-800 group-hover:text-brand-600 transition-colors">{s.k}</div>
                                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">{s.v}</div>
                                </div>
                            ))}
                        </motion.div>
                    </motion.div>

                    <div className="order-1 lg:order-2 relative flex items-center justify-center">
                        <div className="absolute inset-10 -z-10 rounded-full bg-brand-200/50 blur-[100px] animate-pulse-slow" />
                        <HeroCarousel images={[IMAGES.left, IMAGES.center, IMAGES.right]} />
                    </div>
                </motion.section>

                {/* 2. Features (Glassmorphism + Depth) */}
                <motion.section 
                    ref={featuresRef} id="features" className="py-20"
                    initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.7 }}
                >
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-brand-100 text-brand-600 rounded-lg"><Clipboard size={24} /></div>
                        <h2 className="text-3xl font-black text-slate-900 text-3d tracking-tight">Immersive Features</h2>
                    </div>
                    <FeatureGrid />
                </motion.section>

                {/* 3. Nutritionists (Interactive 3D Profiling) */}
                <motion.section 
                    ref={nutritionistsRef} id="nutritionists" className="py-20"
                    initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
                >
                    <div className="flex items-center gap-3 mb-10">
                        <div className="p-2 bg-accent-100 text-accent-600 rounded-lg"><Award size={24} /></div>
                        <h2 className="text-3xl font-black text-slate-900 text-3d tracking-tight">Elite Nutritionists</h2>
                    </div>
                    
                    <div className="glass-panel p-6 sm:p-10 rounded-[2.5rem] depth-2 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-accent-200/40 to-transparent rounded-full blur-3xl" />
                        <div className="grid lg:grid-cols-2 gap-10 items-center relative z-10">
                            <motion.div 
                                whileHover={{ scale: 1.02, rotateY: 5, rotateX: 5 }}
                                className="relative rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.2)] border-4 border-white/40 transform perspective-1000"
                            >
                                <img src={nutritionistImg} alt="Dietitian" className="h-[400px] w-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
                                <div className="absolute bottom-6 left-6">
                                    <div className="text-white font-bold text-2xl drop-shadow-md">Verified Experts</div>
                                    <div className="text-brand-300 font-medium text-sm flex items-center gap-1"><ShieldCheck size={16}/> Certified & Licensed</div>
                                </div>
                            </motion.div>
                            
                            <div className="space-y-6">
                                <p className="text-lg text-slate-700 font-medium leading-relaxed">
                                    Experience 3D tailored care. Work with leading nutritionists specialized in weight management, sports nutrition, diabetic-friendly plans, and heart-healthy diets. 
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {["Diabetes", "Sports", "Cardiac", "Pediatric", "Vegan", "PCOS"].map((t, idx) => (
                                        <motion.span
                                            key={t}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            whileInView={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.1 }}
                                            viewport={{ once: true }}
                                            className="px-4 py-1.5 text-sm font-semibold rounded-xl bg-white/60 border border-white shadow-sm text-slate-800 backdrop-blur-md"
                                        >
                                            {t}
                                        </motion.span>
                                    ))}
                                </div>
                                <div className="grid grid-cols-3 gap-4 pt-4">
                                    {[
                                        { k: "4.9★", v: "Avg Rating" },
                                        { k: "50+", v: "Top Experts" },
                                        { k: "15k+", v: "Active Users" },
                                    ].map((x, idx) => (
                                        <motion.div 
                                            whileHover={{ y: -5 }}
                                            key={x.k} 
                                            className="glass-card rounded-2xl p-4 text-center border border-white/80"
                                        >
                                            <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-brand-600 to-accent-600">{x.k}</div>
                                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mt-1">{x.v}</div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* 4. About Care */}
                <motion.section 
                    ref={aboutRef} id="about" className="py-20"
                    initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={containerVariants}
                >
                    <div className="flex items-center gap-3 mb-10">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Activity size={24} /></div>
                        <h2 className="text-3xl font-black text-slate-900 text-3d tracking-tight">Holistic Ecosystem</h2>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { title: "Doctor Consults", desc: "Physicians review history & prescribe dynamically.", color: "from-blue-400 to-indigo-600", icon: <Activity size={32}/> },
                            { title: "Nutritionist Plans", desc: "Certified experts craft visually rich 3D meal plans.", color: "from-brand-400 to-teal-600", icon: <Apple size={32}/> },
                            { title: "Integrated Records", desc: "Diagnosis & plans live together in a secure vault.", color: "from-rose-400 to-orange-500", icon: <Clipboard size={32}/> },
                            { title: "Progress Insights", desc: "Beautiful charts map your journey in real-time.", color: "from-violet-400 to-fuchsia-600", icon: <HeartPulse size={32}/> },
                        ].map((c, i) => (
                            <motion.div
                                variants={itemVariants} whileHover={{ y: -10, scale: 1.02 }}
                                key={i} className="glass-card relative rounded-[2rem] p-6 overflow-hidden group depth-1 border-t-2 border-white"
                            >
                                <div className={`absolute -top-20 -right-20 size-48 rounded-full blur-3xl opacity-30 bg-gradient-to-br ${c.color} group-hover:scale-150 transition-transform duration-700`} aria-hidden="true" />
                                <div className={`mb-4 inline-block p-3 rounded-2xl bg-gradient-to-br ${c.color} text-white shadow-lg`}>
                                    {c.icon}
                                </div>
                                <div className="text-xl font-bold text-slate-800">{c.title}</div>
                                <p className="text-sm font-medium text-slate-600 mt-2 leading-relaxed">{c.desc}</p>
                                <div className={`absolute bottom-0 left-0 h-1.5 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r ${c.color}`} />
                            </motion.div>
                        ))}
                    </div>
                </motion.section>
            </main>

            {/* 5. Footer */}
            <footer ref={contactRef} id="contact" className="relative mt-20 border-t border-slate-200/60 bg-white/50 backdrop-blur-xl">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-brand-300/20 blur-[120px] rounded-full" />
                </div>
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 relative z-10">
                    <div className="grid md:grid-cols-3 gap-12">
                        <div>
                            <div className="flex items-center gap-2 group cursor-pointer">
                                <div className="p-1.5 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl text-white shadow-md"><Activity size={18} strokeWidth={3}/></div>
                                <span className="font-bold text-xl text-slate-800 tracking-tight">Diet & Health</span>
                            </div>
                            <p className="text-sm font-medium text-slate-600 mt-4 leading-relaxed max-w-xs">
                                The ultimate premium platform for appointments, intelligent diet plans, and secure 3D health tracking.
                            </p>
                            <div className="flex items-center gap-3 mt-6">
                                {[X, Globe, Share2, MessageCircle].map((Icon, idx) => (
                                    <motion.a whileHover={{ scale: 1.1, y: -2 }} key={idx} href="#" className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 shadow-sm hover:text-brand-600 hover:border-brand-200 transition-colors">
                                        <Icon size={18} />
                                    </motion.a>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="font-bold text-lg text-slate-900 mb-4">Contact</h3>
                            <div className="space-y-3">
                                <a href="#" className="flex items-center gap-3 text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                                    <div className="p-2 rounded-lg bg-white shadow-sm border border-slate-100 text-brand-500"><Phone size={16}/></div> (+94) 11 339 9459
                                </a>
                                <a href="#" className="flex items-center gap-3 text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                                    <div className="p-2 rounded-lg bg-white shadow-sm border border-slate-100 text-brand-500"><Mail size={16}/></div> support@diethealth.com
                                </a>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-4">Mon–Fri 9:00–18:00 (IST)</p>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-bold text-lg text-slate-900 mb-4">Security & Certificates</h3>
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm w-fit">
                                    <ShieldCheck size={18} /> Role-based Access
                                </div>
                                <div className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 shadow-sm w-fit">
                                    <Lock size={18} /> JWT + HTTPS Encryption
                                </div>
                                <div className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-violet-50 text-violet-700 border border-violet-200 shadow-sm w-fit">
                                    <Award size={18} /> HIPAA-ready (Demo)
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-sm font-semibold text-slate-500">
                        <div>© {new Date().getFullYear()} Diet Planning System. All rights reserved.</div>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-slate-800 transition-colors">Privacy</a>
                            <a href="#" className="hover:text-slate-800 transition-colors">Terms</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function PortalBtn({ to, label, icon, color }) {
    return (
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
                to={to}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br ${color} text-white p-4 font-bold shadow-lg shadow-slate-300 hover:shadow-xl relative overflow-hidden group`}
            >
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                {icon}
                <span className="text-sm tracking-wide">{label}</span>
            </Link>
        </motion.div>
    );
}

function HeroCarousel({ images }) {
    const [active, setActive] = useState(1);

    useEffect(() => {
        const id = setInterval(() => setActive((prev) => (prev + 1) % images.length), 4000);
        return () => clearInterval(id);
    }, [images.length]);

    const slotFor = (idx) => {
        const rel = idx - active;
        return rel === -2 ? 1 : rel === 2 ? -1 : rel;
    };

    return (
        <div className="relative w-full max-w-[560px] h-[500px] perspective-1000">
            <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
                {images.map((src, i) => {
                    const slot = slotFor(i);
                    const isCenter = slot === 0;

                    const translateX = slot === -1 ? -160 : slot === 1 ? 160 : 0;
                    const translateY = slot === -1 ? 40 : slot === 1 ? 60 : 0;
                    const rotateY = slot === -1 ? 25 : slot === 1 ? -25 : 0;
                    const scale = isCenter ? 1 : 0.8;
                    const zIndex = isCenter ? 30 : 20;
                    const opacity = isCenter ? 1 : 0.6;

                    return (
                        <motion.button
                            key={i} onClick={() => setActive(i)}
                            className="absolute left-1/2 top-1/2"
                            animate={{
                                x: `calc(-50% + ${translateX}px)`,
                                y: `calc(-50% + ${translateY}px)`,
                                scale, rotateY, opacity, zIndex
                            }}
                            transition={{ type: "spring", stiffness: 60, damping: 20 }}
                        >
                            <div className={`relative rounded-[2.5rem] p-2 bg-white/80 backdrop-blur-xl shadow-2xl border border-white/50 ${isCenter ? "h-[450px] w-[280px]" : "h-[250px] w-[220px]"}`}>
                                <div className="rounded-[2rem] overflow-hidden h-full w-full relative">
                                    <img src={src} alt="" className="h-full w-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                                </div>
                            </div>
                        </motion.button>
                    );
                })}
            </div>
            
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
                {images.map((_, i) => (
                    <button
                        key={i} onClick={() => setActive(i)}
                        className={`transition-all duration-300 rounded-full ${i === active ? "w-8 h-2.5 bg-brand-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]" : "w-2.5 h-2.5 bg-slate-300 hover:bg-slate-400"}`}
                    />
                ))}
            </div>
        </div>
    );
}

const FEATURE_ITEMS = [
    { title: "Dynamic Diet Engine", short: "BMI/BMR algorithms generate tailored 7-day plans instantly.", detail: "Utilizes Mifflin–St Jeor BMR modeling combined with activity levels. Our 3D visual planner allows easy substitutions keeping macros intact.", icon: <Apple size={20} /> },
    { title: "Smart Scheduling", short: "Frictionless appointments with automated reminders.", detail: "Find specialists matching your specific health needs. Integrated calendar syncs seamlessly and notifies you via push and email.", icon: <Calendar size={20} /> },
    { title: "Unified Health Vault", short: "Secure, role-based medical records in one place.", detail: "A secure digital vault where doctors log diagnoses, and nutritionists link diet plans. Only authorized medical staff have access to your keys.", icon: <ShieldCheck size={20} /> },
    { title: "Live Progress Tracking", short: "Interactive 3D charts for weight and vitals.", detail: "Log vitals seamlessly. Watch your journey unfold through interactive visualizations that motivate you and alert your care team to trends.", icon: <Activity size={20} /> },
];

function FeatureGrid() {
    const [openIndex, setOpenIndex] = useState(null);

    return (
        <ul className="grid sm:grid-cols-2 gap-6">
            {FEATURE_ITEMS.map((f, i) => {
                const isOpen = openIndex === i;
                return (
                    <motion.li 
                        key={i} layout
                        className={`glass-card rounded-[2rem] overflow-hidden transition-all duration-300 border-2 ${isOpen ? "border-brand-400 shadow-[0_10px_40px_rgba(34,197,94,0.15)]" : "border-white/50 hover:border-brand-200"}`}
                    >
                        <button
                            type="button" className="w-full text-left p-6 focus:outline-none flex gap-4"
                            onClick={() => setOpenIndex(isOpen ? null : i)}
                        >
                            <div className={`mt-1 p-3 rounded-xl transition-colors ${isOpen ? "bg-brand-500 text-white shadow-lg shadow-brand-500/40" : "bg-slate-100 text-slate-500"}`}>
                                {f.icon}
                            </div>
                            <div className="flex-1">
                                <div className="text-xl font-bold text-slate-800">{f.title}</div>
                                <div className="text-sm font-medium text-slate-500 mt-1">{f.short}</div>
                                
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div 
                                            initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                            animate={{ height: "auto", opacity: 1, marginTop: 16 }}
                                            exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                            className="text-slate-600 font-medium leading-relaxed overflow-hidden"
                                        >
                                            {f.detail}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <motion.div animate={{ rotate: isOpen ? 180 : 0 }} className="text-slate-400">
                                <ChevronRight size={24} />
                            </motion.div>
                        </button>
                    </motion.li>
                );
            })}
        </ul>
    );
}
