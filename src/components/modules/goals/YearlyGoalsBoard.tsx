"use client";

import { useState, useEffect } from "react";
import {
    Plus, Trash2, Check, X, Palette,
    MoreVertical, StickyNote, LayoutGrid,
    Settings2, Move
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAnnualGoals, type AnnualGoal, type GoalCategory } from "@/hooks/useAnnualGoals";
import { useDialog } from "@/components/ui/GlobalDialog";

export default function YearlyGoalsBoard() {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isManageCatsOpen, setIsManageCatsOpen] = useState(false);
    const [newGoalText, setNewGoalText] = useState("");
    const [selectedCat, setSelectedCat] = useState<string>("");

    const { goals, categories, addGoal, updateGoal, deleteGoal, loading } = useAnnualGoals();
    const { showConfirm, showSuccess } = useDialog();

    // Helper for contrast
    function getContrastColor(hexColor: string) {
        if (!hexColor) return '#000000';
        const hex = hexColor.replace('#', '');
        const finalHex = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
        const r = parseInt(finalHex.substr(0, 2), 16);
        const g = parseInt(finalHex.substr(2, 2), 16);
        const b = parseInt(finalHex.substr(4, 2), 16);

        if (isNaN(r) || isNaN(g) || isNaN(b)) return '#000000';
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return (yiq >= 128) ? '#000000' : '#ffffff';
    }

    // Handlers
    const handleAddGoal = async () => {
        if (!newGoalText) return;
        await addGoal({
            text: newGoalText,
            categoryId: selectedCat || (categories.length > 0 ? categories[0].id : undefined),
            isCompleted: false,
            position: goals.length,
            year: 2026
        });
        setNewGoalText("");
        setIsAddOpen(false);
        showSuccess("تم إضافة الهدف إلى اللوحة");
    };

    const toggleComplete = async (goal: AnnualGoal) => {
        await updateGoal(goal.id, { isCompleted: !goal.isCompleted });
    };

    const handleDeleteGoal = async (id: string) => {
        if (await showConfirm("هل تريد إزالة هذا الهدف من اللوحة؟")) {
            await deleteGoal(id);
        }
    };

    return (
        <div className="space-y-6 min-h-screen bg-[#f8f9fa] text-zinc-900 p-8 font-sans" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-zinc-200 pb-6 mb-8">
                <div>
                    <h1 className="text-4xl font-black flex items-center gap-3 text-zinc-800">
                        <StickyNote className="text-blue-600" size={40} />
                        لوحة أهداف 2026
                    </h1>
                    <p className="text-zinc-500 mt-2 text-lg">
                        رؤيتك المستقبلية مكتوبة بيدك.
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsManageCatsOpen(true)}
                        className="p-4 bg-white border-2 border-zinc-200 hover:bg-zinc-50 rounded-xl text-zinc-600 transition-colors shadow-sm"
                        title="إدارة الفئات"
                    >
                        <Settings2 size={24} />
                    </button>
                    <button
                        onClick={() => setIsAddOpen(true)}
                        className="flex items-center gap-2 px-8 py-4 bg-zinc-900 text-white font-bold rounded-xl hover:opacity-80 transition-opacity shadow-lg text-lg"
                    >
                        <Plus size={24} />
                        هدف جديد
                    </button>
                </div>
            </div>

            {/* Board Area */}
            <div className="relative min-h-[800px] bg-white border-[12px] border-zinc-200 rounded-3xl shadow-2xl p-8 overflow-hidden">
                <div className="absolute bottom-0 left-0 right-0 h-4 bg-zinc-300 border-t border-zinc-400 opacity-50" />

                {goals.length === 0 && !loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 pointer-events-none">
                        <LayoutGrid size={80} className="mb-6 opacity-20" />
                        <p className="text-3xl font-indie rotate-[-2deg]">اللوحة فارغة... ابدأ الكتابة!</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 justify-items-center">
                    {goals.map(goal => {
                        const cat = categories.find(c => c.id === goal.categoryId);
                        const color = cat?.color || '#ffffff';
                        const contrastColor = getContrastColor(color);

                        return (
                            <div
                                key={goal.id}
                                className={cn(
                                    "relative group p-6 shadow-[0_5px_20px_-5px_rgba(0,0,0,0.15)] transition-all duration-300 transform hover:scale-105 hover:z-10 flex flex-col justify-between",
                                    "w-full max-w-[280px] aspect-square",
                                    goal.isCompleted && "opacity-80 grayscale-[0.2]"
                                )}
                                style={{
                                    backgroundColor: color,
                                    color: contrastColor,
                                    transform: `rotate(${goal.position % 2 === 0 ? '-1deg' : '1.5deg'})`
                                }}
                            >
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-white/30 backdrop-blur-sm rotate-[-2deg] shadow-sm z-10" />
                                <div className="mt-2 text-2xl leading-snug font-indie break-words h-full overflow-y-auto custom-scrollbar flex items-center justify-center text-center">
                                    {goal.text}
                                </div>
                                <div className="flex justify-between items-center mt-6 pt-4 border-t border-black/5 w-full">
                                    <span className="text-lg font-bold opacity-70 px-3 py-1 bg-black/5 rounded-full">
                                        {cat?.name || 'عام'}
                                    </span>
                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => toggleComplete(goal)}
                                            className="p-3 bg-black/10 hover:bg-black/20 rounded-full"
                                            title={goal.isCompleted ? "تراجع" : "إتمام"}
                                        >
                                            {goal.isCompleted ? <X size={24} /> : <Check size={24} />}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteGoal(goal.id)}
                                            className="p-3 bg-black/10 hover:bg-red-500/20 hover:text-red-900 rounded-full"
                                        >
                                            <Trash2 size={24} />
                                        </button>
                                    </div>
                                </div>
                                {goal.isCompleted && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                                        <div className="text-green-600 font-font-indie font-black text-6xl rotate-[-15deg] border-[6px] border-green-600 px-8 py-4 rounded-xl opacity-80 decoration-4">
                                            DONE
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Add Modal */}
            {isAddOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white border text-zinc-900 border-zinc-200 p-6 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-zinc-800">
                                <Plus className="text-blue-600" /> إضافة هدف جديد
                            </h3>
                            <button onClick={() => setIsAddOpen(false)}><X className="text-zinc-400 hover:text-red-500" /></button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2 text-zinc-600">نص الهدف</label>
                                <textarea
                                    className="w-full bg-zinc-50 border border-zinc-300 rounded-xl p-4 min-h-[100px] focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none text-lg text-zinc-900 font-indie"
                                    placeholder="اكتب هدفك هنا..."
                                    value={newGoalText}
                                    onChange={e => setNewGoalText(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2 text-zinc-600">الفئة (اختر اللون)</label>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setSelectedCat(cat.id)}
                                            className={cn(
                                                "h-10 px-4 rounded-full flex items-center gap-2 font-medium transition-all text-sm border-2",
                                                selectedCat === cat.id ? "border-zinc-900 scale-105 shadow-md" : "border-transparent opacity-70 hover:opacity-100"
                                            )}
                                            style={{
                                                backgroundColor: cat.color,
                                                color: getContrastColor(cat.color)
                                            }}
                                        >
                                            {selectedCat === cat.id && <Check size={14} />}
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button
                                onClick={handleAddGoal}
                                disabled={!newGoalText}
                                className="w-full py-3 bg-zinc-900 text-white font-bold rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg"
                            >
                                تثبيت على اللوحة
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Manage Categories Modal */}
            {isManageCatsOpen && (
                <ManageCategoriesModal onClose={() => setIsManageCatsOpen(false)} />
            )}
        </div>
    );
}

function ManageCategoriesModal({ onClose }: { onClose: () => void }) {
    const { categories, refresh } = useAnnualGoals();
    const [newName, setNewName] = useState("");
    const [newColor, setNewColor] = useState("#ffffff");

    const addCategory = async () => {
        if (!newName) return;
        await fetch('/api/goals/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, color: newColor })
        });
        setNewName("");
        refresh();
    };

    const deleteCat = async (id: string) => {
        await fetch(`/api/goals/categories?id=${id}`, { method: 'DELETE' });
        refresh();
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white border text-zinc-900 border-zinc-200 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-zinc-800">إدارة الفئات والألوان</h3>
                    <button onClick={onClose}><X className="text-zinc-400 hover:text-red-500" /></button>
                </div>
                <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto custom-scrollbar">
                    {categories.map(cat => (
                        <div key={cat.id} className="flex items-center gap-3 bg-zinc-50 p-2 rounded-lg border border-zinc-100">
                            <div className="w-8 h-8 rounded-full shadow-sm border border-zinc-200" style={{ backgroundColor: cat.color }} />
                            <span className="flex-1 font-medium">{cat.name}</span>
                            <button onClick={() => deleteCat(cat.id)} className="text-red-500 p-2 hover:bg-red-50/50 rounded-full"><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-[auto_1fr_auto] gap-2 items-end border-t border-zinc-200 pt-4">
                    <div>
                        <label className="text-xs block mb-1 text-zinc-500">اللون</label>
                        <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="h-10 w-10 bg-transparent cursor-pointer rounded overflow-hidden" />
                    </div>
                    <div>
                        <label className="text-xs block mb-1 text-zinc-500">اسم الفئة</label>
                        <input className="w-full bg-zinc-50 border border-zinc-300 rounded-lg p-2 text-zinc-900" placeholder="مثال: رياضة" value={newName} onChange={e => setNewName(e.target.value)} />
                    </div>
                    <button onClick={addCategory} className="bg-zinc-900 text-white h-10 px-4 rounded-lg font-bold hover:opacity-90">+</button>
                </div>
            </div>
        </div>
    );
}
