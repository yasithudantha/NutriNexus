import { useEffect, useState } from "react";
import api from "../../api/axios";
import Navbar from "../../components/Navbar";
import BackgroundDecor from "../../components/BackgroundDecor";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Activity, Edit3, Trash2, ShieldAlert, Search, UserCircle2, ShieldCheck, Mail, Phone } from "lucide-react";

export default function AdminUsers() {
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setErr(null);
            const { data } = await api.get("/api/users");
            setUsers(data || []);
        } catch {
            setErr("Failed to load users directory");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const updateUser = async (u) => {
        const fullName = prompt("Edit full name:", u.fullName);
        if (!fullName) return;
        try {
            const { data } = await api.put(`/api/users/${u.id}`, {
                fullName,
                age: u.age,
                gender: u.gender,
                contactInfo: u.contactInfo,
            });
            setUsers(users.map((x) => (x.id === u.id ? data : x)));
        } catch {
            alert("Failed to update user");
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm("WARNING: Delete this user? This will cascade delete all linked data. This action is irreversible.")) return;
        try {
            await api.delete(`/api/users/${id}`);
            setUsers(users.filter((u) => u.id !== id));
        } catch {
            alert("Failed to delete user");
        }
    };

    const filteredUsers = users.filter(u => 
        u.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(u.id) === searchQuery
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };
    const itemVariants = {
        hidden: { y: 10, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 60 } }
    };

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden font-sans pb-12">
            <BackgroundDecor />
            <Navbar />
            
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
                    <motion.header initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
                        <h2 className="text-4xl font-black tracking-tight text-slate-800 text-3d flex items-center gap-3">
                            User Directory <Users size={36} className="text-brand-500" />
                        </h2>
                        <p className="text-slate-500 font-medium mt-2 text-lg">Manage platform access, roles, and profiles.</p>
                    </motion.header>
                    
                    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full md:w-auto relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-500 transition-colors"><Search size={18} /></div>
                        <input 
                            type="text" 
                            placeholder="Search users by name, email, or role..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full md:w-80 glass-input pl-11 pr-4 py-3 rounded-2xl text-slate-800 font-medium focus:ring-2 focus:ring-brand-400 shadow-sm"
                        />
                    </motion.div>
                </div>

                <AnimatePresence>
                    {err && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-rose-600 bg-rose-50 border border-rose-200 p-4 rounded-2xl text-sm font-semibold mb-6">
                            <ShieldAlert size={20} /> {err}
                        </motion.div>
                    )}
                </AnimatePresence>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                            <Activity size={40} className="text-brand-500" strokeWidth={2.5} />
                        </motion.div>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-10 rounded-[2rem] text-center border-dashed border-2 border-slate-200">
                        <div className="inline-flex p-4 rounded-full bg-slate-100 text-slate-400 mb-4">
                            <Users size={32} />
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">No Users Found</h3>
                        <p className="text-slate-500 mt-2">Try adjusting your search criteria.</p>
                    </motion.div>
                ) : (
                    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-4">
                        {filteredUsers.map((u) => {
                            const isPatient = u.role === "PATIENT";
                            const isDoctor = u.role === "DOCTOR";
                            const isNutritionist = u.role === "NUTRITIONIST";
                            const isAdmin = u.role === "ADMIN";
                            
                            return (
                                <motion.div 
                                    key={u.id} variants={itemVariants} layout
                                    className="glass-card p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-all hover:shadow-md border border-slate-100/50"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className={`p-3 rounded-2xl shrink-0 border ${isPatient ? 'bg-blue-50 text-blue-600 border-blue-100' : isDoctor ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : isNutritionist ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-purple-50 text-purple-600 border-purple-100'}`}>
                                            {isAdmin ? <ShieldCheck size={24}/> : <UserCircle2 size={24}/>}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold text-slate-800 text-lg truncate">{u.fullName}</h3>
                                                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${isPatient ? 'bg-blue-100 text-blue-700' : isDoctor ? 'bg-emerald-100 text-emerald-700' : isNutritionist ? 'bg-amber-100 text-amber-700' : 'bg-purple-100 text-purple-700'}`}>
                                                    {u.role}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500">
                                                <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-100"><Mail size={12}/> {u.email}</span>
                                                <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-100">ID: {u.id}</span>
                                                {u.contactInfo && <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-100"><Phone size={12}/> {u.contactInfo}</span>}
                                                {(u.age || u.gender) && <span className="bg-white px-2 py-1 rounded border border-slate-100">{u.age || "?"}y / {u.gender || "?"}</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                                        <motion.button 
                                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                            onClick={() => updateUser(u)}
                                            className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors"
                                        >
                                            <Edit3 size={16}/> Edit
                                        </motion.button>
                                        <motion.button 
                                            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                            onClick={() => deleteUser(u.id)}
                                            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors"
                                        >
                                            <Trash2 size={16}/> Delete
                                        </motion.button>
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
