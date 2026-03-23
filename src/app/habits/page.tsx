"use client";

import React, { useState } from "react";
import HabitsModule from "@/components/modules/habits/HabitsModule";
import { BadHabitsList } from "@/components/modules/habits/BadHabitsList";
import { PasswordGuard } from "@/components/ui/PasswordGuard";
import { ListTodo, Ban } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HabitsPage() {
    const [activeTab, setActiveTab] = useState<'good' | 'bad'>('good');

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-arabic">تتبع العادات</h1>
                    <p className="text-muted-foreground mt-1">ابنِ عادات إيجابية وتخلص من العادات السلبية</p>
                </div>
            </header>

            {/* Tabs */}
            <div className="flex p-1 bg-muted/50 rounded-xl w-fit">
                <button
                    onClick={() => setActiveTab('good')}
                    className={cn(
                        "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all",
                        activeTab === 'good'
                            ? "bg-background text-primary shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    <ListTodo size={18} />
                    العادات الإيجابية
                </button>
                <button
                    onClick={() => setActiveTab('bad')}
                    className={cn(
                        "flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all",
                        activeTab === 'bad'
                            ? "bg-white text-red-500 shadow-sm" // Red theme for bad habits active state
                            : "text-muted-foreground hover:text-red-500"
                    )}
                >
                    <Ban size={18} />
                    العادات السيئة
                </button>
            </div>

            {/* Content */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {activeTab === 'good' ? (
                    <HabitsModule />
                ) : (
                    <PasswordGuard
                        title="منطقة العادات السيئة"
                        description="هذه المنطقة محمية بكلمة مرور لضمان الخصوصية والالتزام."
                    >
                        <BadHabitsList />
                    </PasswordGuard>
                )}
            </div>
        </div>
    );
}
