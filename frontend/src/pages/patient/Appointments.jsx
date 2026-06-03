import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, UserCircle, FileText, Activity, AlertCircle, Trash2, CheckCircle2 } from "lucide-react";

export default function Appointments() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState({
        doctorId: "",
        appointmentDateTime: "",
        notes: "",
    });
    const [booking, setBooking] = useState(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setErr(null);

            try {
                const ra = await api.get("/api/appointments");
                setAppointments(ra.data || []);
            } catch {
                setErr("Failed to load appointments");
                setAppointments([]);
            }

            try {
                const rd = await api.get("/api/users/doctors");
                setDoctors(rd.data || []);
            } catch {
                setErr("Failed to load doctors");
                setDoctors([]);
            }

            setLoading(false);
        })();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const bookAppointment = async (e) => {
        e.preventDefault();
        setBooking(true);
        try {
            setErr(null);
            const { data } = await api.post("/api/appointments", form);
            setAppointments([data, ...appointments]);
            setForm({ doctorId: "", appointmentDateTime: "", notes: "" });
        } catch (e) {
            setErr(e?.response?.data || "Failed to book appointment");
        } finally {
            setBooking(false);
        }
    };

    const cancelAppointment = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
        try {
            const { data } = await api.put(`/api/appointments/${id}/cancel`);
            setAppointments(
                appointments.map((a) =>
                    a.id === id ? { ...a, status: data.status } : a
                )
            );
        } catch (e) {
            alert(e?.response?.data || "Failed to cancel");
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
            
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <motion.header 
                    initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                    className="mb-8"
                >
                    <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                        Appointments <Calendar size={36} className="text-brand-500" />
                    </h2>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Manage your consultations and schedule new ones.</p>
                </motion.header>

                <AnimatePresence>
                    {err && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-sm font-semibold mb-6">
                            <AlertCircle size={20} /> {err}
                        </motion.div>
                    )}
                </AnimatePresence>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-8">
                        
                        {/* Book Appointment Form (Left Column) */}
                        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="lg:col-span-1">
                            <div className="glass-panel p-6 rounded-[2rem] depth-2 sticky top-28 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-400/20 rounded-full blur-2xl" />
                                
                                <h3 className="font-bold text-slate-800 text-xl tracking-tight mb-6 relative z-10 flex items-center gap-2">
                                    <span className="p-2 bg-brand-100 text-brand-600 rounded-xl"><Calendar size={18}/></span> Book New
                                </h3>
                                
                                <form onSubmit={bookAppointment} className="space-y-4 relative z-10">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Select Specialist</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                                <UserCircle size={18} />
                                            </div>
                                            <select
                                                name="doctorId" value={form.doctorId} onChange={handleChange} required
                                                className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium appearance-none focus:ring-2 focus:ring-brand-400"
                                            >
                                                <option value="">Choose a doctor...</option>
                                                {doctors.map((d) => (
                                                    <option key={d.id} value={d.id}>{d.fullName}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Date & Time</label>
                                        <div className="relative group">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                                <Calendar size={18} />
                                            </div>
                                            <input
                                                type="datetime-local" name="appointmentDateTime" value={form.appointmentDateTime} onChange={handleChange} required
                                                className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Notes (Optional)</label>
                                        <div className="relative group">
                                            <div className="absolute top-3 left-0 pl-4 pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors">
                                                <FileText size={18} />
                                            </div>
                                            <textarea
                                                name="notes" placeholder="Reason for visit..." value={form.notes} onChange={handleChange} rows="3"
                                                className="w-full glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium resize-none focus:ring-2 focus:ring-brand-400"
                                            />
                                        </div>
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                        type="submit" disabled={booking}
                                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white py-3.5 rounded-2xl font-bold shadow-[0_8px_20px_rgba(34,197,94,0.3)] disabled:opacity-70 mt-2"
                                    >
                                        {booking ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><Activity size={20} /></motion.div> : "Confirm Booking"}
                                    </motion.button>
                                </form>
                            </div>
                        </motion.div>

                        {/* Appointments List (Right Column) */}
                        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="lg:col-span-2 space-y-4">
                            {appointments.length === 0 ? (
                                <div className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                                    <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                                        <Calendar size={32} />
                                    </div>
                                    <h3 className="font-bold text-slate-800 text-lg">No Appointments</h3>
                                    <p className="text-slate-500 mt-2">You don't have any appointments scheduled.</p>
                                </div>
                            ) : (
                                appointments.map((a) => {
                                    const isConfirmed = a.status === 'CONFIRMED';
                                    const isScheduled = a.status === 'SCHEDULED';
                                    const isCancelled = a.status === 'CANCELLED';
                                    
                                    return (
                                        <motion.div variants={itemVariants} key={a.id} className={`glass-card p-5 sm:p-6 rounded-2xl border-l-4 relative overflow-hidden group ${isConfirmed ? 'border-l-emerald-500' : isScheduled ? 'border-l-blue-500' : 'border-l-rose-500'}`}>
                                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                                <div>
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest ${isConfirmed ? 'bg-emerald-100 text-emerald-700' : isScheduled ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'}`}>
                                                            {a.status}
                                                        </span>
                                                        <span className="text-sm font-bold text-slate-500 flex items-center gap-1.5">
                                                            <Calendar size={14} />
                                                            {new Date(a.appointmentDateTime).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <div className="text-lg font-bold text-slate-800">{a.doctorName || "Doctor Consultation"}</div>
                                                    {a.notes && (
                                                        <div className="mt-2 text-sm text-slate-600 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100/50">
                                                            <span className="font-semibold text-slate-500">Notes:</span> {a.notes}
                                                        </div>
                                                    )}
                                                </div>
                                                
                                                {isScheduled && (
                                                    <motion.button
                                                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                        onClick={() => cancelAppointment(a.id)}
                                                        className="text-rose-500 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-colors shrink-0"
                                                    >
                                                        <Trash2 size={16} /> Cancel
                                                    </motion.button>
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                })
                            )}
                        </motion.div>
                    </div>
                )}
            </main>
        </div>
    );
}
