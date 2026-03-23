"use client";

import { useState } from "react";
import { BookOpen, Moon, DollarSign, CalendarCheck } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function RamadanGoals() {
    // Goals state - ideal to persist in localStorage or DB
    const [goals, setGoals] = useState([
        { id: 'khatma', label: 'ختم القرآن', target: 1, current: 0, unit: 'ختمة', icon: BookOpen, color: 'text-emerald-500 bg-emerald-500/10' },
        { id: 'taraweeh', label: 'صلاة التراويح', target: 30, current: 0, unit: 'يوم', icon: Moon, color: 'text-indigo-500 bg-indigo-500/10' },
        { id: 'fasting', label: 'صيام كامل', target: 30, current: 0, unit: 'يوم', icon: CalendarCheck, color: 'text-orange-500 bg-orange-500/10' },
        { id: 'sadaqa', label: 'الصدقات', target: 1000, current: 0, unit: 'درهم', icon: DollarSign, color: 'text-yellow-500 bg-yellow-500/10' },
    ]);

    const updateGoal = (id: string, increment: number) => {
        setGoals(prev => prev.map(g => {
            if (g.id === id) {
                const newCurrent = Math.max(0, g.current + increment);
                return { ...g, current: newCurrent };
            }
            return g;
        }));
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goals.map((goal, index) => {
                const percentage = Math.min(100, Math.round((goal.current / goal.target) * 100));

                return (
                    <motion.div
                        key={goal.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className={cn("p-2 rounded-lg", goal.color)}>
                                    <goal.icon size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">{goal.label}</h3>
                                    <div className="text-xs text-muted-foreground">الهدف: {goal.target} {goal.unit}</div>
                                </div>
                            </div>
                            <div className="text-2xl font-black font-number text-primary">
                                {percentage}%
                            </div>
                        </div>

                        <Progress value={percentage} className="h-2.5 mb-4" />

                        <div className="flex items-center justify-between">
                            <div className="text-sm font-medium">
                                تم إنجاز: <span className="font-bold">{goal.current}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => updateGoal(goal.id, -1)}
                                    className="w-8 h-8 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center font-bold text-lg transition-colors"
                                >
                                    -
                                </button>
                                <button
                                    onClick={() => updateGoal(goal.id, 1)}
                                    className="w-8 h-8 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center font-bold text-lg transition-colors"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
