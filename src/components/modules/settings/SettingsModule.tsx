"use client";

import { useState, useEffect } from "react";
import { Settings, User, Palette, Tag, Trash2, Save, RotateCcw, Eye, EyeOff, Mail, Bell, FileText, PieChart, Lock, Key, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";
import { useDialog } from "@/components/ui/GlobalDialog";

const DEFAULT_LABELS: Record<string, string> = {
    home: "الرئيسية",
    tasks: "المهام",
    calendar: "التقويم",
    education: "التعليم",
    teaching: "خدماتي",
    social: "التواصل الاجتماعي",
    career: "المهنة والعمل",
    finance: "المالية",
    religious: "الدين",
    habits: "العادات",
    health: "الصحة",
    cultural: "الثقافة",
    notes: "الملاحظات",
    analytics: "التحليلات",
    settings: "الإعدادات"
};

const SECTIONS = [
    { key: "tasks", name: "المهام" },
    { key: "calendar", name: "التقويم" },
    { key: "education", name: "التعليم" },
    { key: "teaching", name: "خدماتي" },
    { key: "social", name: "التواصل الاجتماعي" },
    { key: "career", name: "المهنة والعمل" },
    { key: "finance", name: "المالية" },
    { key: "religious", name: "الدين" },
    { key: "habits", name: "العادات" },
    { key: "health", name: "الصحة" },
    { key: "cultural", name: "الثقافة" },
    { key: "notes", name: "الملاحظات" },
    { key: "analytics", name: "التحليلات" },
];

const COLOR_PRESETS = [
    { name: "أخضر", primary: "#22c55e", accent: "#16a34a" },
    { name: "أزرق", primary: "#3b82f6", accent: "#2563eb" },
    { name: "بنفسجي", primary: "#8b5cf6", accent: "#7c3aed" },
    { name: "وردي", primary: "#ec4899", accent: "#db2777" },
    { name: "برتقالي", primary: "#f97316", accent: "#ea580c" },
    { name: "أحمر", primary: "#ef4444", accent: "#dc2626" },
];

export default function SettingsModule() {
    const { showConfirm, showSuccess } = useDialog();
    const { settings, updateSettings, isLoading } = useSettings();
    const [mounted, setMounted] = useState(false);
    const [saving, setSaving] = useState(false);

    const [userName, setUserName] = useState("");
    const [primaryColor, setPrimaryColor] = useState("#22c55e");
    const [visibility, setVisibility] = useState<Record<string, boolean>>({});
    const [labels, setLabels] = useState<Record<string, string>>(DEFAULT_LABELS);
    const [email, setEmail] = useState("");
    const [emailNotifications, setEmailNotifications] = useState({
        weeklyReport: false,
        dailyReminders: false,
        budgetAlerts: false
    });

    // Security State
    const { updateCredentials } = useAuth();
    const [securityUsername, setSecurityUsername] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // PWA State
    const [installPrompt, setInstallPrompt] = useState<any>(null);

    useEffect(() => {
        const handler = (e: any) => {
            e.preventDefault();
            setInstallPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstallClick = async () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        const { outcome } = await installPrompt.userChoice;
        if (outcome === 'accepted') {
            setInstallPrompt(null);
        }
    };

    useEffect(() => {
        setMounted(true);
        if (settings) {
            setUserName(settings.userName || "");
            setPrimaryColor(settings.primaryColor || "#22c55e");
            setLabels(prev => ({ ...prev, ...(settings.sectionLabels as any) }));
            setVisibility((settings.sectionVisibility as any) || {});
            // setEmail(settings.email || ""); // Need to add email to Prisma schema if needed, but for now...
        }
    }, [settings]);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateSettings({
                userName,
                primaryColor,
                sectionLabels: labels,
                sectionVisibility: visibility,
                // email, // If added to schema
            });
            await showSuccess("تم حفظ الإعدادات بنجاح");
        } catch (error) {
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateSecurity = async () => {
        if (newPassword && newPassword !== confirmPassword) {
            await showConfirm("كلمات المرور غير متطابقة", { title: "خطأ", confirmText: "حسناً", type: 'alert' });
            return;
        }

        if (await showConfirm("هل أنت متأكد من تغيير بيانات الدخول؟")) {
            await updateCredentials(securityUsername, newPassword || undefined);
            await showSuccess("تم تحديث بيانات الدخول بنجاح");
        }
    };

    const toggleSection = (key: string) => {
        setVisibility(prev => ({
            ...prev,
            [key]: prev[key] === false ? true : false
        }));
    };

    const handleClearCache = async () => {
        if (await showConfirm("هل أنت متأكد من مسح جميع البيانات؟ هذا سيؤدي لمسح البيانات من الباك-إند أيضاً!", { title: "تنبيه هام", type: "danger", confirmText: "نعم، احذف كل شيء" })) {
            const res = await fetch('/api/admin/clear-data', { method: 'POST' }); // Need to create this
            if (res.ok) {
                await showSuccess("تم مسح جميع البيانات بنجاح!");
                window.location.reload();
            }
        }
    };

    const handleResetLabels = () => {
        setLabels(DEFAULT_LABELS);
    };

    if (!mounted || isLoading) return null;

    return (
        <div className="space-y-8 max-w-4xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="border-b border-border pb-6">
                <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                    <Settings className="text-primary" size={40} />
                    الإعدادات
                </h1>
                <p className="text-muted-foreground text-lg">
                    خصّص تطبيقك حسب رغبتك
                </p>
            </div>

            {/* PWA Install Section */}
            {installPrompt && (
                <div className="bg-gradient-to-l from-primary/10 to-transparent border border-primary/20 rounded-xl p-6 flex justify-between items-center animate-in slide-in-from-top-4">
                    <div>
                        <h2 className="font-bold text-xl flex items-center gap-2 mb-1">
                            <Sparkles size={20} className="text-primary" />
                            تثبيت التطبيق
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            قم بتثبيت التطبيق على جهازك لسهولة الوصول وتجربة أفضل.
                        </p>
                    </div>
                    <button
                        onClick={handleInstallClick}
                        className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                    >
                        تثبيت الآن
                    </button>
                </div>
            )}

            {/* Profile Section */}
            <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
                    <User size={20} className="text-primary" />
                    الملف الشخصي
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground block mb-2">اسمك</label>
                        <input
                            type="text"
                            value={userName}
                            onChange={(e) => setUserName(e.target.value)}
                            placeholder="أدخل اسمك"
                            className="w-full max-w-md bg-secondary border border-border rounded-lg px-4 py-3 text-lg focus:ring-2 focus:ring-primary focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Email & Notifications Section */}
            <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
                    <Mail size={20} className="text-primary" />
                    الإشعارات والبريد الإلكتروني
                </h2>
                <div className="space-y-6">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground block mb-2">البريد الإلكتروني</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="example@domain.com"
                            className="w-full max-w-md bg-secondary border border-border rounded-lg px-4 py-3 text-lg focus:ring-2 focus:ring-primary focus:outline-none"
                            dir="ltr"
                        />
                        <p className="text-xs text-muted-foreground mt-1">سنرسل لك التذكيرات والتقارير إلى هذا البريد.</p>
                    </div>

                    <div className="space-y-3">
                        <label className="text-sm font-medium text-muted-foreground block">تخصيص الإشعارات</label>

                        <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/10 rounded-full text-blue-500">
                                    <Bell size={18} />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">تذكيرات يومية</p>
                                    <p className="text-xs text-muted-foreground">تذكير بالمهام والعادات صباحاً</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={emailNotifications.dailyReminders}
                                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, dailyReminders: e.target.checked }))}
                                />
                                <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/10 rounded-full text-purple-500">
                                    <FileText size={18} />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">التقرير الأسبوعي</p>
                                    <p className="text-xs text-muted-foreground">ملخص أدائك نهاية كل أسبوع</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={emailNotifications.weeklyReport}
                                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, weeklyReport: e.target.checked }))}
                                />
                                <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-500/10 rounded-full text-red-500">
                                    <PieChart size={18} />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">تنبيهات الميزانية</p>
                                    <p className="text-xs text-muted-foreground">عند تجاوز حدود الصرف المحددة</p>
                                </div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={emailNotifications.budgetAlerts}
                                    onChange={(e) => setEmailNotifications(prev => ({ ...prev, budgetAlerts: e.target.checked }))}
                                />
                                <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Colors Section */}
            <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
                    <Palette size={20} className="text-primary" />
                    الألوان
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground block mb-3">اللون الأساسي</label>
                        <div className="flex flex-wrap gap-3">
                            {COLOR_PRESETS.map((preset) => (
                                <button
                                    key={preset.name}
                                    onClick={() => setPrimaryColor(preset.primary)}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all",
                                        primaryColor === preset.primary
                                            ? "border-foreground bg-secondary"
                                            : "border-border hover:border-muted-foreground"
                                    )}
                                >
                                    <div
                                        className="w-5 h-5 rounded-full"
                                        style={{ backgroundColor: preset.primary }}
                                    />
                                    <span className="text-sm">{preset.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground block mb-2">أو اختر لون مخصص</label>
                        <input
                            type="color"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="w-16 h-10 rounded cursor-pointer border-0"
                        />
                    </div>
                </div>
            </div>

            {/* Labels Section */}
            <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-bold text-xl flex items-center gap-2">
                        <Tag size={20} className="text-primary" />
                        أسماء الأقسام
                    </h2>
                    <button
                        onClick={handleResetLabels}
                        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                        <RotateCcw size={14} />
                        استعادة الافتراضي
                    </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(labels).map(([key, value]) => (
                        <div key={key} className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground w-20 text-left font-mono">{key}</span>
                            <input
                                type="text"
                                value={value}
                                onChange={(e) => setLabels({ ...labels, [key]: e.target.value })}
                                className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* Section Visibility */}
            <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
                    <Eye size={20} className="text-primary" />
                    إظهار/إخفاء الأقسام
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                    اختر الأقسام التي تريد إظهارها في القائمة الجانبية
                </p>
                <div className="grid md:grid-cols-2 gap-3">
                    {SECTIONS.map((section) => {
                        const isHidden = visibility[section.key] === false;
                        return (
                            <button
                                key={section.key}
                                onClick={() => toggleSection(section.key)}
                                className={cn(
                                    "flex items-center justify-between px-4 py-3 rounded-lg border transition-all",
                                    isHidden
                                        ? "border-border bg-secondary/50 text-muted-foreground"
                                        : "border-primary/50 bg-primary/10"
                                )}
                            >
                                <span>{section.name}</span>
                                {isHidden ? (
                                    <EyeOff size={18} className="text-muted-foreground" />
                                ) : (
                                    <Eye size={18} className="text-primary" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Security Section */}
            <div className="bg-card border border-border rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
                    <Lock size={20} className="text-primary" />
                    الأمان وتسجيل الدخول
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground block mb-2">اسم المستخدم للدخول</label>
                        <input
                            type="text"
                            value={securityUsername}
                            onChange={(e) => setSecurityUsername(e.target.value)}
                            className="w-full max-w-md bg-secondary border border-border rounded-lg px-4 py-3 text-lg focus:ring-2 focus:ring-primary focus:outline-none"
                            placeholder="اسم المستخدم"
                        />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-muted-foreground block mb-2">كلمة مرور جديدة</label>
                            <div className="relative max-w-md">
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                    placeholder="اتركها فارغة للإبقاء على الحالية"
                                />
                                <Key className="absolute left-3 top-3.5 w-5 h-5 text-muted-foreground" />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground block mb-2">تأكيد كلمة المرور</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-secondary border border-border rounded-lg px-4 py-3 text-lg focus:ring-2 focus:ring-primary focus:outline-none"
                                placeholder="أعد كتابة كلمة المرور"
                            />
                        </div>
                    </div>
                    <div className="pt-2">
                        <button
                            onClick={handleUpdateSecurity}
                            className="text-sm bg-secondary hover:bg-secondary/80 text-foreground px-4 py-2 rounded-lg font-medium transition-colors border border-border"
                        >
                            تحديث بيانات الدخول
                        </button>
                    </div>
                </div>
            </div>



            {/* Danger Zone */}
            <div className="bg-red-950/20 border border-red-900/50 rounded-xl p-6">
                <h2 className="font-bold text-xl mb-4 text-red-500 flex items-center gap-2">
                    <Trash2 size={20} />
                    منطقة الخطر
                </h2>
                <p className="text-muted-foreground mb-4">
                    مسح جميع البيانات المحفوظة محلياً. هذا الإجراء لا يمكن التراجع عنه.
                </p>
                <button
                    onClick={handleClearCache}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                >
                    مسح جميع البيانات
                </button>
            </div>

            {/* Logout (Test) */}
            <div className="flex justify-center mt-8">
                <button
                    onClick={() => {
                        window.location.href = '/login';
                    }}
                    className="text-muted-foreground hover:text-primary text-sm flex items-center gap-2 transition-colors"
                >
                    <User size={16} />
                    تسجيل الخروج (تجربة الواجهة)
                </button>
            </div>

            {/* Save Button */}
            <div className="flex justify-end sticky bottom-4">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                    <Save size={20} />
                    {saving ? "جاري الحفظ..." : "حفظ الإعدادات"}
                </button>
            </div>
        </div >
    );
}
