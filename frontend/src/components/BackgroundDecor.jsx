// src/components/BackgroundDecor.jsx
import { motion } from "framer-motion";

export default function BackgroundDecor() {
    return (
        <div aria-hidden className="fixed inset-0 -z-50 overflow-hidden bg-slate-50">
            {/* Animated Gradient Mesh Base */}
            <div className="absolute inset-0 gradient-mesh opacity-40 mix-blend-multiply" />
            
            {/* Floating 3D Orbs */}
            <motion.div 
                className="absolute -top-32 -right-32 h-[40rem] w-[40rem] rounded-full bg-brand-300/40 blur-[120px]"
                animate={{
                    x: [0, -50, 0],
                    y: [0, 50, 0],
                    scale: [1, 1.1, 1]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
            
            <motion.div 
                className="absolute -bottom-40 -left-40 h-[45rem] w-[45rem] rounded-full bg-accent-300/30 blur-[130px]"
                animate={{
                    x: [0, 60, 0],
                    y: [0, -40, 0],
                    scale: [1, 1.2, 1]
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.div 
                className="absolute top-1/2 left-1/4 h-[30rem] w-[30rem] rounded-full bg-blue-300/20 blur-[100px]"
                animate={{
                    x: [0, 100, 0],
                    y: [0, 100, 0]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Subtle Grid Pattern Overlay */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMTAwTTEwMCAwIiBzdHJva2U9InJnYmEoMCwwLDAsMC4wMikiIHN0cm9rZS13aWR0aD0iMSIvPgo8L3N2Zz4=')] opacity-50" />
            
            {/* Optional glowing noise texture could go here */}
        </div>
    );
}
