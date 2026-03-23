"use client";

import { motion } from "framer-motion";

export function SplashScreen() {
    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="relative w-32 h-32 md:w-40 md:h-40"
            >
                <img
                    src="/assets/brand/logo.png"
                    alt="Logo"
                    className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(45,190,158,0.3)]"
                />
            </motion.div>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="mt-6 flex gap-1"
            >
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="w-2 h-2 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                    />
                ))}
            </motion.div>
        </div>
    );
}
