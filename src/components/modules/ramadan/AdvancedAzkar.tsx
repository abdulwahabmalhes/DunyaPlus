import { useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { azkarData } from "./azkar-data";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";

type AzkarType = 'morning' | 'evening';

export function AdvancedAzkar() {
    const [type, setType] = useState<AzkarType>('morning');
    const [currentIndex, setCurrentIndex] = useState(0);
    // Track counts for each zikr: { id: count }
    const [counts, setCounts] = useState<Record<number, number>>({});

    const currentList = azkarData[type];
    const currentZikr = currentList[currentIndex];

    // Calculate progress
    const currentCount = counts[currentZikr.id] || 0;
    const targetCount = currentZikr.count;
    const isCompleted = currentCount >= targetCount;

    const totalCompleted = currentList.filter(z => (counts[z.id] || 0) >= z.count).length;
    const totalProgress = (totalCompleted / currentList.length) * 100;

    const handleNext = () => {
        if (currentIndex < currentList.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    const handleCount = () => {
        if (isCompleted) return;
        setCounts(prev => ({
            ...prev,
            [currentZikr.id]: (prev[currentZikr.id] || 0) + 1
        }));
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            {/* Header Tabs */}
            <div className="flex bg-muted p-1 rounded-lg mb-6">
                <button
                    onClick={() => { setType('morning'); setCurrentIndex(0); }}
                    className={cn(
                        "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                        type === 'morning' ? "bg-white text-orange-600 shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    أذكار الصباح ☀️
                </button>
                <button
                    onClick={() => { setType('evening'); setCurrentIndex(0); }}
                    className={cn(
                        "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                        type === 'evening' ? "bg-white text-indigo-600 shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                >
                    أذكار المساء 🌙
                </button>
            </div>

            {/* Progress */}
            <div className="mb-6">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>التقدم العام</span>
                    <span>{Math.round(totalProgress)}%</span>
                </div>
                <Progress value={totalProgress} className="h-2" />
            </div>

            {/* Main Zikr Card */}
            <div className="relative min-h-[300px] flex flex-col items-center justify-center text-center p-6 border rounded-2xl bg-gradient-to-b from-background to-muted/20">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentZikr.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="w-full"
                    >
                        <h3 className="text-2xl md:text-3xl font-arabic leading-loose mb-8 text-foreground">
                            {currentZikr.text}
                        </h3>

                        <div className="flex items-center justify-center gap-4 mb-4">
                            <button
                                onClick={handleCount}
                                disabled={isCompleted}
                                className={cn(
                                    "w-20 h-20 rounded-full flex flex-col items-center justify-center border-4 text-xl font-bold transition-all transform active:scale-95",
                                    isCompleted
                                        ? "border-emerald-500 bg-emerald-50 text-emerald-600"
                                        : "border-primary/20 hover:border-primary bg-background"
                                )}
                            >
                                {isCompleted ? <CheckCircle2 size={32} /> : (
                                    <>
                                        <span>{targetCount - currentCount}</span>
                                        <span className="text-[10px] text-muted-foreground font-normal">متبقي</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="text-sm text-muted-foreground">
                            التكرار: {targetCount} مرات
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-2 pointer-events-none">
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className="p-2 rounded-full bg-background/80 shadow border pointer-events-auto disabled:opacity-30 hover:bg-muted"
                    >
                        <ChevronRight />
                    </button>
                    <button
                        onClick={handleNext}
                        disabled={currentIndex === currentList.length - 1}
                        className="p-2 rounded-full bg-background/80 shadow border pointer-events-auto disabled:opacity-30 hover:bg-muted"
                    >
                        <ChevronLeft />
                    </button>
                </div>
            </div>
        </div>
    );
}
