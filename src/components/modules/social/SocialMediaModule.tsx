"use client";

import { useState } from "react";
import { useSocial, type ContentPiece } from "@/hooks/useSocial";
import { PlatformTracker } from "./PlatformTracker";
import {
    Plus, PenTool, CheckCircle, Clock, Trash2,
    Lightbulb, Wrench, Send, FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDialog } from "@/components/ui/GlobalDialog";

// All platforms configuration
const PLATFORMS = [
    { value: "youtube", label: "يوتيوب" },
    { value: "instagram", label: "انستغرام" },
    { value: "tiktok", label: "تيكتوك" },
    { value: "facebook", label: "فيسبوك" },
    { value: "linkedin", label: "لينكد إن" },
    { value: "behance", label: "بيهانس" },
    { value: "telegram", label: "تيليجرام" },
    { value: "articles", label: "مقالات" },
];

// Content types
const CONTENT_TYPES = [
    { value: "video", label: "فيديو (طويل)" },
    { value: "reel", label: "ريلز / قصير" },
    { value: "post", label: "منشور نصي" },
    { value: "carousel", label: "كاروسيل (صور)" },
    { value: "article", label: "مقال" },
    { value: "design", label: "تصميم" },
];

// Status columns configuration
const STATUS_COLUMNS = [
    {
        key: "planned",
        label: "فكرة قيد التنفيذ",
        icon: Lightbulb,
        color: "text-yellow-500",
        bgColor: "bg-yellow-500/10",
        borderColor: "border-yellow-500/30"
    },
    {
        key: "in-progress",
        label: "تحضير وانتهاء",
        icon: Wrench,
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/30"
    },
    {
        key: "published",
        label: "تم النشر",
        icon: CheckCircle,
        color: "text-green-500",
        bgColor: "bg-green-500/10",
        borderColor: "border-green-500/30"
    },
];

// Platform colors for badges
const getPlatformStyle = (platform: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
        youtube: { bg: "bg-red-500/10", text: "text-red-500" },
        instagram: { bg: "bg-pink-500/10", text: "text-pink-500" },
        tiktok: { bg: "bg-gray-800/10", text: "text-foreground" },
        facebook: { bg: "bg-blue-600/10", text: "text-blue-600" },
        linkedin: { bg: "bg-blue-500/10", text: "text-blue-500" },
        behance: { bg: "bg-indigo-500/10", text: "text-indigo-500" },
        telegram: { bg: "bg-cyan-500/10", text: "text-cyan-500" },
        articles: { bg: "bg-orange-500/10", text: "text-orange-500" },
    };
    return styles[platform] || { bg: "bg-gray-500/10", text: "text-gray-500" };
};

const getPlatformLabel = (platform: string) => {
    return PLATFORMS.find(p => p.value === platform)?.label || platform;
};

