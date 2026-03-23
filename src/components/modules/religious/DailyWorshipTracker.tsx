import { useState, useEffect } from "react";
import { usePrayer } from "@/hooks";
import { cn } from "@/lib/utils";
import { Moon, Sun, Sunrise, Sunset, Star, ChevronRight, ChevronLeft, Calendar, AlertCircle } from "lucide-react";
import { format, addDays, subDays, isSameDay, startOfDay } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

import { ar } from "date-fns/locale";

export function DailyWorshipTracker() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const { logs, updateLog: hookUpdateLog, loading } = usePrayer();

    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    const dayLog = logs.find(l => l.date === selectedDateStr);

    const [prayers, setPrayers] = useState<{ [key: string]: boolean }>({
        fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false, sunnah: false
    });

    useEffect(() => {
        if (dayLog) {
            setPrayers({
                fajr: dayLog.fajr,
                dhuhr: dayLog.dhuhr,
                asr: dayLog.asr,
                maghrib: dayLog.maghrib,
                isha: dayLog.isha,
                sunnah: dayLog.sunnah || false
            });
        } else {
            setPrayers({ fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false, sunnah: false });
        }
    }, [dayLog]);

    const togglePrayer = async (key: string) => {
        const newValue = !prayers[key];
        await hookUpdateLog(selectedDateStr, { [key]: newValue });

        // Award XP if prayer is newly completed
        if (newValue) {
            await fetch('/api/user/gamification/award', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: 10, reason: `صلاة ${key}` })
            });
            // Notify sidebar to refresh XP
            window.dispatchEvent(new Event('xpAwarded'));
        }
    };

    // Missed Stats Calculation
    const missedStats = (() => {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const historyLogs = logs.filter(l => l.date >= '2026-01-01' && l.date < todayStr);

        let stats = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, total: 0 };
        const REQUIRED_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

        historyLogs.forEach((log: any) => {
            REQUIRED_PRAYERS.forEach(prayer => {
                if (!log[prayer]) {
                    (stats as any)[prayer]++;
                }
            });
        });

        stats.total = stats.fajr + stats.dhuhr + stats.asr + stats.maghrib + stats.isha;
        return stats;
    })();

    const handlePrevDay = () => setSelectedDate(prev => subDays(prev, 1));
    const handleNextDay = () => {
        const next = addDays(selectedDate, 1);
        if (next <= new Date()) {
            setSelectedDate(next);
        }
    };

    const isToday = isSameDay(selectedDate, new Date());

    const PrayerBtn = ({ label, pKey, icon: Icon }: { label: string, pKey: string, icon: any }) => (
        <button
            onClick={() => togglePrayer(pKey)}
            className={cn(
                "flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-300 relative overflow-hidden group h-32 md:h-auto",
                prayers[pKey]
                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                    : "bg-card/50 border-border hover:border-primary/50 text-muted-foreground hover:bg-card"
            )}
        >
            <div className="z-10 flex flex-col items-center gap-3">
                <Icon size={28} className={cn("transition-transform duration-300 group-hover:scale-110", prayers[pKey] && "text-primary-foreground")} />
                <span className="font-bold text-base tracking-wide font-arabic">{label}</span>
            </div>
            {prayers[pKey] && (
                <motion.div
                    layoutId={`activeGlow-${pKey}`}
                    className="absolute inset-0 bg-white/10 blur-xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                />
            )}
        </button>
    );

    if (!mounted) return null;

    return (
        <div className="space-y-8" dir="rtl">

            {/* Navigation Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card/30 p-4 rounded-2xl border border-border/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-2.5 rounded-xl">
                        <Moon className="text-primary" size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold font-arabic">الصلوات اليومية</h3>
                        <p className="text-sm text-muted-foreground">حافظ على صلتك بالله</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-background p-1.5 rounded-xl border border-border">
                    <button
                        onClick={handlePrevDay}
                        className="p-2 hover:bg-secondary rounded-lg transition-colors text-muted-foreground hover:text-foreground"
                    >
                        <ChevronRight size={20} />
                    </button>

                    <div className="flex items-center gap-2 px-4 py-1.5 min-w-[140px] justify-center font-bold text-sm">
                        <Calendar size={16} className="text-primary" />
                        {format(selectedDate, 'EEEE, d MMMM', { locale: ar })}
                    </div>

                    <button
                        onClick={handleNextDay}
                        disabled={isToday}
                        className={cn(
                            "p-2 rounded-lg transition-colors",
                            isToday ? "opacity-30 cursor-not-allowed text-muted-foreground" : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <ChevronLeft size={20} />
                    </button>
                </div>
            </div>

            {/* Prayer Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <PrayerBtn label="الفجر" pKey="fajr" icon={Sunrise} />
                <PrayerBtn label="الظهر" pKey="dhuhr" icon={Sun} />
                <PrayerBtn label="العصر" pKey="asr" icon={Sun} />
                <PrayerBtn label="المغرب" pKey="maghrib" icon={Sunset} />
                <PrayerBtn label="العشاء" pKey="isha" icon={Moon} />
                <PrayerBtn label="السنن" pKey="sunnah" icon={Star} />
            </div>

            {/* Missed Prayers Stats */}
            {missedStats && missedStats.total > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6"
                >
                    <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
                        <div className="flex items-center gap-4">
                            <div className="bg-red-500/10 p-3 rounded-full">
                                <AlertCircle className="text-red-500" size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-lg text-red-500">لديك صلوات فائتة</h4>
                                <p className="text-sm text-muted-foreground">احرص على قضائها لتكتمل عبادتك.</p>
                            </div>
                        </div>

                        <div className="flex-1 w-full grid grid-cols-2 md:flex md:flex-wrap gap-3">
                            {missedStats.fajr > 0 && <MissedBadge label="الفجر" count={missedStats.fajr} />}
                            {missedStats.dhuhr > 0 && <MissedBadge label="الظهر" count={missedStats.dhuhr} />}
                            {missedStats.asr > 0 && <MissedBadge label="العصر" count={missedStats.asr} />}
                            {missedStats.maghrib > 0 && <MissedBadge label="المغرب" count={missedStats.maghrib} />}
                            {missedStats.isha > 0 && <MissedBadge label="العشاء" count={missedStats.isha} />}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

function MissedBadge({ label, count }: { label: string, count: number }) {
    return (
        <div className="flex items-center gap-2 bg-background border border-red-500/20 px-3 py-1.5 rounded-full text-sm font-medium text-red-500">
            <span>{label}</span>
            <span className="bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full">
                {count}
            </span>
        </div>
    );
}
