"use client";

import React, { useState } from "react";
import { useHabits } from "@/hooks";
import { Plus, Trash2, X, RefreshCw, AlertTriangle, CheckCircle2, Pencil, Save, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, differenceInDays } from "date-fns";
import { useDialog } from "@/components/ui/GlobalDialog";

export function BadHabitsList() {
    const { showConfirm } = useDialog();
    const { habits, loading, addHabit, updateHabit, deleteHabit } = useHabits();
    const badHabits = habits.filter(h => h.type === 'bad' && !h.isArchived);

    const [isAdding, setIsAdding] = useState(false);
    const [newHabitTitle, setNewHabitTitle] = useState("");
    const [confirmRelapse, setConfirmRelapse] = useState<string | null>(null);

    // Edit State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");

    const handleAddHabit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newHabitTitle.trim()) return;

        await addHabit({
            title: newHabitTitle,
            type: "bad",
            frequency: "daily",
            // @ts-ignore - for backend fields
            quitDate: new Date().toISOString()
        });

        setNewHabitTitle("");
        setIsAdding(false);
    };

    const handleRelapse = async (id: string, currentHistory: any[] = []) => {
        await updateHabit(id, {
            // @ts-ignore - for backend fields
            quitDate: new Date().toISOString(),
            relapseHistory: [...currentHistory, new Date().toISOString()]
        });
        setConfirmRelapse(null);
    };

    const handleDelete = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف هذه العادة؟")) {
            await deleteHabit(id);
        }
    };

    const startEditing = (id: string, currentTitle: string) => {
        setEditingId(id);
        setEditTitle(currentTitle);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditTitle("");
    };

    const saveEdit = async (id: string) => {
        if (!editTitle.trim()) return;
        await updateHabit(id, { title: editTitle });
        setEditingId(null);
        setEditTitle("");
    };

    const calculateDaysClean = (quitDate?: string) => {
        if (!quitDate) return 0;
        return differenceInDays(new Date(), new Date(quitDate));
    };

    if (loading && (!habits || habits.length === 0)) return <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto text-primary" size={32} /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                <div>
                    <h2 className="text-xl font-bold text-red-500">العادات السيئة</h2>
                    <p className="text-muted-foreground text-sm">تخلص من العادات التي تعيق تقدمك</p>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                >
                    <Plus size={18} />
                    إضافة عادة
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAddHabit} className="bg-card p-4 rounded-xl border border-border animate-in fade-in slide-in-from-top-4">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newHabitTitle}
                            onChange={(e) => setNewHabitTitle(e.target.value)}
                            placeholder="ما هي العادة التي تريد التخلص منها؟"
                            className="flex-1 px-4 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-red-500 focus:outline-none"
                            autoFocus
                        />
                        <button
                            type="submit"
                            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 font-medium"
                        >
                            إضافة
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="p-2 text-muted-foreground hover:bg-muted rounded-lg"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {badHabits.length === 0 && !isAdding && (
                    <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500 opacity-50" />
                        <p>رائع! لا توجد عادات سيئة مسجلة حالياً.</p>
                    </div>
                )}

                {badHabits.map((habit: any) => {
                    const daysClean = calculateDaysClean(habit.quitDate);
                    const isEditing = editingId === habit.id;

                    return (
                        <div key={habit.id} className="group relative bg-card border border-border rounded-xl p-5 hover:shadow-lg transition-all hover:border-red-500/30">
                            <div className="flex justify-between items-start mb-4">
                                {isEditing ? (
                                    <div className="flex items-center gap-2 w-full">
                                        <input
                                            type="text"
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            className="flex-1 px-2 py-1 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                                            autoFocus
                                        />
                                        <button onClick={() => saveEdit(habit.id)} className="text-green-500 hover:bg-green-500/10 p-1 rounded">
                                            <Save size={18} />
                                        </button>
                                        <button onClick={cancelEditing} className="text-red-500 hover:bg-red-500/10 p-1 rounded">
                                            <X size={18} />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <h3 className="font-bold text-lg">{habit.title}</h3>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => startEditing(habit.id, habit.title)}
                                                className="text-muted-foreground hover:text-blue-500 p-1 rounded hover:bg-blue-500/10 transition-colors"
                                                title="تعديل"
                                            >
                                                <Pencil size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(habit.id)}
                                                className="text-muted-foreground hover:text-red-500 p-1 rounded hover:bg-red-500/10 transition-colors"
                                                title="حذف"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="flex items-center justify-between mb-4">
                                <div className="text-center bg-background rounded-lg p-2 border border-border min-w-[80px]">
                                    <span className={cn(
                                        "block text-2xl font-bold",
                                        daysClean > 7 ? "text-green-500" : "text-foreground"
                                    )}>
                                        {daysClean}
                                    </span>
                                    <span className="text-xs text-muted-foreground">أيام نظيفة</span>
                                </div>
                                <div className="text-left text-xs text-muted-foreground">
                                    <p>بدأت في: {habit.quitDate ? format(new Date(habit.quitDate), "yyyy/MM/dd") : "-"}</p>
                                    <p>عدد الانتكاسات: {habit.relapseHistory?.length || 0}</p>
                                </div>
                            </div>

                            {confirmRelapse === habit.id ? (
                                <div className="bg-red-500/10 rounded-lg p-3 text-center animate-in zoom-in-95">
                                    <p className="text-sm font-medium text-red-500 mb-2">هل حدثت انتكاسة؟</p>
                                    <div className="flex justify-center gap-2">
                                        <button
                                            onClick={() => handleRelapse(habit.id, habit.relapseHistory)}
                                            className="bg-red-500 text-white text-xs px-3 py-1.5 rounded hover:bg-red-600"
                                        >
                                            نعم، إعادة العداد
                                        </button>
                                        <button
                                            onClick={() => setConfirmRelapse(null)}
                                            className="bg-transparent text-foreground text-xs px-3 py-1.5 rounded border border-input hover:bg-muted"
                                        >
                                            إلغاء
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setConfirmRelapse(habit.id)}
                                    className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-500/10 py-2 rounded-lg transition-colors text-sm font-medium"
                                >
                                    <RefreshCw size={16} />
                                    تسجيل انتكاسة
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
