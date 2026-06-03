import { Routes, Route, Navigate } from "react-router-dom";

// auth
import Login from "./pages/Login";
import Register from "./pages/Register";

// shared / patient
import Questionnaire from "./pages/Questionnaire";
import PatientDashboard from "./pages/patient/Dashboard";
import ProgressPage from "./pages/patient/ProgressPage";
import ProgressForm from "./pages/patient/ProgressForm";
import Appointments from "./pages/patient/Appointments";
import DietPlans from "./pages/patient/DietPlans";
import Notifications from "./pages/patient/Notifications";
import PatientMedicalRecords from "./pages/patient/MedicalRecords";

// doctor
import DoctorDashboard from "./pages/doctor/Dashboard";
import DoctorAppointments from "./pages/doctor/Appointments";
import DoctorRecords from "./pages/doctor/DoctorRecords";
import DoctorNotifications from "./pages/doctor/Notifications";


// nutritionist
import NutritionistDashboard from "./pages/nutritionist/Dashboard";
import NutritionistDietPlans from "./pages/nutritionist/DietPlans";
import NutritionistPatients from "./pages/nutritionist/Patients";
import NutritionistNotifications from "./pages/nutritionist/Notifications";


// admin
import AdminDashboard from "./pages/admin/Dashboard";
import AdminRegistrations from "./pages/admin/Registrations";
import AdminNotifications from "./pages/admin/Notifications";
import AdminUsers from "./pages/admin/Users";
import AdminMedicalRecords from "./pages/admin/MedicalRecords";
import AdminDietPlans from "./pages/admin/DietPlans";

// public landing
import Landing from "./pages/Landing";

import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
    return (
        <Routes>
            {/* PUBLIC */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* PATIENT */}
            <Route
                path="/onboarding/questionnaire"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <Questionnaire />
                    </ProtectedRoute>
                }
            />
            {/* keep this second path only if you really want both URLs */}
            <Route
                path="/patient/questionnaire"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <Questionnaire />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/dashboard"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <PatientDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/progress"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <ProgressPage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/progress/new"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <ProgressForm />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/appointments"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <Appointments />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/diet-plans"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <DietPlans />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/notifications"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <Notifications />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/patient/medical-records"
                element={
                    <ProtectedRoute allow={["PATIENT"]}>
                        <PatientMedicalRecords />
                    </ProtectedRoute>
                }
            />

            {/* DOCTOR */}
            <Route
                path="/doctor/dashboard"
                element={
                    <ProtectedRoute allow={["DOCTOR"]}>
                        <DoctorDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/doctor/appointments"
                element={
                    <ProtectedRoute allow={["DOCTOR"]}>
                        <DoctorAppointments />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/doctor/records"
                element={
                    <ProtectedRoute allow={["DOCTOR"]}>
                        <DoctorRecords />
                    </ProtectedRoute>
                }
            />
            {/* ⬅️ NEW: doctor notifications route (protected) */}
            <Route
                path="/doctor/notifications"
                element={
                    <ProtectedRoute allow={["DOCTOR"]}>
                        <DoctorNotifications />
                    </ProtectedRoute>
                }
            />
            {/* NUTRITIONIST */}
            <Route
                path="/nutritionist/dashboard"
                element={
                    <ProtectedRoute allow={["NUTRITIONIST"]}>
                        <NutritionistDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/nutritionist/diet-plans"
                element={
                    <ProtectedRoute allow={["NUTRITIONIST"]}>
                        <NutritionistDietPlans />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/nutritionist/patients"
                element={
                    <ProtectedRoute allow={["NUTRITIONIST"]}>
                        <NutritionistPatients />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/nutritionist/notifications"
                element={
                    <ProtectedRoute allow={["NUTRITIONIST"]}>
                        <NutritionistNotifications />
                    </ProtectedRoute>
                }
            />
            
            {/* ADMIN */}
            <Route
                path="/admin/dashboard"
                element={
                    <ProtectedRoute allow={["ADMIN"]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/registrations"
                element={
                    <ProtectedRoute allow={["ADMIN"]}>
                        <AdminRegistrations />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/notifications"
                element={
                    <ProtectedRoute allow={["ADMIN"]}>
                        <AdminNotifications />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/users"
                element={
                    <ProtectedRoute allow={["ADMIN"]}>
                        <AdminUsers />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/records"
                element={
                    <ProtectedRoute allow={["ADMIN"]}>
                        <AdminMedicalRecords />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/diet-plans"
                element={
                    <ProtectedRoute allow={["ADMIN"]}>
                        <AdminDietPlans />
                    </ProtectedRoute>
                }
            />

            {/* CATCH-ALL → back to landing */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

