"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/db";
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Rocket,
    Sparkles,
    Target,
    LayoutGrid,
    ListTodo,
    Calendar,
    GraduationCap,
    DollarSign,
    Activity,
    Moon,
    Heart,
    SkipForward
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { v4 as uuidv4 } from "uuid";

interface OnboardingWizardProps {
    onComplete?: () => void;
}

// Step content configuration
const TOUR_STEPS = [
    {
        id: "welcome",
        icon: Rocket,
        iconBg: "bg-primary/20",
        iconColor: "text-primary",
        title: "مرحباً بك في نظام الحياة",
        subtitle: "رحلتك نحو التحول الجذري تبدأ الآن",
        description: "هذا النظام مصمم لمساعدتك في إدارة جميع جوانب حياتك بفاعلية وتحقيق أهدافك.",
        features: []
    },
    {
        id: "dashboard",
        icon: LayoutGrid,
        iconBg: "bg-blue-500/20",
        iconColor: "text-blue-500",
        title: "لوحة التحكم الذكية",
        subtitle: "نظرة شاملة على يومك",
        description: "تابع تقدمك اليومي، إحصائياتك، ومهامك من مكان واحد.",
        features: [
            { icon: Target, text: "عرض أهدافك الرئيسية" },
            { icon: Activity, text: "إحصائيات وتحليلات فورية" },
            { icon: Calendar, text: "نظرة سريعة على جدولك" }
        ]
    },
    {
        id: "productivity",
        icon: ListTodo,
        iconBg: "bg-purple-500/20",
        iconColor: "text-purple-500",
        title: "الإنتاجية والتنظيم",
        subtitle: "إدارة مهامك وعاداتك",
        description: "نظّم مهامك اليومية، تتبع عاداتك الإيجابية، وخطط لأسبوعك بفاعلية.",
        features: [
            { icon: ListTodo, text: "إدارة المهام بأولويات" },
            { icon: Calendar, text: "تقويم متكامل" },
            { icon: Activity, text: "تتبع العادات اليومية" }
        ]
    },
    {
        id: "development",
        icon: GraduationCap,
        iconBg: "bg-green-500/20",
        iconColor: "text-green-500",
        title: "التطوير الذاتي",
        subtitle: "استثمر في نفسك",
        description: "تابع تعلمك، طوّر مهاراتك، وحافظ على صحتك.",
        features: [
            { icon: GraduationCap, text: "تتبع الكورسات والتعلم" },
            { icon: DollarSign, text: "إدارة المالية الشخصية" },
            { icon: Heart, text: "متابعة الصحة واللياقة" }
        ]
    },
    {
        id: "spiritual",
        icon: Moon,
        iconBg: "bg-amber-500/20",
        iconColor: "text-amber-500",
        title: "الجانب الروحي والثقافي",
        subtitle: "غذِّ روحك وعقلك",
        description: "تابع عباداتك، تلاوة القرآن، وقراءاتك الثقافية.",
        features: [
            { icon: Moon, text: "تتبع الصلوات والأذكار" },
            { icon: Target, text: "متابعة حفظ القرآن" },
            { icon: GraduationCap, text: "سجل الكتب والقراءات" }
        ]
    },
    {
        id: "goal",
        icon: Sparkles,
        iconBg: "bg-rose-500/20",
        iconColor: "text-rose-500",
        title: "ما هو هدفك الأساسي؟",
        subtitle: "حدد أهم هدف تريد تحقيقه",
        description: "اكتب هدفك الرئيسي لنضعه أمام عينيك دائماً (اختياري).",
        features: [],
        hasInput: true
    }
];

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
    const [step, setStep] = useState(0);
    const [primaryGoal, setPrimaryGoal] = useState("");
    const [isVisible, setIsVisible] = useState(false);
    const [loading, setLoading] = useState(true);
    const { user, isAuthenticated } = useAuth();

    // Check if onboarding is needed - ONLY after user is authenticated
    useEffect(() => {
        const checkOnboarding = async () => {
            // Don't show onboarding if user is not authenticated yet
            if (!isAuthenticated) {
                setLoading(false);
                return;
            }

            // Check if onboarding was seen in this session via cookie
            const hasSeen = typeof document !== 'undefined' &&
                document.cookie.split('; ').find(row => row.startsWith('onboarding_seen='));

            if (!hasSeen) {
                setIsVisible(true);
            }
            setLoading(false);
        };
        checkOnboarding();
    }, [isAuthenticated]);

    const totalSteps = TOUR_STEPS.length;
    const currentStep = TOUR_STEPS[step];

    const handleNext = () => {
        if (step < totalSteps - 1) {
            setStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (step > 0) {
            setStep(prev => prev - 1);
        }
    };

    const handleSkip = async () => {
        await finishOnboarding();
    };

    const finishOnboarding = async () => {
        const existingSettings = await db.settings.get("user_settings");

        await db.settings.put({
            id: "user_settings",
            userName: user?.name || existingSettings?.userName || "",
            primaryColor: existingSettings?.primaryColor || "#22c55e",
            accentColor: existingSettings?.accentColor || "#16a34a",
            sidebarLabels: existingSettings?.sidebarLabels || {},
            hiddenSections: existingSettings?.hiddenSections || [],
            createdAt: existingSettings?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            hasCompletedOnboarding: true
        });

        // Add the Primary Goal if provided
        if (primaryGoal.trim()) {
            await db.goals.add({
                id: uuidv4(),
                title: primaryGoal,
                description: "هدفي الأساسي (من الجولة التعريفية)",
                category: "other",
                completed: false,
                createdAt: new Date().toISOString(),
                type: "annual",
                status: "active"
            } as any);
        }

        // Set session cookie (expires when browser closes)
        document.cookie = "onboarding_seen=true; path=/; SameSite=Lax";

        setIsVisible(false);
        if (onComplete) onComplete();
        window.location.reload();
    };

    const handleFinish = async () => {
        await finishOnboarding();
    };

    if (loading || !isVisible) return null;

    const Icon = currentStep.icon;
    const isLastStep = step === totalSteps - 1;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-card w-full max-w-2xl rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col min-h-[550px] animate-in zoom-in-95 duration-300">

                {/* Progress Bar */}
                <div className="h-2 bg-secondary w-full">
                    <div
                        className="h-full bg-primary transition-all duration-500 ease-out"
                        style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
                    />
                </div>

                {/* Step Indicators */}
                <div className="flex justify-center gap-2 pt-4 px-4">
                    {TOUR_STEPS.map((_, idx) => (
                        <div
                            key={idx}
                            className={cn(
                                "w-2 h-2 rounded-full transition-all duration-300",
                                idx === step
                                    ? "bg-primary w-6"
                                    : idx < step
                                        ? "bg-primary/60"
                                        : "bg-muted"
                            )}
                        />
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 p-8 flex flex-col items-center justify-center text-center space-y-6">
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4 w-full max-w-md" key={step}>
                        {/* Icon */}
                        <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mx-auto", currentStep.iconBg)}>
                            <Icon className={cn("w-10 h-10", currentStep.iconColor)} />
                        </div>

                        {/* Welcome with username */}
                        {step === 0 && user?.name && (
                            <p className="text-2xl font-bold text-primary">
                                أهلاً {user.name} 👋
                            </p>
                        )}

                        {/* Title & Description */}
                        <h2 className="text-3xl font-black tracking-tight">{currentStep.title}</h2>
                        <p className="text-lg text-muted-foreground font-medium">{currentStep.subtitle}</p>
                        <p className="text-muted-foreground leading-relaxed">{currentStep.description}</p>

                        {/* Features List */}
                        {currentStep.features.length > 0 && (
                            <div className="space-y-3 pt-4">
                                {currentStep.features.map((feature, idx) => {
                                    const FeatureIcon = feature.icon;
                                    return (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-3 bg-secondary/50 rounded-lg p-3 text-right"
                                            style={{ animationDelay: `${idx * 100}ms` }}
                                        >
                                            <FeatureIcon className="w-5 h-5 text-primary shrink-0" />
                                            <span className="text-sm font-medium">{feature.text}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Goal Input (Last Step) */}
                        {currentStep.hasInput && (
                            <div className="pt-4 w-full">
                                <textarea
                                    value={primaryGoal}
                                    onChange={(e) => setPrimaryGoal(e.target.value)}
                                    className="w-full h-28 p-4 text-lg rounded-xl border border-border bg-secondary/50 focus:ring-2 focus:ring-primary focus:outline-none resize-none text-center"
                                    placeholder="مثلاً: حفظ القرآن، بناء مشروع، خسارة 20 كجم..."
                                    autoFocus
                                />
                                <p className="text-sm text-muted-foreground mt-2">يمكنك تخطي هذا لاحقاً</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-6 bg-secondary/30 border-t border-border flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        {step > 0 && (
                            <button
                                onClick={handleBack}
                                className="text-muted-foreground hover:text-foreground flex items-center gap-2 px-4 py-2 rounded-lg transition-colors"
                            >
                                <ArrowRight size={20} />
                                السابق
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Skip Button */}
                        {!isLastStep && (
                            <button
                                onClick={handleSkip}
                                className="text-muted-foreground hover:text-foreground flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm"
                            >
                                <SkipForward size={16} />
                                تخطي
                            </button>
                        )}

                        {/* Next / Finish Button */}
                        {!isLastStep ? (
                            <button
                                onClick={handleNext}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-primary/20"
                            >
                                التالي
                                <ArrowLeft size={20} />
                            </button>
                        ) : (
                            <button
                                onClick={handleFinish}
                                className="bg-green-600 text-white hover:bg-green-700 flex items-center gap-2 px-10 py-3 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-green-600/30 animate-pulse"
                            >
                                ابدأ الرحلة
                                <CheckCircle2 size={24} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
