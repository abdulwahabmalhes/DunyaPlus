"use client";

import { useState, useEffect } from "react";
import { useHabits } from "@/hooks";
import { Plus, Trash2, CheckCircle2, Archive, RotateCcw, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useDialog } from "@/components/ui/GlobalDialog";

export default function HabitsModule() {
    const { showConfirm } = useDialog();
    const { habits, loading, addHabit, updateHabit, deleteHabit } = useHabits();
    const [newHabitTitle, setNewHabitTitle] = useState("");
    const [isMounted, setIsMounted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const handleAddHabit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newHabitTitle.trim() || isSubmitting) return;

        setIsSubmitting(true);
        try {
            await addHabit({
                title: newHabitTitle,
                type: 'good',
                frequency: 'daily',
            });
            setNewHabitTitle("");
        } catch (error) {
            console.error("Failed to add habit:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleArchive = async (id: string, isArchived?: boolean) => {
        try {
            await updateHabit(id, { isArchived: !isArchived });
        } catch (error) {
            console.error("Failed to toggle archive:", error);
        }
    };

    const handleDeleteHabit = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف هذه العادة نهائياً؟ سيتم حذف جميع السجلات المرتبطة بها.")) {
            try {
                await deleteHabit(id);
            } catch (error) {
                console.error("Failed to delete habit:", error);
            }
        }
    };

    if (!isMounted) return null;

    const activeHabits = habits.filter(h => !h.isArchived);
    const archivedHabits = habits.filter(h => h.isArchived);

    return (
        <div className="space-y-8 max-w-4xl mx-auto" dir="rtl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
                        <CheckCircle2 className="text-primary" size={32} />
                        العادات اليومية
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        ابنِ روتيناً قوياً. التزم بالعادات. حقق أهدافك.
                    </p>
                </div>
            </div>

            {/* Add New Habit */}
            <div className="bg-card border border-border rounded-xl p-6">
                <form onSubmit={handleAddHabit} className="flex gap-4">
                    <input
                        type="text"
                        value={newHabitTitle}
                        onChange={(e) => setNewHabitTitle(e.target.value)}
                        placeholder="أضف عادة جديدة (مثلاً: قراءة ورد يومي، رياضة...)"
                        className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!newHabitTitle.trim() || isSubmitting}
                        className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
                        إضافة
                    </button>
                </form>
            </div>

            {/* Active Habits List */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <CheckCircle2 size={20} className="text-green-500" />
                    العادات النشطة
                </h2>

                {loading && activeHabits.length === 0 ? (
                    <div className="text-center py-12">
                        <Loader2 className="animate-spin mx-auto text-primary" size={32} />
                    </div>
                ) : activeHabits.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-border rounded-xl text-muted-foreground">
                        <p>لا توجد عادات نشطة حالياً. أضف عاداتك لتبدأ في تتبعها.</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {activeHabits.map(habit => (
                            <div key={habit.id} className="bg-card border border-border rounded-lg p-4 flex justify-between items-center group hover:border-primary/50 transition-colors">
                                <div>
                                    <h3 className="font-bold text-lg">{habit.title}</h3>
                                    <p className="text-xs text-muted-foreground">أضيفت في {format(new Date(habit.createdAt), 'yyyy-MM-dd')}</p>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => handleToggleArchive(habit.id, habit.isArchived)}
                                        className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-orange-500 transition-colors"
                                        title="أرشفة (إخفاء من القائمة اليومية)"
                                    >
                                        <Archive size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteHabit(habit.id)}
                                        className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-red-500 transition-colors"
                                        title="حذف نهائي"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Archived Habits */}
            {archivedHabits.length > 0 && (
                <div className="space-y-4 pt-8 border-t border-border mt-8">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-muted-foreground">
                        <Archive size={20} />
                        الأرشيف
                    </h2>
                    <div className="grid gap-3 opacity-60">
                        {archivedHabits.map(habit => (
                            <div key={habit.id} className="bg-secondary/30 border border-border rounded-lg p-4 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg decoration-slate-500">{habit.title}</h3>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleToggleArchive(habit.id, habit.isArchived)}
                                        className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-primary transition-colors"
                                        title="استعادة"
                                    >
                                        <RotateCcw size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteHabit(habit.id)}
                                        className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-red-500 transition-colors"
                                        title="حذف نهائي"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
