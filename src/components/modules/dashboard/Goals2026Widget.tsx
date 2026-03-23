"use client";

import { useState, useEffect } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db, type Goal } from "@/lib/db";
import { generateUUID } from "@/lib/uuid";
import { Target, Book, Share2, Briefcase, DollarSign, Moon, Activity, Globe, Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useDialog } from "@/components/ui/GlobalDialog";

const CATEGORIES = [
    { id: "education", title: "أهداف تعليمية", icon: Book, color: "text-blue-500", bg: "bg-blue-500/10" },
    { id: "social_media", title: "سوشيال ميديا وحضور", icon: Share2, color: "text-pink-500", bg: "bg-pink-500/10" },
    { id: "career_business", title: "أهداف مهنية وشغل", icon: Briefcase, color: "text-purple-500", bg: "bg-purple-500/10" },
    { id: "finance", title: "أهداف مالية", icon: DollarSign, color: "text-green-500", bg: "bg-green-500/10" },
    { id: "religious", title: "أهداف دينية", icon: Moon, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { id: "health_fitness", title: "أهداف صحية", icon: Activity, color: "text-red-500", bg: "bg-red-500/10" },
    { id: "cultural", title: "ثقافة وتطوير ذات", icon: Globe, color: "text-orange-500", bg: "bg-orange-500/10" }
] as const;

// Initial Date for Seeding
const INITIAL_GOALS = [
    { category: "education", title: "تكمّل كورس AI" },
    { category: "education", title: "تكمّل كورس n8n" },
    { category: "education", title: "تدرس ماركتينغ صح وتقوّي ثقتك/نفسك بالماركتينغ" },
    { category: "education", title: "تتعلّم كيف تبيع المنتجات الرقمية" },
    { category: "social_media", title: "بناء حضور قوي على Instagram + LinkedIn + YouTube" },
    { category: "social_media", title: "YouTube: نشر 48 فيديو خلال 2026" },
    { category: "social_media", title: "Instagram: نشر 224 محتوى (112 Reels, 112 Posts)" },
    { category: "social_media", title: "LinkedIn: نشر 160 بوست" },
    { category: "social_media", title: "بناء مجتمع تقني على Telegram والنشر شبه يومي" },
    { category: "career_business", title: "تطوير النفس بالشركة وتعلم تقنيات جديدة" },
    { category: "career_business", title: "الالتزام بالسجل اليومي (Daily Work Log)" },
    { category: "career_business", title: "Freelance: أقل شي عميلين كل شهر" },
    { category: "career_business", title: "إنهاء كورس تصميم المواقع والمتاجر (قبل نيسان)" },
    { category: "career_business", title: "إنهاء كورس الذكاء الاصطناعي للإنتاجية (قبل نيسان)" },
    { category: "career_business", title: "التخصص في AI وبناء تطبيقات ذكاء اصطناعي" },
    { category: "finance", title: "ادخار 20,000 AED (قبل شهر تموز)" },
    { category: "finance", title: "تسجيل كل دخل (مصدر + مبلغ + تاريخ) بدقة" },
    { category: "religious", title: "حفظ سور: يس، الكهف، الواقعة، تبارك، البقرة" },
    { category: "religious", title: "500 استغفار يوميًا" },
    { category: "religious", title: "500 صلاة على النبي يوميًا" },
    { category: "religious", title: "500 تسبيح يوميًا" },
    { category: "health_fitness", title: "تنزيل الوزن من 124 كغ إلى 85 كغ (قبل تموز)" },
    { category: "health_fitness", title: "مشي / هرولة نص ساعة يوميًا" },
    { category: "cultural", title: "سماع 180 كتاب صوتي" },
    { category: "cultural", title: "قراءة 5 صفحات يوميًا" },
    { category: "cultural", title: "تعلم Business English" }
];

export function Goals2026Widget() {
    const { showConfirm } = useDialog();
    // 1. Fetch Goals
    const goals = useLiveQuery(() => db.goals.toArray()) || [];

    // 2. Seeding Logic (Run once)
    useEffect(() => {
        const checkAndSeed = async () => {
            const count = await db.goals.count();
            if (count === 0) {
                const seedData = INITIAL_GOALS.map(g => ({
                    id: generateUUID(),
                    title: g.title,
                    description: "",
                    category: g.category as any,
                    completed: false,
                    createdAt: new Date().toISOString()
                }));
                await db.goals.bulkAdd(seedData);
            }
        };
        checkAndSeed();
    }, []);

    // 3. New Goal State
    const [newGoalTitle, setNewGoalTitle] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("education");

    // 4. Handlers
    const addGoal = async () => {
        if (!newGoalTitle.trim()) return;
        await db.goals.add({
            id: generateUUID(),
            title: newGoalTitle,
            description: "",
            category: selectedCategory as any,
            completed: false,
            createdAt: new Date().toISOString()
        });
        setNewGoalTitle("");
    };

    const toggleGoal = async (goal: Goal) => {
        await db.goals.update(goal.id, { completed: !goal.completed });
    };

    const deleteGoal = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف هذا الهدف؟")) {
            await db.goals.delete(id);
        }
    };

    // 5. Progress Calculation
    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.completed).length;
    const progressPercentage = totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100);

    return (
        <div className="space-y-8" dir="rtl">
            {/* Header & Overall Status */}
            <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <Target className="text-primary" /> أهداف عام 2026
                    </h2>
                    <div className="flex items-center gap-4 w-full md:w-auto bg-secondary/30 p-2 rounded-lg">
                        <div className="text-center px-4 border-l border-border/50">
                            <div className="text-2xl font-black text-primary">{progressPercentage}%</div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">الإنجاز الكلي</div>
                        </div>
                        <div className="text-center px-4">
                            <div className="text-2xl font-bold">{completedGoals}<span className="text-muted-foreground text-base font-normal">/{totalGoals}</span></div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">هدف محقق</div>
                        </div>
                    </div>
                </div>

                {/* Quick Add Form */}
                <div className="flex flex-col md:flex-row gap-3 bg-secondary/10 p-4 rounded-xl border border-dashed border-border">
                    <input
                        placeholder="ما الذي تريد تحقيقه في 2026؟..."
                        className="flex-1 bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                    />
                    <select
                        className="bg-background border border-border rounded-lg px-4 py-3 focus:outline-none focus:ring-1 focus:ring-primary"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        {CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.title}</option>
                        ))}
                    </select>
                    <button
                        onClick={addGoal}
                        className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                    >
                        <Plus size={18} /> إضافة الهدف
                    </button>
                </div>
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CATEGORIES.map(cat => {
                    const catGoals = goals.filter(g => g.category === cat.id);
                    const Icon = cat.icon;
                    // Actually user said "put them in the list classified by category", implies seeing the structure. Let's show all.

                    const catTotal = catGoals.length;
                    const catCompleted = catGoals.filter(g => g.completed).length;
                    const catProgress = catTotal === 0 ? 0 : (catCompleted / catTotal) * 100;

                    return (
                        <div key={cat.id} className="bg-card border border-border rounded-xl overflow-hidden flex flex-col">
                            {/* Category Header */}
                            <div className="p-4 border-b border-border bg-secondary/5 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className={cn("p-2 rounded-lg", cat.bg, cat.color)}>
                                        <Icon size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold">{cat.title}</h3>
                                        <div className="w-24 h-1.5 bg-secondary rounded-full mt-1.5 overflow-hidden">
                                            <div
                                                className="h-full bg-green-500 rounded-full transition-all duration-500"
                                                style={{ width: `${catProgress}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs font-medium text-muted-foreground">{catCompleted}/{catTotal}</span>
                            </div>

                            {/* Goals List */}
                            <div className="p-2 space-y-1">
                                {catGoals.length === 0 ? (
                                    <div className="text-center py-6 text-muted-foreground text-xs italic">
                                        لا توجد أهداف هنا بعد.
                                    </div>
                                ) : (
                                    <AnimatePresence>
                                        {catGoals.map(goal => (
                                            <motion.div
                                                key={goal.id}
                                                initial={{ opacity: 0, y: 5 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className={cn(
                                                    "group flex items-start gap-3 p-3 rounded-lg transition-colors hover:bg-secondary/30",
                                                    goal.completed && "opacity-60 bg-secondary/10"
                                                )}
                                            >
                                                <button
                                                    onClick={() => toggleGoal(goal)}
                                                    className={cn(
                                                        "mt-0.5 shrink-0 transition-colors",
                                                        goal.completed ? "text-green-500" : "text-muted-foreground/40 hover:text-green-500"
                                                    )}
                                                >
                                                    {goal.completed ? <CheckCircle2 size={20} className="fill-green-500/10" /> : <Circle size={20} />}
                                                </button>
                                                <span className={cn(
                                                    "text-sm font-medium flex-1 pt-0.5 transition-all text-right",
                                                    goal.completed && "line-through text-muted-foreground"
                                                )}>
                                                    {goal.title}
                                                </span>
                                                <button
                                                    onClick={() => deleteGoal(goal.id)}
                                                    className="text-muted-foreground/20 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
