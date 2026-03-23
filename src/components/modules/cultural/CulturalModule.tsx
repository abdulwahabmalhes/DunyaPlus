"use client";

import { useState, useEffect } from "react";
import { useCultural, type Book, type Podcast, type YouTubeVideo as YoutubeResource, type LanguageLog } from "@/hooks";
import { useSettings } from "@/context/SettingsContext";
import {
    BookOpen, Headphones, Youtube, Languages, Plus,
    Check, Trash2, ExternalLink, Play, Clock,
    Calendar, MoreVertical, Book as BookIcon,
    Target, Edit2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useDialog } from "@/components/ui/GlobalDialog";

export default function CulturalModule() {
    const [activeTab, setActiveTab] = useState<'books' | 'podcasts' | 'youtube' | 'languages'>('books');
    const [isAdding, setIsAdding] = useState(false);
    const { showConfirm, showSuccess } = useDialog();

    const [editingId, setEditingId] = useState<string | null>(null);

    // -- Hooks --
    const {
        books, podcasts, youtubeVideos, languageLogs, loading,
        addBook, updateBook, deleteBook,
        addPodcast, updatePodcast, deletePodcast,
        addYouTubeVideo, updateYouTubeVideo, deleteYouTubeVideo,
        addLanguageLog, updateLanguageLog, deleteLanguageLog
    } = useCultural();

    const { settings, updateSettings } = useSettings();

    const [isMounted, setIsMounted] = useState(false);

    // -- Forms State --
    // Books
    const [bookTitle, setBookTitle] = useState("");
    const [bookAuthor, setBookAuthor] = useState("");
    const [bookFormat, setBookFormat] = useState<Book['format']>('physical');
    const [bookCover, setBookCover] = useState("");
    const [bookLink, setBookLink] = useState("");
    const [bookTotal, setBookTotal] = useState("");

    // Podcasts
    const [podTitle, setPodTitle] = useState("");
    const [podEpisode, setPodEpisode] = useState("");
    const [podCreator, setPodCreator] = useState("");
    const [podLink, setPodLink] = useState("");
    const [podDuration, setPodDuration] = useState("");

    // YouTube
    const [ytTitle, setYtTitle] = useState("");
    const [ytChannel, setYtChannel] = useState("");
    const [ytLink, setYtLink] = useState("");

    // Languages
    const [langName, setLangName] = useState("");
    const [langActivity, setLangActivity] = useState("");
    const [langDuration, setLangDuration] = useState("");

    // -- Goals State --
    const [isEditingGoal, setIsEditingGoal] = useState(false);
    const [tempGoalValue, setTempGoalValue] = useState("");
    const [tempGoalText, setTempGoalText] = useState("");

    useEffect(() => setIsMounted(true), []);

    if (!isMounted || loading) return null;

    // -- Handlers --

    const saveBook = async () => {
        if (!bookTitle || !bookAuthor) return;

        const data = {
            title: bookTitle,
            author: bookAuthor,
            format: bookFormat,
            coverUrl: bookCover,
            link: bookLink,
            status: 'reading' as const,
            currentProgress: 0,
            totalProgress: Number(bookTotal) || 100
        };

        if (editingId) {
            await updateBook(editingId, data);
        } else {
            await addBook(data);
        }
        resetForms();
    };

    const savePodcast = async () => {
        if (!podTitle || !podEpisode) return;

        const data = {
            title: podTitle,
            episode: podEpisode,
            creator: podCreator,
            url: podLink,
            status: 'listening' as const,
            currentProgress: 0,
            totalDuration: Number(podDuration) || 0
        };

        if (editingId) {
            await updatePodcast(editingId, data);
        } else {
            await addPodcast(data);
        }
        resetForms();
    };

    const saveYoutube = async () => {
        if (!ytTitle || !ytLink) return;

        const data = {
            title: ytTitle,
            channel: ytChannel,
            url: ytLink,
            status: 'to_watch' as const,
            addedAt: new Date().toISOString()
        };

        if (editingId) {
            await updateYouTubeVideo(editingId, data);
        } else {
            await addYouTubeVideo(data);
        }
        resetForms();
    };

    const saveLangLog = async () => {
        if (!langName || !langDuration) return;

        const data = {
            date: new Date().toISOString(),
            language: langName,
            activity: langActivity,
            duration: Number(langDuration)
        };

        if (editingId) {
            await updateLanguageLog(editingId, data);
        } else {
            await addLanguageLog(data);
        }
        resetForms();
    };

    const resetForms = () => {
        setIsAdding(false);
        setBookTitle(""); setBookAuthor(""); setBookFormat('physical'); setBookCover(""); setBookLink(""); setBookTotal("");
        setPodTitle(""); setPodEpisode(""); setPodCreator(""); setPodLink(""); setPodDuration("");
        setYtTitle(""); setYtChannel(""); setYtLink("");
        setLangName(""); setLangActivity(""); setLangDuration("");
        setEditingId(null); setIsAdding(false);
    };

    const handleEditBook = (book: Book) => {
        setEditingId(book.id);
        setBookTitle(book.title);
        setBookAuthor(book.author);
        setBookFormat(book.format);
        setBookCover(book.coverUrl || "");
        setBookLink(book.link || "");
        setBookTotal(String(book.totalProgress));
        setIsAdding(true);
    };

    const handleEditPodcast = (pod: Podcast) => {
        setEditingId(pod.id);
        setPodTitle(pod.title);
        setPodEpisode(pod.episode);
        setPodCreator(pod.creator || "");
        setPodLink(pod.url || "");
        setPodDuration(String(pod.totalDuration));
        setIsAdding(true);
    };

    const handleEditYoutube = (yt: YoutubeResource) => {
        setEditingId(yt.id);
        setYtTitle(yt.title);
        setYtChannel(yt.channel || "");
        setYtLink(yt.url || "");
        setIsAdding(true);
    };

    const handleEditLangLog = (log: LanguageLog) => {
        setEditingId(log.id);
        setLangName(log.language);
        setLangActivity(log.activity);
        setLangDuration(String(log.duration));
        setIsAdding(true);
    };

    const deleteItem = async (table: any, id: string) => {
        if (await showConfirm("هل أنت متأكد من الحذف؟")) {
            await table.delete(id);
        }
    };

    // ... (rest of handlers)

    // In render:
    // Update titles: {editingId ? "تعديل" : "إضافة" ...}
    // Update buttons: {editingId ? "حفظ التعديلات" : "حفظ ..."}

    // Pass handlers to cards
    // <BookCard ... onEdit={() => handleEditBook(book)} /> etc.



    const handleUpdateGoal = async () => {
        const updatedGoals = { ...(settings?.culturalGoals as any || {}) };

        if (activeTab === 'books') updatedGoals.booksTarget = Number(tempGoalValue) || 0;
        if (activeTab === 'podcasts') updatedGoals.podcastsTarget = Number(tempGoalValue) || 0;
        if (activeTab === 'youtube') updatedGoals.youtubeTarget = Number(tempGoalValue) || 0;
        if (activeTab === 'languages') updatedGoals.languageGoal = tempGoalText;

        await updateSettings({ culturalGoals: updatedGoals });
        setIsEditingGoal(false);
        setTempGoalValue("");
        setTempGoalText("");
    };

    const openGoalEdit = (currentVal: any) => {
        if (activeTab === 'languages') {
            setTempGoalText(currentVal || "");
        } else {
            setTempGoalValue(String(currentVal || 0));
        }
        setIsEditingGoal(true);
    };

    // Styling strings
    const inputClass = "bg-[#0a0a0a] border border-primary text-white placeholder:text-gray-500 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all";
    const labelClass = "text-primary font-bold mb-2 block";

    const getGoalCard = () => {
        const goals = settings?.culturalGoals as any;
        if (activeTab === 'books') {
            const target = goals?.booksTarget || 0;
            const current = books.filter(b => b.status === 'completed').length;
            return <GoalProgressCard title="هدف القراءة السنوي" current={current} target={target} unit="كتاب" onEdit={() => openGoalEdit(target)} />;
        }
        if (activeTab === 'podcasts') {
            const target = goals?.podcastsTarget || 0;
            const current = podcasts.filter(p => p.status === 'completed').length;
            return <GoalProgressCard title="هدف الاستماع" current={current} target={target} unit="حلقة" onEdit={() => openGoalEdit(target)} />;
        }
        if (activeTab === 'youtube') {
            const target = goals?.youtubeTarget || 0;
            const current = youtubeVideos.filter(y => y.status === 'watched').length;
            return <GoalProgressCard title="هدف المشاهدة" current={current} target={target} unit="فيديو" onEdit={() => openGoalEdit(target)} />;
        }
        if (activeTab === 'languages') {
            const goal = goals?.languageGoal || "غير محدد";
            return (
                <div className="bg-card border border-primary/20 rounded-xl p-6 mb-6 flex justify-between items-center shadow-lg bg-gradient-to-l from-primary/5 to-transparent">
                    <div>
                        <h3 className="text-primary font-bold text-lg mb-1 flex items-center gap-2">
                            <Target size={20} /> هدف تعلم اللغات
                        </h3>
                        <p className="text-xl font-medium text-white">{goal}</p>
                    </div>
                    <button onClick={() => openGoalEdit(goal)} className="p-2 hover:bg-white/10 rounded-full text-primary transition-colors">
                        <Edit2 size={20} />
                    </button>
                </div>
            );
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                        <Languages className="text-primary" size={40} />
                        التوسع الثقافي
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        مكتبتك الشاملة: كتب، بودكاست، يويتوب، ولغات.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <TabButton active={activeTab === 'books'} onClick={() => setActiveTab('books')} icon={<BookIcon size={16} />} label="الكتب" />
                    <TabButton active={activeTab === 'podcasts'} onClick={() => setActiveTab('podcasts')} icon={<Headphones size={16} />} label="بودكاست" />
                    <TabButton active={activeTab === 'youtube'} onClick={() => setActiveTab('youtube')} icon={<Youtube size={16} />} label="يوتيوب" />
                    <TabButton active={activeTab === 'languages'} onClick={() => setActiveTab('languages')} icon={<Languages size={16} />} label="اللغات" />

                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="mr-2 p-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
                    >
                        <Plus size={20} />
                    </button>
                    <button
                        onClick={() => {
                            const { refresh } = useCultural();
                            refresh();
                        }}
                        className="p-2 hover:bg-white/10 rounded-lg text-primary transition-colors"
                        title="تحديث البيانات"
                    >
                        <Clock size={20} />
                    </button>
                </div>
            </div>

            {/* Goal Section */}
            {getGoalCard()}

            {/* Edit Goal Dialog */}
            {isEditingGoal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#0a0a0a] border border-primary p-6 rounded-xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                        <h3 className="text-primary font-bold text-xl mb-4">تحديد الهدف</h3>
                        {activeTab === 'languages' ? (
                            <div className="space-y-4">
                                <label className="block text-white text-sm">ما الذي تريد دراسته؟ (مثال: إتقان الإنجليزية)</label>
                                <input
                                    className={inputClass + " w-full"}
                                    value={tempGoalText}
                                    onChange={e => setTempGoalText(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <label className="block text-white text-sm">حدد العدد المستهدف:</label>
                                <input
                                    type="number"
                                    className={inputClass + " w-full"}
                                    value={tempGoalValue}
                                    onChange={e => setTempGoalValue(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        )}
                        <div className="flex gap-3 mt-6">
                            <button onClick={handleUpdateGoal} className="flex-1 bg-primary text-black font-bold py-2 rounded-lg hover:opacity-90">حفظ الهدف</button>
                            <button onClick={() => setIsEditingGoal(false)} className="flex-1 bg-white/10 text-white font-medium py-2 rounded-lg hover:bg-white/20">إلغاء</button>
                        </div>
                    </div>
                </div>
            )}


            {/* Add/Edit Form Area */}
            {isAdding && (
                <div className="bg-[#050505] border border-primary p-6 rounded-xl animate-in slide-in-from-top-2 shadow-2xl shadow-primary/10 relative mb-8">
                    <button onClick={() => { setIsAdding(false); setEditingId(null); }} className="absolute top-4 left-4 text-muted-foreground hover:text-red-500 transition-colors">✕</button>
                    <h3 className="font-bold mb-6 text-xl text-primary flex items-center gap-2">
                        {editingId ? <Edit2 size={20} /> : <Plus size={20} />}
                        {activeTab === 'books' && (editingId ? "تعديل كتاب" : "إضافة كتاب جديد")}
                        {activeTab === 'podcasts' && (editingId ? "تعديل بودكاست" : "إضافة حلقة بودكاست")}
                        {activeTab === 'youtube' && (editingId ? "تعديل فيديو" : "إضافة فيديو يوتيوب")}
                        {activeTab === 'languages' && (editingId ? "تعديل جلسة" : "تسجيل جلسة لغة")}
                    </h3>

                    {activeTab === 'books' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className={labelClass}>عنوان الكتاب</label>
                                <input className={cn(inputClass, "w-full")} placeholder="أدخل العنوان..." value={bookTitle} onChange={e => setBookTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>المؤلف</label>
                                <input className={cn(inputClass, "w-full")} placeholder="اسم الكاتب..." value={bookAuthor} onChange={e => setBookAuthor(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>الصيغة</label>
                                <select className={cn(inputClass, "w-full")} value={bookFormat} onChange={(e: any) => setBookFormat(e.target.value)}>
                                    <option value="physical">ورقي 📖</option>
                                    <option value="digital">رقمي (PDF/Kindle) 📱</option>
                                    <option value="audio">صوتي 🎧</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>عدد الصفحات / الفصول</label>
                                <input className={cn(inputClass, "w-full")} placeholder="0" type="number" value={bookTotal} onChange={e => setBookTotal(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>رابط (اختياري)</label>
                                <input className={cn(inputClass, "w-full")} placeholder="رابط PDF أو صوتي..." value={bookLink} onChange={e => setBookLink(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>صورة الغلاف (اختياري)</label>
                                <input className={cn(inputClass, "w-full")} placeholder="رابط الصورة..." value={bookCover} onChange={e => setBookCover(e.target.value)} />
                            </div>
                            <button onClick={saveBook} className="btn-primary md:col-span-2 mt-2 w-full py-3 text-lg">{editingId ? "حفظ التعديلات" : "حفظ الكتاب"}</button>
                        </div>
                    )}

                    {activeTab === 'podcasts' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className={labelClass}>اسم البودكاست</label>
                                <input className={cn(inputClass, "w-full")} placeholder="مثال: فنجان..." value={podTitle} onChange={e => setPodTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>عنوان الحلقة</label>
                                <input className={cn(inputClass, "w-full")} placeholder="عنوان الحلقة..." value={podEpisode} onChange={e => setPodEpisode(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>المضيف / القناة</label>
                                <input className={cn(inputClass, "w-full")} placeholder="اسم المضيف..." value={podCreator} onChange={e => setPodCreator(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>المدة (دقيقة)</label>
                                <input className={cn(inputClass, "w-full")} placeholder="0" type="number" value={podDuration} onChange={e => setPodDuration(e.target.value)} />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>رابط الحلقة</label>
                                <input className={cn(inputClass, "w-full")} placeholder="Link..." value={podLink} onChange={e => setPodLink(e.target.value)} />
                            </div>
                            <button onClick={savePodcast} className="btn-primary md:col-span-2 mt-2 w-full py-3 text-lg">{editingId ? "حفظ التعديلات" : "حفظ البودكاست"}</button>
                        </div>
                    )}

                    {activeTab === 'youtube' && (
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className={labelClass}>عنوان الفيديو</label>
                                <input className={cn(inputClass, "w-full")} placeholder="العنوان..." value={ytTitle} onChange={e => setYtTitle(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>اسم القناة</label>
                                <input className={cn(inputClass, "w-full")} placeholder="اسم القناة..." value={ytChannel} onChange={e => setYtChannel(e.target.value)} />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>رابط الفيديو</label>
                                <input className={cn(inputClass, "w-full")} placeholder="youtube.com/..." value={ytLink} onChange={e => setYtLink(e.target.value)} />
                            </div>
                            <button onClick={saveYoutube} className="btn-primary md:col-span-2 mt-2 w-full py-3 text-lg">{editingId ? "حفظ التعديلات" : "حفظ الفيديو"}</button>
                        </div>
                    )}

                    {activeTab === 'languages' && (
                        <div className="grid md:grid-cols-4 gap-6 items-end">
                            <div>
                                <label className={labelClass}>اللغة</label>
                                <input className={cn(inputClass, "w-full")} placeholder="إنجليزي..." value={langName} onChange={e => setLangName(e.target.value)} />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>النشاط</label>
                                <input className={cn(inputClass, "w-full")} placeholder="قراءة، استماع،..." value={langActivity} onChange={e => setLangActivity(e.target.value)} />
                            </div>
                            <div>
                                <label className={labelClass}>المدة (د)</label>
                                <input className={cn(inputClass, "w-full")} placeholder="60" type="number" value={langDuration} onChange={e => setLangDuration(e.target.value)} />
                            </div>
                            <button onClick={saveLangLog} className="btn-primary md:col-span-4 mt-2 w-full py-3 text-lg">{editingId ? "حفظ التعديلات" : "تسجيل الجلسة"}</button>
                        </div>
                    )}
                </div>
            )}

            {/* Content Display */}
            <div className="min-h-[400px]">
                {activeTab === 'books' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {books.map(book => (
                            <BookCard
                                key={book.id}
                                book={book}
                                onDelete={async () => {
                                    if (await showConfirm("هل أنت متأكد من حذف هذا الكتاب؟")) {
                                        await deleteBook(book.id);
                                    }
                                }}
                                onEdit={() => handleEditBook(book)}
                                onUpdateProgress={async (val) => {
                                    await updateBook(book.id, {
                                        currentProgress: val,
                                        status: val >= book.totalProgress ? 'completed' : 'reading'
                                    });
                                }}
                            />
                        ))}
                    </div>
                )}

                {activeTab === 'podcasts' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {podcasts.map(pod => (
                            <PodcastCard
                                key={pod.id}
                                podcast={pod}
                                onDelete={async () => {
                                    if (await showConfirm("هل أنت متأكد من حذف هذه الحلقة؟")) {
                                        await deletePodcast(pod.id);
                                    }
                                }}
                                onEdit={() => handleEditPodcast(pod)}
                            />
                        ))}
                    </div>
                )}

                {activeTab === 'youtube' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {youtubeVideos.map(yt => (
                            <YoutubeCard
                                key={yt.id}
                                video={yt}
                                onDelete={async () => {
                                    if (await showConfirm("هل أنت متأكد من حذف هذا الفيديو؟")) {
                                        await deleteYouTubeVideo(yt.id);
                                    }
                                }}
                                onEdit={() => handleEditYoutube(yt)}
                            />
                        ))}
                    </div>
                )}

                {activeTab === 'languages' && (
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="bg-gradient-to-br from-blue-500/10 to-transparent p-6 rounded-xl border border-blue-500/20">
                                <h3 className="font-bold text-blue-500 mb-2">جلسات هذا الشهر</h3>
                                <p className="text-3xl font-black">{languageLogs.length}</p>
                            </div>
                        </div>

                        <div className="bg-card border border-border rounded-xl overflow-hidden">
                            <table className="w-full text-right">
                                <thead className="bg-secondary/50 border-b border-border">
                                    <tr>
                                        <th className="p-4 font-medium text-muted-foreground text-sm">التاريخ</th>
                                        <th className="p-4 font-medium text-muted-foreground text-sm">اللغة</th>
                                        <th className="p-4 font-medium text-muted-foreground text-sm">النشاط</th>
                                        <th className="p-4 font-medium text-muted-foreground text-sm text-left">المدة</th>
                                        <th className="w-10"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    {languageLogs.map(log => (
                                        <tr key={log.id} className="hover:bg-secondary/20 transition-colors group">
                                            <td className="p-4 text-sm">{format(new Date(log.date), 'd MMM')}</td>
                                            <td className="p-4 font-bold">{log.language}</td>
                                            <td className="p-4 text-sm text-muted-foreground">{log.activity}</td>
                                            <td className="p-4 text-left font-mono">{log.duration} دقيقة</td>
                                            <td className="p-4 text-left flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEditLangLog(log)} className="text-blue-500 hover:text-blue-400">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={async () => {
                                                    if (await showConfirm("هل أنت متأكد من الحذف؟")) {
                                                        deleteLanguageLog(log.id);
                                                    }
                                                }} className="text-red-500 hover:text-red-400">
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {languageLogs.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-8 text-center text-muted-foreground italic">لا توجد جلسات لغة مسجلة بعد.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// -- Sub-Components --

function GoalProgressCard({ title, current, target, unit, onEdit }: { title: string, current: number, target: number, unit: string, onEdit: () => void }) {
    const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0;

    return (
        <div className="bg-card border border-primary/20 rounded-xl p-6 mb-6 relative overflow-hidden shadow-lg bg-gradient-to-l from-primary/5 to-transparent">
            <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                    <h3 className="text-primary font-bold text-lg flex items-center gap-2">
                        <Target size={20} /> {title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                        أنجزت <span className="text-white font-bold">{current}</span> من أصل <span className="text-white font-bold">{target}</span> {unit}
                    </p>
                </div>
                <button onClick={onEdit} className="p-2 hover:bg-white/10 rounded-full text-primary transition-colors">
                    <Edit2 size={20} />
                </button>
            </div>

            <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/5 relative z-10">
                <div
                    className="h-full bg-primary shadow-[0_0_10px_rgba(34,197,94,0.5)] transition-all duration-1000 ease-out flex items-center justify-end px-2"
                    style={{ width: `${progress}%` }}
                >
                    {progress > 5 && <span className="text-[10px] text-black font-bold">{Math.round(progress)}%</span>}
                </div>
            </div>
        </div>
    );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                active ? "bg-card shadow-sm text-primary ring-1 ring-border" : "text-muted-foreground hover:bg-secondary/50"
            )}
        >
            {icon}
            {label}
        </button>
    );
}

function BookCard({ book, onDelete, onEdit, onUpdateProgress }: { book: Book, onDelete: () => void, onEdit: () => void, onUpdateProgress: (val: number) => void }) {
    return (
        <div className="group bg-card border border-border rounded-xl p-4 flex gap-4 transition-all hover:shadow-md">
            {/* Cover */}
            <div className="w-24 h-36 bg-secondary rounded-lg shrink-0 overflow-hidden relative">
                {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <BookIcon size={32} opacity={0.5} />
                    </div>
                )}
                {book.format === 'audio' && <div className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full"><Headphones size={12} /></div>}
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="font-bold line-clamp-1" title={book.title}>{book.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{book.author}</p>
                    {book.link && (
                        <a href={book.link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline flex items-center gap-1 mt-1">
                            <ExternalLink size={10} /> فتح الكتاب
                        </a>
                    )}
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{Math.round((book.currentProgress / book.totalProgress) * 100)}%</span>
                        <span>{book.totalProgress} / {book.currentProgress}</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${(book.currentProgress / book.totalProgress) * 100}%` }} />
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => onUpdateProgress(book.currentProgress + 10)} className="text-xs bg-secondary hover:bg-secondary/80 px-2 py-1 rounded">
                            +10
                        </button>
                        <div className="flex-1" />
                        <button onClick={onEdit} className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Edit2 size={16} />
                        </button>
                        <button onClick={onDelete} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PodcastCard({ podcast, onDelete, onEdit }: { podcast: Podcast, onDelete: () => void, onEdit: () => void }) {
    return (
        <div className="group bg-card border border-border rounded-xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-600 shrink-0">
                <Headphones size={24} />
            </div>
            <div className="flex-1">
                <div className="flex justify-between items-start">
                    <div>
                        <h4 className="font-bold text-sm">{podcast.episode}</h4>
                        <p className="text-xs text-muted-foreground">{podcast.title} • {podcast.creator}</p>
                    </div>
                    {podcast.url && (
                        <a href={podcast.url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                            <ExternalLink size={16} />
                        </a>
                    )}
                </div>
                {/* Simple Progres Bar for visual */}
                <div className="mt-2 h-1 bg-secondary rounded-full overflow-hidden w-full max-w-[200px]">
                    <div className="h-full bg-purple-500" style={{ width: `${podcast.totalDuration > 0 ? (podcast.currentProgress / podcast.totalDuration) * 100 : 0}%` }} />
                </div>
            </div>
            <div className="flex flex-col gap-2 items-center">
                <button onClick={onEdit} className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Edit2 size={16} />
                </button>
                <button onClick={onDelete} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
}

function YoutubeCard({ video, onDelete, onEdit }: { video: YoutubeResource, onDelete: () => void, onEdit: () => void }) {
    return (
        <div className="group bg-card border border-border rounded-xl p-4 flex gap-4 hover:border-red-500/30 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center text-red-600 shrink-0">
                <Youtube size={20} />
            </div>
            <div className="flex-1 overflow-hidden">
                <h4 className="font-bold text-sm truncate">{video.title}</h4>
                <p className="text-xs text-muted-foreground truncate">{video.channel}</p>
                <div className="flex gap-2 mt-2">
                    <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-xs bg-red-600 text-white px-3 py-1 rounded-full flex items-center gap-1 w-fit hover:bg-red-700">
                        <Play size={10} fill="currentColor" /> مشاهدة
                    </a>
                </div>
            </div>
            <div className="flex flex-col gap-2 justify-start">
                <button onClick={onEdit} className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Edit2 size={16} />
                </button>
                <button onClick={onDelete} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
}
