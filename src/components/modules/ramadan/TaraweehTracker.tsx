"use client";

import { useRamadan } from "@/hooks";
import { useState } from "react";
import { Moon, Star, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function TaraweehTracker() {
    const { dailyLogs, updateDailyLog, getRamadanDay } = useRamadan();
    const currentDay = getRamadanDay(new Date());

    const todayLog = dailyLogs.find(l => l.ramadanDay === currentDay);

    const handleToggle = async (field: 'taraweeh' | 'qiyam') => {
        const dateStr = new Date().toISOString().split('T')[0];
        const currentVal = todayLog?.[field] || false;

        await updateDailyLog(currentDay, dateStr, {
            [field]: !currentVal
        });
    };

    const handleRakaat = async (count: number) => {
        const dateStr = new Date().toISOString().split('T')[0];
        await updateDailyLog(currentDay, dateStr, {
            taraweehRakaat: count,
            taraweeh: true // Auto check if selecting count
        });
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <Moon className="text-purple-500" />
                    صلاة التراويح والقيام
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Taraweeh Section */}
                <div className="bg-purple-500/5 rounded-xl p-5 border border-purple-500/10">
                    <h4 className="font-bold text-purple-600 mb-4 flex items-center gap-2">
                        <Star size={16} className="fill-purple-500 text-purple-500" />
                        صلاة التراويح
                    </h4>

                    <button
                        onClick={() => handleToggle('taraweeh')}
                        className={cn(
                            "w-full py-3 rounded-lg font-bold transition-all mb-4 flex items-center justify-center gap-2",
                            todayLog?.taraweeh
                                ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
                                : "bg-white border border-border text-foreground hover:bg-muted"
                        )}
                    >
                        {todayLog?.taraweeh ? <Check size={20} /> : null}
                        {todayLog?.taraweeh ? "صليت التراويح" : "لم أصلِ بعد"}
                    </button>

                    {todayLog?.taraweeh && (
                        <div className="flex justify-center gap-2">
                            {[8, 12, 20].map(count => (
                                <button
                                    key={count}
                                    onClick={() => handleRakaat(count)}
                                    className={cn(
                                        "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                                        todayLog.taraweehRakaat === count
                                            ? "bg-purple-500 text-white border-purple-500"
                                            : "border-purple-200 text-purple-600 hover:bg-purple-50"
                                    )}
                                >
                                    {count} ركعة
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Qiyam Section */}
                <div className="bg-indigo-500/5 rounded-xl p-5 border border-indigo-500/10">
                    <h4 className="font-bold text-indigo-600 mb-4 flex items-center gap-2">
                        <Moon size={16} className="fill-indigo-500 text-indigo-500" />
                        قيام الليل
                    </h4>

                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                        "أفضل الصلاة بعد الفريضة صلاة الليل". حاول ولو بركعتين قبل السحور.
                    </p>

                    <button
                        onClick={() => handleToggle('qiyam')}
                        className={cn(
                            "w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2",
                            todayLog?.qiyam
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                                : "bg-white border border-border text-foreground hover:bg-muted"
                        )}
                    >
                        {todayLog?.qiyam ? <Check size={20} /> : null}
                        {todayLog?.qiyam ? "صليت القيام" : "لم أصلِ بعد"}
                    </button>
                </div>
            </div>
        </div>
    );
}
