import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ allow = [], children }) {
    const { token, role } = useAuth();

    if (!token) return <Navigate to="/login" replace />;

    if (allow.length && !allow.includes(role)) {
        return <Navigate to="/login" replace />;
    }

    return children;
}
