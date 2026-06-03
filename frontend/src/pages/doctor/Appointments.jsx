import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, UserCircle2, CheckCircle2, Trash2, Edit3, Save, Activity, AlertCircle, Clock } from "lucide-react";

export default function DoctorAppointments() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [noteEdit, setNoteEdit] = useState({});
    const [isSaving, setIsSaving] = useState(null); // track saving state by id

    useEffect(() => {
        (async () => {
            try {
                setErr(null);
                setLoading(true);
                const { data } = await api.get("/api/appointments/doctor/my");
                setAppointments(data || []);
            } catch (e) {
                setErr("Failed to load appointments");
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const completeAppointment = async (id) => {
        if (!window.confirm("Mark this appointment as completed?")) return;
        try {
            const { data } = await api.put(`/api/appointments/${id}/complete`);
            setAppointments((apps) =>
                apps.map((a) => (a.id === id ? { ...a, status: data.status } : a))
            );
        } catch {
            alert("Failed to complete appointment");
        }
    };

    const cancelAppointment = async (id) => {
        if (!window.confirm("Cancel this appointment?")) return;
        try {
            const { data } = await api.put(`/api/appointments/${id}/cancel-by-doctor`);
            setAppointments((apps) =>
                apps.map((a) => (a.id === id ? { ...a, status: data.status } : a))
            );
        } catch {
            alert("Failed to cancel appointment");
        }
    };

    const saveNotes = async (id) => {
        try {
            setIsSaving(id);
            const note = noteEdit[id] || "";
            const { data } = await api.put(`/api/appointments/${id}/notes`, {
                notes: note,
            });
            setAppointments((apps) =>
                apps.map((a) => (a.id === id ? { ...a, notes: data.notes } : a))
            );
            // Optionally clear edit state after save, or leave it populated
        } catch {
            alert("Failed to save notes");
        } finally {
            setIsSaving(null);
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
                    className="mb-8 flex items-center justify-between"
                >
                    <div>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                            Patient Appointments <Calendar size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Manage scheduling and add session notes.</p>
                    </div>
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
                ) : appointments.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Calendar size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Appointments</h3>
                        <p className="text-slate-500 mt-2">There are currently no appointments in your queue.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                        {appointments.map((a) => {
                            const isScheduled = a.status === 'SCHEDULED';
                            const isCompleted = a.status === 'COMPLETED';
                            
                            return (
                                <motion.div variants={itemVariants} key={a.id} className="glass-panel p-6 sm:p-8 rounded-[2rem] depth-2 relative overflow-hidden group">
                                    <div className={`absolute top-0 left-0 w-2 h-full ${isScheduled ? 'bg-amber-400' : isCompleted ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                    
                                    <div className="flex flex-col md:flex-row gap-6 relative z-10">
                                        
                                        {/* Info Section */}
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-center gap-3">
                                                <span className={`text-[10px] font-black px-3 py-1.5 rounded-md uppercase tracking-widest ${isScheduled ? 'bg-amber-100 text-amber-700' : isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                                    {a.status}
                                                </span>
                                                <div className="text-sm font-bold text-slate-500 flex items-center gap-1.5 bg-white/60 px-3 py-1.5 rounded-md border border-slate-200">
                                                    <Clock size={14} className="text-slate-400" />
                                                    {new Date(a.appointmentDateTime).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-center gap-3">
                                                <div className="p-3 bg-gradient-to-br from-brand-100 to-brand-50 rounded-xl text-brand-600 border border-brand-100 shadow-sm">
                                                    <UserCircle2 size={24} />
                                                </div>
                                                <div>
                                                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Patient Details</div>
                                                    <h3 className="text-xl font-bold text-slate-800">Patient #{a.patientId}</h3>
                                                </div>
                                            </div>
                                            
                                            <div className="bg-white/60 p-4 rounded-xl border border-slate-100">
                                                <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1"><Edit3 size={14} /> Consultation Notes</div>
                                                {a.notes && noteEdit[a.id] === undefined ? (
                                                    <p className="text-slate-700 font-medium text-sm">{a.notes}</p>
                                                ) : null}
                                                <div className="mt-2 flex gap-2">
                                                    <textarea
                                                        placeholder="Add / update session notes..."
                                                        className="flex-1 glass-input rounded-xl px-4 py-3 text-sm resize-none focus:ring-2 focus:ring-brand-400 text-slate-700 font-medium"
                                                        rows={2}
                                                        value={noteEdit[a.id] ?? a.notes ?? ""}
                                                        onChange={(e) => setNoteEdit((prev) => ({ ...prev, [a.id]: e.target.value }))}
                                                    />
                                                    <button
                                                        onClick={() => saveNotes(a.id)}
                                                        disabled={isSaving === a.id}
                                                        className="self-end p-3 bg-brand-50 text-brand-600 hover:bg-brand-100 hover:text-brand-700 rounded-xl font-bold transition-colors disabled:opacity-50"
                                                        title="Save Notes"
                                                    >
                                                        {isSaving === a.id ? <Activity size={20} className="animate-spin" /> : <Save size={20} />}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions Section */}
                                        <div className="w-full md:w-48 flex flex-col justify-end gap-3 shrink-0 border-t md:border-t-0 md:border-l border-slate-200/60 pt-4 md:pt-0 md:pl-6">
                                            {isScheduled ? (
                                                <>
                                                    <motion.button
                                                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                                        onClick={() => completeAppointment(a.id)}
                                                        className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold shadow-md shadow-emerald-500/20 transition-colors"
                                                    >
                                                        <CheckCircle2 size={18} /> Complete
                                                    </motion.button>
                                                    <motion.button
                                                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                                        onClick={() => cancelAppointment(a.id)}
                                                        className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 py-3 rounded-xl font-bold transition-colors"
                                                    >
                                                        <Trash2 size={18} /> Cancel
                                                    </motion.button>
                                                </>
                                            ) : (
                                                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 p-4 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                                                    <CheckCircle2 size={24} className={isCompleted ? "text-emerald-400" : "text-slate-300"} />
                                                    <span className="text-xs font-bold uppercase tracking-wide text-center">Session Closed</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                )}
            </main>
        </div>
    );
}
