"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause, Book, Loader2, ArrowRight, ArrowUp, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { SURAHS } from "./surahs";

interface Verse {
    id: number;
    verse_key: string;
    text_uthmani: string;
}

// Single Reciter: Mishari Alafasy (Reliable Server)
const ALAFASY_AUDIO_BASE = "https://server8.mp3quran.net/afs/";

export function QuranReader() {
    const [selectedSurah, setSelectedSurah] = useState<number | null>(null);
    const [verses, setVerses] = useState<Verse[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fontSize, setFontSize] = useState(28);
    const [searchQuery, setSearchQuery] = useState("");

    // Audio State
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);

    // Auto Scroll State
    const [autoScroll, setAutoScroll] = useState(false);
    const scrollInterval = useRef<NodeJS.Timeout | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Filter Surahs
    const filteredSurahs = SURAHS.filter(s =>
        s.name.includes(searchQuery) || s.number.toString().includes(searchQuery)
    );

    // Fetch verses when surah is selected
    useEffect(() => {
        if (!selectedSurah) return;

        const fetchVerses = async () => {
            setLoading(true);
            setError("");
            setVerses([]);

            // Reset audio state immediately
            setIsPlaying(false);
            setAudioUrl(null);

            try {
                // Fetch all verses
                const res = await fetch(`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${selectedSurah}&per_page=300`);
                if (!res.ok) throw new Error("Failed to load verses");
                const data = await res.json();
                setVerses(data.verses);

                // Set Alafasy Audio URL
                const paddedSurah = selectedSurah.toString().padStart(3, '0');
                const url = `${ALAFASY_AUDIO_BASE}${paddedSurah}.mp3`;
                console.log("Setting Audio URL:", url);
                setAudioUrl(url);

            } catch (err: any) {
                console.error(err);
                setError("حدث خطأ أثناء تحميل السورة");
            } finally {
                setLoading(false);
            }
        };

        fetchVerses();
        setAutoScroll(false);

    }, [selectedSurah]);

    // Audio Control
    const togglePlay = () => {
        if (!audioRef.current || !audioUrl) {
            console.warn("Cannot play: Audio ref or URL missing", { hasRef: !!audioRef.current, url: audioUrl });
            return;
        }

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            setAutoScroll(false);
        } else {
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise
                    .then(() => {
                        console.log("Audio playing");
                        setIsPlaying(true);
                        setAutoScroll(true); // Auto-enable scroll on play
                    })
                    .catch(error => {
                        console.error("Playback failed:", error);
                        setIsPlaying(false);
                        alert("تعذر تشغيل الصوت. يرجى التحقق من الاتصال بالإنترنت.");
                    });
            }
        }
    };

    // Auto-Scroll Logic: Fixed interval
    useEffect(() => {
        if (autoScroll && isPlaying) {
            scrollInterval.current = setInterval(() => {
                if (containerRef.current) {
                    // Scroll 1 pixel every 50ms 
                    containerRef.current.scrollTop += 1;
                }
            }, 50);
        } else {
            if (scrollInterval.current) clearInterval(scrollInterval.current);
        }

        return () => {
            if (scrollInterval.current) clearInterval(scrollInterval.current);
        };
    }, [autoScroll, isPlaying]);


    return (
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 min-h-[600px] flex flex-col h-[80vh]">
            <h3 className="text-xl font-bold mb-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <Book className="text-emerald-500" />
                    المصحف الإلكتروني
                </div>
                {selectedSurah && (
                    <div className="flex items-center gap-2">
                        <div className="text-xs text-muted-foreground ml-2 hidden md:block">
                            القارئ: مشاري العفاسي
                        </div>

                        <button
                            onClick={togglePlay}
                            disabled={!audioUrl}
                            className={cn("p-2 rounded-full transition-all", isPlaying ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20")}
                            title={isPlaying ? "إيقاف" : "تشغيل"}
                        >
                            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                        </button>

                        <button onClick={() => setFontSize(p => Math.max(18, p - 2))} className="p-2 bg-secondary rounded-md text-xs hover:bg-secondary/80">A-</button>
                        <button onClick={() => setFontSize(p => Math.min(56, p + 2))} className="p-2 bg-secondary rounded-md text-xs hover:bg-secondary/80">A+</button>
                    </div>
                )}
            </h3>

            {!selectedSurah ? (
                // Surah Selection List
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="relative mb-4">
                        <input
                            type="text"
                            placeholder="بحث عن سورة..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                        />
                        <Search className="absolute left-3 top-3.5 text-muted-foreground w-4 h-4" />
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 animate-in fade-in pb-4">
                            {filteredSurahs.map((surah) => (
                                <button
                                    key={surah.number}
                                    onClick={() => setSelectedSurah(surah.number)}
                                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-border hover:bg-emerald-50 hover:border-emerald-200 dark:hover:bg-emerald-900/10 transition-all group active:scale-95"
                                >
                                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold mb-2 group-hover:bg-emerald-100 group-hover:text-emerald-700 dark:group-hover:bg-emerald-900 dark:group-hover:text-emerald-400">
                                        {surah.number}
                                    </div>
                                    <span className="font-bold font-arabic text-lg">{surah.name}</span>
                                    <span className="text-xs text-muted-foreground">{surah.verses} آية</span>
                                </button>
                            ))}
                        </div>
                        {filteredSurahs.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground">لا توجد سورة بهذا الاسم</div>
                        )}
                    </div>
                </div>
            ) : (
                // Reader View
                <div className="flex flex-col h-full animate-in slide-in-from-right duration-300 overflow-hidden">
                    <div className="flex items-center gap-4 mb-4 pb-4 border-b shrink-0">
                        <button
                            onClick={() => {
                                setSelectedSurah(null);
                                setVerses([]);
                                setIsPlaying(false);
                                setAudioUrl(null);
                            }}
                            className="text-sm flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ArrowRight size={16} />
                            العودة
                        </button>
                        <h4 className="font-bold text-2xl font-arabic text-primary flex-1 text-center">
                            سورة {SURAHS.find(s => s.number === selectedSurah)?.name}
                        </h4>
                        <button
                            onClick={() => setAutoScroll(!autoScroll)}
                            className={cn("text-xs flex items-center gap-1 px-2 py-1 rounded-md transition-colors", autoScroll ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground")}
                            title={autoScroll ? "إيقاف التمرير" : "تفعيل التمرير"}
                        >
                            <ArrowUp size={14} className={autoScroll ? "animate-bounce" : ""} />
                            تمرير
                        </button>
                    </div>

                    {/* Audio Player */}
                    {audioUrl && (
                        <audio
                            ref={audioRef}
                            src={audioUrl}
                            preload="auto"
                            onEnded={() => {
                                setIsPlaying(false);
                                setAutoScroll(false);
                            }}
                            onError={(e) => {
                                console.error("Audio error:", e);
                                setIsPlaying(false);
                            }}
                        />
                    )}

                    {/* Content Area - Scrollable */}
                    <div
                        ref={containerRef}
                        className="flex-1 overflow-y-auto bg-[#fffdf5] dark:bg-[#1a1b26] rounded-xl border p-4 md:p-8 custom-scrollbar relative shadow-inner scroll-smooth"
                    >
                        {loading ? (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
                            </div>
                        ) : error ? (
                            <div className="text-center text-red-500 py-10">{error}</div>
                        ) : (
                            <div
                                className="font-quran leading-[2.8] text-center text-foreground/90 max-w-4xl mx-auto"
                                style={{ fontSize: `${fontSize}px`, fontFamily: "'Amiri', serif" }}
                                dir="rtl"
                            >
                                {/* Bismillah */}
                                {selectedSurah !== 1 && selectedSurah !== 9 && (
                                    <div className="mb-10 font-arabic text-center w-full opacity-80 mt-4 text-emerald-600 dark:text-emerald-400">
                                        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                    </div>
                                )}

                                {/* Verses */}
                                {verses.map((verse) => (
                                    <span key={verse.id} className="inline relative hover:text-emerald-700 transition-colors duration-200">
                                        {verse.text_uthmani}
                                        <span className="inline-flex items-center justify-center w-8 h-8 mx-1 text-[0.45em] border border-emerald-500/30 rounded-full bg-emerald-500/5 text-emerald-600 font-sans align-middle select-none mx-2 mt-1">
                                            {verse.verse_key.split(':')[1]}
                                        </span>
                                    </span>
                                ))}

                                <div className="h-48"></div> {/* Large Spacer for bottom scroll */}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
