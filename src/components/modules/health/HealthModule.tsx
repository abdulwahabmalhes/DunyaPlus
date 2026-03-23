"use client";

import { useState, useEffect, useMemo } from "react";
import { useHealth, type WeightRecord, type Meal } from "@/hooks/useHealth";
import { useSettings } from "@/hooks/useSettings";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import {
    Activity,
    Scale,
    Utensils,
    GlassWater,
    Plus,
    Trash2,
    Info,
    TrendingDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const DIET_TIPS = [
    "شرب 2 كوب ماء قبل كل وجبة بـ 15 دقيقة.",
    "التركيز على البروتين في الفطور (بيض، جبن قريش).",
    "إيقاف الأكل قبل النوم بـ 3 ساعات.",
    "المشي 30 دقيقة يومياً (صباحاً على الريق أفضل).",
    "استبدال الحلويات بالفواكه (تفاح، برتقال).",
    "النوم 7-8 ساعات يومياً لتنظيم هرمونات الجوع.",
    "تقليل النشويات (خبز، رز) في العشاء."
];

export function HealthModule() {
    const [isMounted, setIsMounted] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const dateStr = format(selectedDate, "yyyy-MM-dd");

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Hooks
    const { settings, updateSettings } = useSettings();
    const {
        weights,
        meals,
        waterLog,
        loading: healthLoading,
        addWeight,
        addMeal,
        deleteMeal,
        updateWater
    } = useHealth(dateStr);

    // Derived Data
    const healthGoals = settings?.healthGoals as any;
    const START_WEIGHT = healthGoals?.startWeight || 125;
    const TARGET_WEIGHT = healthGoals?.targetWeight || 85;

    const currentWeight = useMemo(() => {
        if (weights.length === 0) return START_WEIGHT;
        return weights[weights.length - 1].weight;
    }, [weights, START_WEIGHT]);

    const progress = START_WEIGHT - currentWeight;
    const totalToLose = START_WEIGHT - TARGET_WEIGHT;
    const progressPercentage = Math.min(100, Math.max(0, (progress / totalToLose) * 100));

    // State
    const [newWeight, setNewWeight] = useState("");
    const [isEditingGoals, setIsEditingGoals] = useState(false);
    const [editStartWeight, setEditStartWeight] = useState(125);
    const [editTargetWeight, setEditTargetWeight] = useState(85);

    // Update local edit state when settings load
    useEffect(() => {
        if (healthGoals) {
            setEditStartWeight(healthGoals.startWeight);
            setEditTargetWeight(healthGoals.targetWeight);
        }
    }, [healthGoals]);

    const saveGoals = async () => {
        await updateSettings({
            healthGoals: {
                startWeight: editStartWeight,
                targetWeight: editTargetWeight
            }
        });
        setIsEditingGoals(false);
    };

    // Handlers
    const handleAddWeight = async () => {
        if (!newWeight) return;
        await addWeight({
            weight: parseFloat(newWeight),
            date: format(new Date(), "yyyy-MM-dd"),
            unit: "kg"
        });
        setNewWeight("");
    };

    const handleUpdateWater = async (delta: number) => {
        const current = waterLog?.amount || 0;
        await updateWater({
            date: dateStr,
            amount: Math.max(0, current + delta)
        });
    };

    if (!isMounted) {
        return <div suppressHydrationWarning />;
    }

    return (
        <div className="space-y-8" dir="rtl">
            {/* Header: Road to 85kg */}
            <div className="bg-card border border-border rounded-xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                <TrendingDown className="text-primary" /> رحلة الوصول لـ {TARGET_WEIGHT} كغ
                            </h2>
                            <button
                                onClick={() => setIsEditingGoals(true)}
                                className="text-xs bg-secondary hover:bg-secondary/80 text-foreground px-2 py-1 rounded transition-colors"
                            >
                                تعديل الهدف
                            </button>
                        </div>

                        <p className="text-muted-foreground text-sm">
                            البداية: <span className="font-bold text-foreground">{START_WEIGHT} كغ</span> |
                            الحالي: <span className="font-bold text-primary">{currentWeight} كغ</span> |
                            الهدف: <span className="font-bold text-green-500">{TARGET_WEIGHT} كغ</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-4 bg-background/50 p-4 rounded-xl border border-border/50">
                        <div className="text-center">
                            <div className="text-3xl font-black text-primary">{progress.toFixed(1)}</div>
                            <div className="text-[10px] text-muted-foreground uppercase">كغ تم خسارتها</div>
                        </div>
                        <div className="h-10 w-px bg-border"></div>
                        <div className="text-center">
                            <div className="text-3xl font-black text-green-500">{Math.round(progressPercentage)}%</div>
                            <div className="text-[10px] text-muted-foreground uppercase">نسبة الإنجاز</div>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-8 relative h-3 bg-secondary rounded-full overflow-hidden">
                    <div
                        className="absolute h-full bg-gradient-to-r from-primary to-green-400 rounded-full transition-all duration-1000"
                        style={{ width: `${progressPercentage}%` }}
                    />
                </div>
            </div>

            {/* Edit Goals Modal */}
            {isEditingGoals && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <Scale size={20} className="text-primary" />
                            تعديل أهداف الوزن
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground block mb-2">الوزن الحالي (البداية)</label>
                                <input
                                    type="number"
                                    value={editStartWeight}
                                    onChange={(e) => setEditStartWeight(parseFloat(e.target.value))}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-muted-foreground block mb-2">الوزن المستهدف</label>
                                <input
                                    type="number"
                                    value={editTargetWeight}
                                    onChange={(e) => setEditTargetWeight(parseFloat(e.target.value))}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6 justify-end">
                            <button
                                onClick={() => setIsEditingGoals(false)}
                                className="px-4 py-2 text-muted-foreground hover:bg-secondary rounded-lg transition-colors"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={saveGoals}
                                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-bold hover:opacity-90 transition-opacity"
                            >
                                حفظ
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card border border-border rounded-xl p-5 md:col-span-1">
                    <h3 className="font-bold flex items-center gap-2 mb-4">
                        <Scale size={18} className="text-blue-500" /> تسجيل الوزن اليوم
                    </h3>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            step="0.1"
                            placeholder="الوزن (كغ)..."
                            className="bg-secondary border border-border rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-1 focus:ring-primary"
                            value={newWeight}
                            onChange={(e) => setNewWeight(e.target.value)}
                        />
                        <button
                            onClick={handleAddWeight}
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors"
                        >
                            تحديث
                        </button>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-5 md:col-span-2 flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold flex items-center gap-2">
                            <GlassWater size={18} className="text-blue-400" /> شرب الماء
                        </h3>
                        <span className="text-2xl font-black text-blue-500">{waterLog?.amount || 0} <span className="text-sm font-normal text-muted-foreground">كوب</span></span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((cup) => (
                            <button
                                key={cup}
                                onClick={() => handleUpdateWater(1)}
                                className={cn(
                                    "flex-1 min-w-[3rem] h-12 rounded-lg border-2 transition-all flex items-center justify-center",
                                    (waterLog?.amount || 0) >= cup
                                        ? "bg-blue-500 border-blue-500 text-white"
                                        : "border-border hover:border-blue-300 text-muted-foreground"
                                )}
                            >
                                <GlassWater size={16} className={cn((waterLog?.amount || 0) >= cup ? "fill-white" : "")} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-card border border-border rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Utensils className="text-orange-500" /> وجبات اليوم
                            </h3>
                            <button
                                onClick={() => setSelectedDate(new Date(selectedDate.getTime() - 86400000))}
                                className="text-xs text-muted-foreground hover:text-foreground"
                            >
                                السابق
                            </button>
                            <div className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                                {format(selectedDate, "EEEE, d MMMM", { locale: ar })}
                            </div>
                            <button
                                onClick={() => setSelectedDate(new Date(selectedDate.getTime() + 86400000))}
                                className="text-xs text-muted-foreground hover:text-foreground"
                            >
                                التالي
                            </button>
                        </div>

                        <div className="space-y-6">
                            <MealSection type="breakfast" title="الفطور" color="text-yellow-500" meals={meals} onAdd={addMeal} onDelete={deleteMeal} dateStr={dateStr} />
                            <MealSection type="lunch" title="الغداء" color="text-orange-500" meals={meals} onAdd={addMeal} onDelete={deleteMeal} dateStr={dateStr} />
                            <MealSection type="dinner" title="العشاء" color="text-purple-500" meals={meals} onAdd={addMeal} onDelete={deleteMeal} dateStr={dateStr} />
                            <MealSection type="snack" title="سناك" color="text-green-500" meals={meals} onAdd={addMeal} onDelete={deleteMeal} dateStr={dateStr} />
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-card border border-border rounded-xl p-5">
                        <h3 className="font-bold flex items-center gap-2 mb-4 text-emerald-500">
                            <Info size={18} /> نصائح لإنقاص الوزن
                        </h3>
                        <ul className="space-y-3">
                            {DIET_TIPS.map((tip, idx) => (
                                <li key={idx} className="flex gap-3 text-sm text-muted-foreground">
                                    <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5" />
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-card border border-border rounded-xl p-5 h-[300px]">
                        <h3 className="font-bold mb-4 text-sm">تطور الوزن</h3>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weights}>
                                <defs>
                                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                                <XAxis dataKey="date" tickFormatter={(d) => d.split('-').slice(1).reverse().join('/')} stroke="#666" fontSize={10} />
                                <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#666" fontSize={10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px" }}
                                    labelStyle={{ color: "#9ca3af" }}
                                />
                                <Area type="monotone" dataKey="weight" stroke="#8884d8" fillOpacity={1} fill="url(#colorWeight)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

interface MealSectionProps {
    type: string;
    title: string;
    color: string;
    meals: Meal[];
    onAdd: (data: any) => Promise<any>;
    onDelete: (id: string) => Promise<any>;
    dateStr: string;
}

function MealSection({ type, title, color, meals, onAdd, onDelete, dateStr }: MealSectionProps) {
    const [newItem, setNewItem] = useState("");
    const sectionMeals = meals.filter(m => m.type === type);

    const handleAdd = async () => {
        if (!newItem) return;
        await onAdd({
            type,
            description: newItem,
            date: dateStr
        });
        setNewItem("");
    };

    return (
        <div className="border border-dashed border-border rounded-lg p-4 bg-secondary/5">
            <h4 className={cn("font-bold mb-3 flex items-center justify-between", color)}>
                {title}
                <span className="text-xs bg-secondary text-muted-foreground px-2 py-1 rounded">
                    {sectionMeals.length} أصناف
                </span>
            </h4>

            <div className="space-y-2 mb-3">
                {sectionMeals.map(meal => (
                    <div key={meal.id} className="group flex justify-between items-center text-sm p-2 hover:bg-secondary rounded transition-colors">
                        <span>{meal.description}</span>
                        <button onClick={() => onDelete(meal.id)} className="opacity-0 group-hover:opacity-100 text-red-500 transition-opacity">
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>

            <div className="flex gap-2">
                <input
                    placeholder="أضف صنف..."
                    className="flex-1 bg-background border border-border rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <button onClick={handleAdd} className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1.5 rounded text-sm transition-colors">
                    <Plus size={16} />
                </button>
            </div>
        </div>
    );
}
