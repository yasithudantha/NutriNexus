import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem("token") || null);
    const [role, setRole] = useState(localStorage.getItem("role") || null);
    const [email, setEmail] = useState(localStorage.getItem("email") || null);
    const [needsQuestionnaire, setNeedsQuestionnaire] = useState(
        localStorage.getItem("needsQuestionnaire") === "true"
    );

    const login = ({ token, role, email, needsQuestionnaire }) => {
        setToken(token);
        setRole(role);
        setEmail(email);
        setNeedsQuestionnaire(!!needsQuestionnaire);

        localStorage.setItem("token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("email", email);
        localStorage.setItem("needsQuestionnaire", String(!!needsQuestionnaire));
    };

    const logout = () => {
        setToken(null);
        setRole(null);
        setEmail(null);
        setNeedsQuestionnaire(false);

        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("email");
        localStorage.removeItem("needsQuestionnaire");
    };

    const value = useMemo(
        () => ({ token, role, email, needsQuestionnaire, login, logout }),
        [token, role, email, needsQuestionnaire]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
