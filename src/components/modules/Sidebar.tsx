"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutGrid,
    Calendar,
    GraduationCap,
    Briefcase,
    DollarSign,
    Moon,
    Activity,
    Book,
    FileText,
    Share2,
    Menu,
    X,
    LogOut,
    Users,
    Settings,
    ListTodo,
    Target
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navItems = [
    { name: "الرئيسية", href: "/", icon: LayoutGrid, key: "home" },
    { name: "المهام", href: "/tasks", icon: ListTodo, key: "tasks" },
    { name: "التقويم", href: "/calendar", icon: Calendar, key: "calendar" },
    { name: "التعليم", href: "/education", icon: GraduationCap, key: "education" },
    { name: "خدماتي", href: "/teaching", icon: Users, key: "teaching" },
    { name: "التواصل الاجتماعي", href: "/social", icon: Share2, key: "social" },
    { name: "المهنة والعملاء", href: "/career", icon: Briefcase, key: "career" },
    { name: "المالية", href: "/finance", icon: DollarSign, key: "finance" },
    { name: "الدين", href: "/religious", icon: Moon, key: "religious" },
    { name: "العادات", href: "/habits", icon: Activity, key: "habits" },
    { name: "الصحة", href: "/health", icon: Activity, key: "health" },
    { name: "الثقافة", href: "/cultural", icon: Book, key: "cultural" },
    { name: "أهداف السنة", href: "/goals-board", icon: Target, key: "goals-board" },
    { name: "الملاحظات", href: "/notes", icon: FileText, key: "notes" },
    { name: "التحليلات", href: "/analytics", icon: Activity, key: "analytics" },
    { name: "الإعدادات", href: "/settings", icon: Settings, key: "settings" },
];

function LogoutButton() {
    const { logout } = useAuth();
    return (
        <button
            onClick={logout}
            className="flex items-center gap-2 w-full px-3 py-2 text-red-500 hover:bg-red-500/10 rounded-md transition-colors font-medium"
        >
            <LogOut size={16} />
            <span>تسجيل خروج</span>
        </button>
    );
}

export function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { userName, isSectionVisible, getLabel } = useSettings();
    const [userStats, setUserStats] = useState({ xp: 0, level: 1, progress: 0, title: "مبتدئ" });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch('/api/user/gamification');
                if (res.ok) {
                    const data = await res.json();
                    setUserStats(data);
                }
            } catch (error) {
                console.error("Sidebar stats fetch error:", error);
            }
        };

        fetchStats();

        // Listen for XP update events from other components
        window.addEventListener('xpAwarded', fetchStats);
        return () => window.removeEventListener('xpAwarded', fetchStats);
    }, [pathname]); // Also refresh on navigation to show latest progress


    // Hide Sidebar on Authentication Pages
    if (pathname === '/login' || pathname === '/register') return null;


    return (
        <>
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-card rounded-md border border-border"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle Menu"
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <aside className={cn(
                "fixed inset-y-0 right-0 z-40 w-64 bg-card border-l border-border transform transition-transform duration-300 ease-in-out md:translate-x-0 flex flex-col",
                isOpen ? "translate-x-0" : "translate-x-full"
            )}>
                <div className="h-full flex flex-col p-4 overflow-y-auto custom-scrollbar">
                    <div className="mb-6 px-2 text-right shrink-0">
                        {userName ? (
                            <>
                                <div className="flex justify-center mb-2">
                                    <div className="w-16 h-16 relative">
                                        <img
                                            src="/assets/brand/logo.png"
                                            alt="Logo"
                                            className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(45,190,158,0.4)]"
                                        />
                                    </div>
                                </div>
                                <p className="text-lg font-bold text-foreground font-arabic">
                                    أهلاً {userName} 👋
                                </p>
                                <div className="mt-2 space-y-1">
                                    <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                        <span>المستوى {userStats.level}</span>
                                        <span>{userStats.xp} XP</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-1000"
                                            style={{ width: `${userStats.progress}%` }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-yellow-500/80 font-medium">
                                        {userStats.title}
                                    </p>
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center">
                                <div className="relative w-24 h-24 mb-2 group-hover:scale-110 transition-transform duration-500">
                                    <img
                                        src="/assets/brand/logo.png"
                                        alt="Dunya+"
                                        className="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(45,190,158,0.4)]"
                                    />
                                </div>
                                <h1 className="text-xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent font-sans tracking-widest">
                                    DUNYA+
                                </h1>
                                <p className="text-[10px] text-muted-foreground mt-1 font-arabic opacity-80">مسارك نحو الارتقاء</p>
                            </div>
                        )}
                    </div>

                    <nav className="flex-1 space-y-1 shrink-0" dir="rtl">
                        {navItems
                            .filter(item => item.key === "home" || item.key === "settings" || isSectionVisible(item.key))
                            .map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                const label = getLabel(item.key, item.name);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setIsOpen(false)}
                                        className={cn(
                                            "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        )}
                                    >
                                        <Icon size={18} />
                                        {label}
                                    </Link>
                                );
                            })}
                    </nav>

                    <div className="mt-auto px-2 py-4 text-xs text-muted-foreground border-t border-border shrink-0" dir="rtl">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2">
                                <span>الوضع</span>
                                <ThemeToggle />
                            </div>
                            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                        </div>
                        <LogoutButton />
                    </div>
                </div>
            </aside>

            {isOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/50 md:hidden backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
