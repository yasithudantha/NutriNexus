import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Activity, Plus, TrendingUp, HeartPulse, Droplet, Trash2, Calendar } from "lucide-react";
import {
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

export default function ProgressPage() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const res = await api.get("/api/progress");
            setRecords(res.data || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const delRecord = async (id) => {
        try {
            await api.delete(`/api/progress/${id}`);
            fetchRecords();
        } catch (e) {
            console.error(e);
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
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                            Health Progress <TrendingUp size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Interactive 3D tracking of your vitals and measurements.</p>
                    </motion.div>
                    
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <Link to="/patient/progress/new" className="glass-button bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-brand-500/30 flex items-center gap-2">
                            <Plus size={20} /> Log Vitals
                        </Link>
                    </motion.div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
                        
                        {/* Interactive Chart Panel */}
                        {records.length > 0 ? (
                            <motion.div variants={itemVariants} className="glass-panel p-6 sm:p-8 rounded-[2rem] depth-2 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-400/10 rounded-full blur-3xl" />
                                <div className="flex items-center gap-3 mb-6 relative z-10">
                                    <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600 shadow-sm border border-slate-200">
                                        <Activity size={22} />
                                    </div>
                                    <h3 className="font-bold text-slate-800 text-xl tracking-tight">Trends & Analytics</h3>
                                </div>
                                
                                <div className="w-full h-[400px] relative z-10">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={records.slice().reverse()} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                            <XAxis dataKey="dateRecorded" tickFormatter={(t) => new Date(t).toLocaleDateString()} stroke="#94a3b8" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                                            <YAxis yAxisId="left" stroke="#94a3b8" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                                            <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', backdropFilter: 'blur(10px)' }}
                                                labelStyle={{ fontWeight: 'bold', color: '#1e293b', marginBottom: '4px' }}
                                            />
                                            <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                                            
                                            <Line yAxisId="left" type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} name="Weight (kg)" dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                                            <Line yAxisId="right" type="monotone" dataKey="bloodSugar" stroke="#3b82f6" strokeWidth={3} name="Blood Sugar" dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div variants={itemVariants} className="glass-panel p-10 rounded-[2rem] text-center">
                                <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                                    <Activity size={32} />
                                </div>
                                <h3 className="font-bold text-slate-800 text-lg">No Data Available</h3>
                                <p className="text-slate-500 mt-2">Log your first vitals to see interactive 3D charts.</p>
                            </motion.div>
                        )}

                        {/* History Grid */}
                        <motion.div variants={itemVariants} className="mt-8">
                            <h3 className="font-bold text-slate-800 text-xl tracking-tight mb-4 flex items-center gap-2">
                                <Calendar size={20} className="text-brand-500" /> Log History
                            </h3>
                            
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {records.map((r) => (
                                    <motion.div whileHover={{ y: -5 }} key={r.id} className="glass-card p-5 rounded-2xl flex flex-col justify-between border-t border-white relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-slate-100 to-transparent rounded-full -mr-10 -mt-10 opacity-50 transition-transform group-hover:scale-150 duration-700" />
                                        
                                        <div className="flex justify-between items-start mb-4 relative z-10">
                                            <div className="text-sm font-bold text-slate-500">
                                                {new Date(r.dateRecorded).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <button onClick={() => delRecord(r.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                        
                                        <div className="space-y-3 relative z-10">
                                            {r.weight && (
                                                <div className="flex items-center gap-3">
                                                    <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600"><TrendingUp size={16}/></div>
                                                    <div>
                                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Weight</div>
                                                        <div className="font-bold text-slate-800">{r.weight} <span className="text-xs font-semibold text-slate-500">kg</span></div>
                                                    </div>
                                                </div>
                                            )}
                                            {r.bloodPressure && (
                                                <div className="flex items-center gap-3">
                                                    <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><HeartPulse size={16}/></div>
                                                    <div>
                                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Blood Pressure</div>
                                                        <div className="font-bold text-slate-800">{r.bloodPressure}</div>
                                                    </div>
                                                </div>
                                            )}
                                            {r.bloodSugar && (
                                                <div className="flex items-center gap-3">
                                                    <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600"><Droplet size={16}/></div>
                                                    <div>
                                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">Blood Sugar</div>
                                                        <div className="font-bold text-slate-800">{r.bloodSugar} <span className="text-xs font-semibold text-slate-500">mg/dL</span></div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                        
                    </motion.div>
                )}
            </main>
        </div>
    );
}
