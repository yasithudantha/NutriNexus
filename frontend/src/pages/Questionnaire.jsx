import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";
import { User, Activity, Scale, ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, HeartPulse, Target, Coffee, Moon } from "lucide-react";
import BackgroundDecor from "../components/BackgroundDecor";

export default function Questionnaire() {
    const nav = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [form, setForm] = useState({
        name: "",
        age: "",
        gender: "Male",
        height: "",
        weight: "",
        chronicConditions: "",
        smokingDrinking: "",
        dietType: "Balanced",
        goal: "Maintain weight",
        targetWeight: "",
        timeline: "3 months",
        wakeupTime: "",
        sleepTime: "",
    });

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const nextStep = () => setStep((s) => s + 1);
    const prevStep = () => setStep((s) => s - 1);

    const validateRequired = () => {
        if (!form.name?.trim()) return "Name is required.";
        if (!form.age?.toString().trim()) return "Age is required.";
        if (!form.gender?.trim()) return "Gender is required.";
        if (!form.height?.toString().trim()) return "Height is required.";
        if (!form.weight?.toString().trim()) return "Weight is required.";
        if (!form.dietType?.trim()) return "Diet type is required.";
        if (!form.goal?.trim()) return "Goal is required.";
        if (!form.timeline?.trim()) return "Timeline is required.";

        const ageNum = Number(form.age);
        const hNum = Number(form.height);
        const wNum = Number(form.weight);
        if (Number.isNaN(ageNum) || ageNum <= 0) return "Age must be a positive number.";
        if (Number.isNaN(hNum) || hNum <= 0) return "Height must be a positive number.";
        if (Number.isNaN(wNum) || wNum <= 0) return "Weight must be a positive number.";
        if (form.targetWeight && (Number.isNaN(Number(form.targetWeight)) || Number(form.targetWeight) <= 0)) {
            return "Target weight must be a positive number.";
        }
        return null;
    };

    const submit = async () => {
        const v = validateRequired();
        if (v) {
            setError(v);
            return;
        }

        setLoading(true);
        setError(null);

        const payload = {
            name: form.name.trim(),
            age: String(form.age).trim(),
            gender: form.gender,
            height: String(form.height).trim(),
            weight: String(form.weight).trim(),
            dietType: form.dietType.trim(),
            goal: form.goal.trim(),
            timeline: form.timeline.trim(),
        };

        if (form.chronicConditions?.trim()) payload.chronicConditions = form.chronicConditions.trim();
        if (form.smokingDrinking?.trim()) payload.smokingDrinking = form.smokingDrinking.trim();
        if (form.targetWeight?.toString().trim()) payload.targetWeight = String(form.targetWeight).trim();
        if (form.wakeupTime?.trim()) payload.wakeupTime = form.wakeupTime.trim(); 
        if (form.sleepTime?.trim()) payload.sleepTime = form.sleepTime.trim();   

        try {
            await api.post("/api/questionnaire", payload);
            nav("/patient/dashboard", { replace: true });
        } catch (e) {
            setError(e?.response?.data || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const variants = {
        enter: (direction) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction) => ({ zIndex: 0, x: direction < 0 ? 50 : -50, opacity: 0 })
    };

    return (
        <div className="min-h-screen relative overflow-hidden bg-slate-50 flex items-center justify-center p-6">
            <BackgroundDecor />
            
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
                className="w-full max-w-2xl glass-panel rounded-[2.5rem] p-8 sm:p-12 depth-3 relative z-10"
            >
                <div className="mb-8 text-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="inline-block mb-3">
                        <Activity size={36} className="text-brand-500" strokeWidth={2.5} />
                    </motion.div>
                    <h2 className="text-3xl font-black text-slate-800 text-3d tracking-tight">Health Profile Setup</h2>
                    <p className="text-slate-500 font-medium mt-1">Step {step} of 4: Help us customize your 3D health journey.</p>
                    
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-200/50 rounded-full mt-6 overflow-hidden backdrop-blur-sm">
                        <motion.div 
                            className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${(step / 4) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {error && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-xl text-sm font-semibold mb-6">
                            <AlertCircle size={18} /> {error}
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="relative min-h-[300px]">
                    <AnimatePresence mode="wait" custom={1}>
                        {step === 1 && (
                            <motion.div key="step1" custom={1} variants={variants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="space-y-5">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><User size={20} /></div>
                                        <input name="name" className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="John Doe" value={form.name} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Age</label>
                                        <input name="age" type="number" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="Years" value={form.age} onChange={handleChange} min={1} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Gender</label>
                                        <select name="gender" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium appearance-none" value={form.gender} onChange={handleChange}>
                                            <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex justify-end pt-4">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={nextStep} className="flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg">
                                        Next <ChevronRight size={18} />
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div key="step2" custom={1} variants={variants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Height (cm)</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><Scale size={20} /></div>
                                            <input name="height" type="number" className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="175" value={form.height} onChange={handleChange} min={1} step="0.1" />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Weight (kg)</label>
                                        <input name="weight" type="number" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="70" value={form.weight} onChange={handleChange} min={1} step="0.1" />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Target Weight (kg) <span className="text-slate-400 font-normal">(Optional)</span></label>
                                    <input name="targetWeight" type="number" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="Goal weight" value={form.targetWeight} onChange={handleChange} min={1} step="0.1" />
                                </div>
                                <div className="flex justify-between pt-4">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={prevStep} className="flex items-center gap-2 bg-slate-200/50 text-slate-700 px-6 py-3 rounded-2xl font-bold hover:bg-slate-200">
                                        <ChevronLeft size={18} /> Back
                                    </motion.button>
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={nextStep} className="flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg">
                                        Next <ChevronRight size={18} />
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div key="step3" custom={1} variants={variants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="space-y-5">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Chronic Conditions <span className="text-slate-400 font-normal">(Optional)</span></label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><HeartPulse size={20} /></div>
                                        <input name="chronicConditions" className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="E.g., Diabetes, Hypertension" value={form.chronicConditions} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Smoking/Drinking <span className="text-slate-400 font-normal">(Optional)</span></label>
                                    <input name="smokingDrinking" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium" placeholder="E.g., Occasional drinker" value={form.smokingDrinking} onChange={handleChange} />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Diet Type Preference</label>
                                    <select name="dietType" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium appearance-none" value={form.dietType} onChange={handleChange}>
                                        <option>Balanced</option><option>Vegetarian</option><option>Vegan</option><option>Keto</option><option>Low Carb</option>
                                    </select>
                                </div>
                                <div className="flex justify-between pt-4">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={prevStep} className="flex items-center gap-2 bg-slate-200/50 text-slate-700 px-6 py-3 rounded-2xl font-bold hover:bg-slate-200">
                                        <ChevronLeft size={18} /> Back
                                    </motion.button>
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={nextStep} className="flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg">
                                        Next <ChevronRight size={18} />
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}

                        {step === 4 && (
                            <motion.div key="step4" custom={1} variants={variants} initial="enter" animate="center" exit="exit" transition={{ type: "spring", stiffness: 300, damping: 30 }} className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Primary Goal</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><Target size={20} /></div>
                                            <select name="goal" className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium appearance-none" value={form.goal} onChange={handleChange}>
                                                <option>Lose weight</option><option>Gain weight</option><option>Maintain weight</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Timeline</label>
                                        <input type="text" name="timeline" placeholder="e.g. 3 months" className="w-full glass-input px-4 py-3.5 rounded-2xl text-slate-800 font-medium" value={form.timeline} onChange={handleChange} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Wake up Time</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><Coffee size={18} /></div>
                                            <input type="time" name="wakeupTime" className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium" value={form.wakeupTime} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Sleep Time</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400"><Moon size={18} /></div>
                                            <input type="time" name="sleepTime" className="w-full glass-input pl-11 pr-4 py-3.5 rounded-2xl text-slate-800 font-medium" value={form.sleepTime} onChange={handleChange} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-between pt-4">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={prevStep} className="flex items-center gap-2 bg-slate-200/50 text-slate-700 px-6 py-3 rounded-2xl font-bold hover:bg-slate-200">
                                        <ChevronLeft size={18} /> Back
                                    </motion.button>
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={submit} disabled={loading} className="flex items-center gap-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-accent-500/30 disabled:opacity-70">
                                        {loading ? "Saving..." : <><CheckCircle2 size={18} /> Finish Setup</>}
                                    </motion.button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
