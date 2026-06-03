import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Progress() {
    const [progress, setProgress] = useState([]);
    const [form, setForm] = useState({ weight: "", bloodPressure: "", bloodSugar: "" });
    const [error, setError] = useState(null);

    // Fetch progress history
    const loadProgress = async () => {
        try {
            const { data } = await api.get("/api/progress");
            setProgress(data);
        } catch (e) {
            setError("Failed to load progress");
        }
    };

    useEffect(() => {
        loadProgress();
    }, []);

    // Handle form submit
    const addProgress = async (e) => {
        e.preventDefault();
        try {
            await api.post("/api/progress", form);
            setForm({ weight: "", bloodPressure: "", bloodSugar: "" });
            loadProgress();
        } catch (e) {
            setError("Failed to add progress");
        }
    };

    // Delete progress entry
    const deleteProgress = async (id) => {
        try {
            await api.delete(`/api/progress/${id}`);
            loadProgress();
        } catch (e) {
            setError("Failed to delete progress");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-50 to-brand-100 p-8">
            <div className="max-w-3xl mx-auto bg-white shadow-xl rounded-2xl p-6">
                <h2 className="text-2xl font-bold text-brand-700 mb-4">📊 Track Your Progress</h2>

                {error && <div className="text-red-600 mb-4">{error}</div>}

                {/* Form */}
                <form onSubmit={addProgress} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <input
                        type="number"
                        step="0.1"
                        placeholder="Weight (kg)"
                        className="border rounded-xl px-3 py-2"
                        value={form.weight}
                        onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Blood Pressure"
                        className="border rounded-xl px-3 py-2"
                        value={form.bloodPressure}
                        onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                    />
                    <input
                        type="number"
                        step="0.1"
                        placeholder="Blood Sugar"
                        className="border rounded-xl px-3 py-2"
                        value={form.bloodSugar}
                        onChange={(e) => setForm({ ...form, bloodSugar: e.target.value })}
                    />
                    <button
                        type="submit"
                        className="md:col-span-3 bg-brand-500 hover:bg-brand-600 text-white py-2 rounded-xl"
                    >
                        Add Progress
                    </button>
                </form>

                {/* Progress List */}
                <div className="space-y-3">
                    {progress.length === 0 ? (
                        <p className="text-gray-500">No progress tracked yet.</p>
                    ) : (
                        progress.map((p) => (
                            <div
                                key={p.id}
                                className="flex justify-between items-center border rounded-xl p-3 shadow-sm"
                            >
                                <div>
                                    <p className="text-sm text-gray-600">
                                        {new Date(p.dateRecorded).toLocaleString()}
                                    </p>
                                    <p>
                                        <strong>Weight:</strong> {p.weight || "—"} kg |{" "}
                                        <strong>BP:</strong> {p.bloodPressure || "—"} |{" "}
                                        <strong>Sugar:</strong> {p.bloodSugar || "—"}
                                    </p>
                                </div>
                                <button
                                    onClick={() => deleteProgress(p.id)}
                                    className="text-red-600 hover:underline"
                                >
                                    Delete
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
