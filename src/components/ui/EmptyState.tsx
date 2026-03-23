"use client";

import { motion } from "framer-motion";
import { Plus, LucideIcon, Sparkles } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    actionHref?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    actionHref
}: EmptyStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-dashed border-border/50 bg-card/30 backdrop-blur-sm"
        >
            <div className="w-20 h-20 rounded-full bg-secondary/50 flex items-center justify-center mb-6 relative">
                <Icon className="w-10 h-10 text-muted-foreground/50" />
                <Sparkles className="w-5 h-5 text-yellow-500/30 absolute -top-1 -right-1" />
            </div>

            <h3 className="text-xl font-bold mb-2 tracking-tight">{title}</h3>
            <p className="text-muted-foreground text-sm max-w-xs mb-8 leading-relaxed">
                {description}
            </p>

            {actionHref && actionLabel && (
                <Link
                    href={actionHref}
                    className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/10"
                >
                    <Plus size={18} />
                    {actionLabel}
                </Link>
            )}
        </motion.div>
    );
}
