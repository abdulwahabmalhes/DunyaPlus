"use client";

import { useState } from "react";
import { useQuran } from "@/hooks";
import { ALL_SURAHS } from "@/lib/constants/quran";
import { BookOpen, CheckCircle2, ChevronDown, Circle, Plus, Trash2, Trophy, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function QuranManager() {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const {
        progress: trackedSurahs,
        addSurah: hookAddSurah,
        updateSurahProgress,
        deleteSurah: hookDeleteSurah,
        deleteAll: hookDeleteAll
    } = useQuran();

    const trackedSurahNumbers = new Set(trackedSurahs.map(s => s.surahNumber));

    const availableSurahs = ALL_SURAHS.filter(s =>
        !trackedSurahNumbers.has(s.number) &&
        (s.nameAr.includes(searchQuery) || s.nameEn.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const handleAddSurah = async (surahInfo: typeof ALL_SURAHS[0]) => {
        try {
            await hookAddSurah({
                surahNumber: surahInfo.number,
                surahNameAr: surahInfo.nameAr,
                surahNameEn: surahInfo.nameEn,
                totalVerses: surahInfo.verses,
                memorizedVerses: 0,
                status: 'memorizing'
            });
            setIsAddModalOpen(false);
            setSearchQuery("");
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleDeleteSurah = async (id: string) => {
        if (confirm("هل أنت متأكد من إزالة هذه السورة من خطة الحفظ؟")) {
            await hookDeleteSurah(id);
        }
    };

    const updateProgress = async (id: string, verses: number, total: number) => {
        const validVerses = Math.min(Math.max(0, verses), total);
        const isCompleted = validVerses === total;

        await updateSurahProgress(id, {
            memorizedVerses: validVerses,
            status: isCompleted ? 'completed' : 'memorizing',
            lastRevisionDate: isCompleted ? new Date().toISOString() : undefined
        });
    };

    const handleDeleteAll = async () => {
        await hookDeleteAll();
    };

    const memorizedCount = trackedSurahs.filter(s => s.status === 'completed').length;

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <BookOpen className="text-primary" size={24} /> تقدم القرآن
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        تتبع رحلة حفظك بدقة.
                    </p>
                </div>
                <div className="text-left flex items-center gap-2">
                    <div className="text-left ml-4 hidden md:block">
                        <span className="text-2xl font-black text-primary">{memorizedCount}</span>
                        <span className="text-sm text-muted-foreground"> / {trackedSurahs.length} سورة</span>
                    </div>

                    {trackedSurahs.length > 0 && (
                        <button
                            onClick={handleDeleteAll}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-500 p-2 rounded-lg transition-colors border border-red-500/20"
                            title="حذف الكل"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}

                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium text-sm"
                    >
                        <Plus size={16} /> <span className="hidden md:inline">إضافة سورة</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trackedSurahs.length === 0 && (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-border/50 rounded-2xl">
                        <BookOpen className="mx-auto text-muted-foreground mb-4 opacity-20" size={64} />
                        <p className="text-muted-foreground font-medium">لم تضف أي سور للحفظ بعد</p>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="mt-4 text-primary hover:underline text-sm font-bold"
                        >
                            + ابدأ بإضافة سورة
                        </button>
                    </div>
                )}

                <AnimatePresence>
                    {trackedSurahs.map(surah => (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            key={surah.id}
                            className={cn(
                                "group p-5 rounded-2xl border transition-all relative overflow-hidden",
                                surah.status === 'completed' ? "bg-primary/5 border-primary/30" : "bg-card border-border hover:border-primary/30"
                            )}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black border shadow-sm",
                                        surah.status === 'completed' ? "bg-primary text-primary-foreground border-primary" : "bg-zinc-100 dark:bg-zinc-800 text-primary border-border"
                                    )}>
                                        {surah.surahNumber}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg">{surah.surahNameAr}</h4>
                                        <p className="text-xs text-muted-foreground font-mono">{surah.totalVerses} آية</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteSurah(surah.id)}
                                    className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                    title="إزالة السورة"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-medium">
                                    <span className="text-muted-foreground">التقدم:</span>
                                    <span className="font-bold text-primary">{Math.round((surah.memorizedVerses / surah.totalVerses) * 100)}%</span>
                                </div>
                                <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                                    <div
                                        className={cn("h-full transition-all duration-500", surah.status === 'completed' ? "bg-green-500" : "bg-primary")}
                                        style={{ width: `${(surah.memorizedVerses / surah.totalVerses) * 100}%` }}
                                    />
                                </div>
                                <div className="flex items-center gap-2 mt-3">
                                    <input
                                        type="number"
                                        min={0}
                                        max={surah.totalVerses}
                                        value={surah.memorizedVerses}
                                        onChange={(e) => updateProgress(surah.id, parseInt(e.target.value) || 0, surah.totalVerses)}
                                        className="w-16 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-border rounded px-2 py-1 text-xs font-mono text-center focus:outline-none focus:ring-1 focus:ring-primary"
                                    />
                                    <span className="text-xs text-muted-foreground">آية محفوظة</span>
                                </div>
                            </div>

                            {
                                surah.status === 'completed' && (
                                    <div className="absolute top-2 left-2">
                                        <Trophy size={16} className="text-yellow-500" />
                                    </div>
                                )
                            }
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Add Surah Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
                        >
                            <div className="p-4 border-b border-border flex justify-between items-center bg-secondary/20">
                                <h3 className="font-bold text-lg">إضافة سورة للحفظ</h3>
                                <button onClick={() => setIsAddModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-4 border-b border-border">
                                <input
                                    type="text"
                                    placeholder="ابحث باسم السورة..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                />
                            </div>

                            <div className="overflow-y-auto flex-1 p-2 custom-scrollbar">
                                {availableSurahs.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-8 text-sm">لا توجد نتائج</p>
                                ) : (
                                    <div className="grid grid-cols-1 gap-1">
                                        {availableSurahs.map(s => (
                                            <button
                                                key={s.number}
                                                onClick={() => handleAddSurah(s)}
                                                className="flex items-center justify-between p-3 hover:bg-secondary rounded-lg transition-colors text-right group"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className="w-8 h-8 rounded-full bg-background border border-border flex items-center justify-center text-xs font-mono text-muted-foreground group-hover:border-primary group-hover:text-primary transition-colors">
                                                        {s.number}
                                                    </span>
                                                    <div>
                                                        <span className="block font-bold text-sm">{s.nameAr}</span>
                                                        <span className="text-xs text-muted-foreground">{s.nameEn}</span>
                                                    </div>
                                                </div>
                                                <span className="text-xs bg-secondary/50 px-2 py-1 rounded text-muted-foreground">
                                                    {s.verses} آية
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div >
    );
}
