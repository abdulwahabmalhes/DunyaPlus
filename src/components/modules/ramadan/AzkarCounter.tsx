"use client";

import { useRamadan } from "@/hooks";
import { useState } from "react";
import { Sunrise, Sunset, Coffee, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export function AzkarCounter() {
    const { dailyLogs, updateDailyLog, getRamadanDay } = useRamadan();
    const currentDay = getRamadanDay(new Date());
    const dateStr = new Date().toISOString().split('T')[0];

    const todayLog = dailyLogs.find(l => l.ramadanDay === currentDay);
    const [tasbih, setTasbih] = useState(todayLog?.tasbihCount || 0);

    const handleCheck = async (key: 'morningAzkar' | 'eveningAzkar' | 'preFtarDua') => {
        await updateDailyLog(currentDay, dateStr, {
            [key]: !todayLog?.[key]
        });
    };

    const handleTasbih = async (add: number) => {
        const newVal = tasbih + add;
        setTasbih(newVal);
        // Debounce actual save in real app, here simple
        // We'll save on "onBlur" or check out effect, or just eager save
        await updateDailyLog(currentDay, dateStr, {
            tasbihCount: newVal
        });
    };

    const tasks = [
        { key: 'morningAzkar', label: 'أذكار الصباح', icon: Sunrise, color: 'text-orange-500' },
        { key: 'eveningAzkar', label: 'أذكار المساء', icon: Sunset, color: 'text-indigo-500' },
        { key: 'preFtarDua', label: 'دعاء قبل الإفطار', icon: Coffee, color: 'text-emerald-500' },
    ];

    return (
        <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="text-xl font-bold mb-6">الأذكار والدعاء</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {tasks.map((task) => {
                    const isChecked = !!todayLog?.[task.key as keyof typeof todayLog];
                    return (
                        <button
                            key={task.key}
                            onClick={() => handleCheck(task.key as any)}
                            className={cn(
                                "flex items-center gap-3 p-4 rounded-xl border transition-all text-right",
                                isChecked
                                    ? "bg-primary/10 border-primary text-primary"
                                    : "bg-background border-border hover:bg-muted"
                            )}
                        >
                            <div className={cn("p-2 rounded-full bg-white/10 shrink-0", task.color)}>
                                <task.icon size={20} />
                            </div>
                            <div className="flex-1">
                                <span className="font-bold block">{task.label}</span>
                                <span className="text-xs opacity-70">
                                    {isChecked ? "تمت القراءة ✅" : "اضغط للإنهاء"}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Digital Tasbih */}
            <div className="bg-muted/30 rounded-xl p-6 flex flex-col items-center justify-center border border-border/50">
                <h4 className="font-bold text-muted-foreground mb-4">المسبحة الإلكترونية</h4>
                <div className="text-6xl font-mono font-bold text-primary mb-6 tracking-wider">
                    {tasbih.toString().padStart(3, '0')}
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => handleTasbih(1)}
                        className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all text-2xl font-bold"
                    >
                        <Plus />
                    </button>
                    <button
                        onClick={() => { setTasbih(0); handleTasbih(-tasbih); }}
                        className="w-12 h-12 rounded-full bg-muted border border-border hover:bg-red-50 text-muted-foreground hover:text-red-500 flex items-center justify-center transition-all"
                    >
                        <RotateCcw size={18} />
                    </button>
                </div>
                <p className="text-xs text-muted-foreground mt-4">استغفار • سبحان الله • الحمدلله • الله أكبر</p>
            </div>
        </div>
    );
}