export default function SocialMediaModule() {
    const { showConfirm } = useDialog();
    const { content, loading, addContent, updateContent, deleteContent } = useSocial();
    const [isAdding, setIsAdding] = useState(false);
    const [editingItemId, setEditingItemId] = useState<string | null>(null);

    const [title, setTitle] = useState("");
    const [platform, setPlatform] = useState<string>('youtube');
    const [contentType, setContentType] = useState<string>('video');
    const [status, setStatus] = useState<'planned' | 'in-progress' | 'published'>('planned');

    const handleSaveContent = async () => {
        if (!title) return;

        const itemData = {
            title,
            platform,
            type: contentType,
            status,
            date: new Date().toISOString().split('T')[0],
            notes: "",
        };

        if (editingItemId) {
            await updateContent(editingItemId, itemData);
        } else {
            await addContent(itemData);
        }

        resetForm();
    };

    const handleEdit = (item: ContentPiece) => {
        setEditingItemId(item.id);
        setTitle(item.title);
        setPlatform(item.platform);
        setContentType(item.type);
        setStatus(item.status);
        setIsAdding(true);
    };

    const handleDelete = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف هذا المحتوى؟")) {
            await deleteContent(id);
        }
    };

    const handleStatusChange = async (itemId: string, newStatus: 'planned' | 'in-progress' | 'published') => {
        await updateContent(itemId, { status: newStatus });
    };

    const resetForm = () => {
        setIsAdding(false);
        setEditingItemId(null);
        setTitle("");
        setPlatform('youtube');
        setContentType('video');
        setStatus('planned');
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                        <span className="text-primary">إمبراطورية</span> المحتوى
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        ابتكر. انشر. نافس.
                    </p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsAdding(!isAdding); }}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-bold"
                >
                    <Plus size={20} /> فكرة جديدة
                </button>
            </div>

            {/* Platform Trackers - All 8 platforms */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <PlatformTracker platform="youtube" goal={48} />
                <PlatformTracker platform="instagram" goal={224} />
                <PlatformTracker platform="tiktok" goal={100} />
                <PlatformTracker platform="facebook" goal={100} />
                <PlatformTracker platform="linkedin" goal={160} />
                <PlatformTracker platform="behance" goal={24} />
                <PlatformTracker platform="telegram" goal={100} />
                {/* Articles uses custom tracker */}
                <div className="bg-card border border-border rounded-xl p-5 flex flex-col justify-between shadow-sm hover:border-primary/50 transition-all">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-secondary text-orange-500">
                                <FileText size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">مقالات</h3>
                                <p className="text-xs text-muted-foreground">
                                    {content.filter(c => c.platform === 'articles' && c.status === 'published').length} / 24 مقال
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all"
                            style={{ width: `${Math.min((content.filter(c => c.platform === 'articles' && c.status === 'published').length / 24) * 100, 100)}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Add Content Form */}
            {isAdding && (
                <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-300">
                    <h3 className="font-bold mb-4">{editingItemId ? 'تعديل المحتوى' : 'تسجيل فكرة محتوى'}</h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="lg:col-span-2">
                            <label className="text-xs font-medium text-muted-foreground block mb-1">العنوان / الخطاف</label>
                            <input
                                type="text"
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                placeholder="مثال: كيف تستخدم الذكاء الاصطناعي للإنتاجية..."
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">المنصة</label>
                            <select
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={platform}
                                onChange={(e) => setPlatform(e.target.value)}
                            >
                                {PLATFORMS.map(p => (
                                    <option key={p.value} value={p.value}>{p.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">التنسيق</label>
                            <select
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={contentType}
                                onChange={(e) => setContentType(e.target.value)}
                            >
                                {CONTENT_TYPES.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">الحالة</label>
                            <select
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={status}
                                onChange={(e) => setStatus(e.target.value as 'planned' | 'in-progress' | 'published')}
                            >
                                {STATUS_COLUMNS.map(s => (
                                    <option key={s.key} value={s.key}>{s.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="mt-4 flex justify-end gap-3">
                        <button onClick={resetForm} className="text-sm text-muted-foreground hover:text-foreground">إلغاء</button>
                        <button onClick={handleSaveContent} className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium">
                            {editingItemId ? 'حفظ التعديلات' : 'إضافة للوحة'}
                        </button>
                    </div>
                </div>
            )}

            {/* Kanban Board - 3 Columns */}
            <div className="grid lg:grid-cols-3 gap-6">
                {STATUS_COLUMNS.map(column => {
                    const Icon = column.icon;
                    const columnItems = content.filter(i => i.status === column.key);

                    return (
                        <div key={column.key} className={cn("rounded-xl p-4 border", column.bgColor, column.borderColor)}>
                            <h3 className={cn("font-semibold mb-4 flex items-center gap-2", column.color)}>
                                <Icon size={18} />
                                {column.label}
                                <span className="text-xs bg-background/50 px-2 py-0.5 rounded-full mr-2">
                                    {columnItems.length}
                                </span>
                            </h3>
                            <div className="space-y-3 min-h-[200px]">
                                {columnItems.length === 0 ? (
                                    <p className="text-xs text-center text-muted-foreground py-8">لا توجد عناصر</p>
                                ) : (
                                    columnItems.map(item => (
                                        <ContentCard
                                            key={item.id}
                                            item={item}
                                            onEdit={handleEdit}
                                            onDelete={handleDelete}
                                            onStatusChange={handleStatusChange}
                                        />
                                    ))
                                )}
                                {loading && <p className="text-xs text-center">جاري التحميل...</p>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

interface ContentCardProps {
    item: ContentPiece;
    onEdit: (item: ContentPiece) => void;
    onDelete: (id: string) => void;
    onStatusChange: (id: string, newStatus: 'planned' | 'in-progress' | 'published') => void;
}

function ContentCard({ item, onEdit, onDelete, onStatusChange }: ContentCardProps) {
    const platformStyle = getPlatformStyle(item.platform);

    return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-sm hover:border-primary/30 transition-all cursor-pointer group text-right relative">
            <div className="flex justify-between items-start mb-2">
                <span className={cn("text-[10px] uppercase font-bold px-1.5 py-0.5 rounded", platformStyle.bg, platformStyle.text)}>
                    {getPlatformLabel(item.platform)}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase">{item.type}</span>
            </div>
            <p className="font-medium text-sm leading-tight mb-3 group-hover:text-primary transition-colors">{item.title}</p>

            {/* Quick status change buttons */}
            <div className="flex gap-1 mb-2">
                {STATUS_COLUMNS.map(col => {
                    const isActive = item.status === col.key;
                    return (
                        <button
                            key={col.key}
                            onClick={(e) => { e.stopPropagation(); if (!isActive) onStatusChange(item.id, col.key as any); }}
                            className={cn(
                                "text-[9px] px-2 py-1 rounded transition-all",
                                isActive
                                    ? cn(col.bgColor, col.color, "font-bold")
                                    : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
                            )}
                        >
                            {col.key === 'planned' ? 'فكرة' : col.key === 'in-progress' ? 'تحضير' : 'نُشر'}
                        </button>
                    );
                })}
            </div>

            <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>{item.date}</span>
                <div className="flex gap-2">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                        className="p-1 hover:bg-secondary rounded text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <PenTool size={12} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                        className="p-1 hover:bg-destructive/10 rounded text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
            </div>
        </div>
    );
}
