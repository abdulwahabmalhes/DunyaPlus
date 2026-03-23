"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Rocket,
    Target,
    Zap,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    Sparkles,
    LayoutDashboard,
    Smartphone
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Step {
    title: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    image?: string;
}

const steps: Step[] = [
    {
        title: "مرحباً بك في عالمك الجديد",
        description: "Dunya+ ليس مجرد تطبيق، بل هو محرك متكامل لقيادة حياتك (الروحية، المالية، والصحية) من مكان واحد.",
        icon: <Rocket className="w-12 h-12" />,
        color: "from-blue-500/20 to-cyan-500/20",
    },
    {
        title: "بناء العادات والنتائج",
        description: "تتبع صلواتك، أدر أموالك بالدرهم، وراقب تحولك الجسدي. كل حركة تقوم بها تمنحك XP لترفع مستواك!",
        icon: <Zap className="w-12 h-12" />,
        color: "from-yellow-500/20 to-orange-500/20",
    },
    {
        title: "التجربة الكاملة في جيبك",
        description: "تم تحسين النظام ليعمل بذكاء على موبايلك. ابدأ الآن رحلة الـ 365 يوم للوصول لنسختك الأفضل.",
        icon: <Smartphone className="w-12 h-12" />,
        color: "from-purple-500/20 to-pink-500/20",
    }
];

export function OnboardingWizard() {
    const [currentStep, setCurrentStep] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const router = useRouter();

    useEffect(() => {
        // Check if onboarding was seen in this session
        const hasSeen = typeof document !== 'undefined' &&
            document.cookie.split('; ').find(row => row.startsWith('onboarding_seen='));

        if (!hasSeen) {
            setIsVisible(true);
        }
    }, []);

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            completeOnboarding();
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const completeOnboarding = async () => {
        try {
            // Set session cookie (expires when browser closes)
            document.cookie = "onboarding_seen=true; path=/; SameSite=Lax";

            // Still call the API to award XP if it's the first time
            await fetch('/api/user/complete-onboarding', { method: 'POST' });

            setIsVisible(false);
        } catch (error) {
            console.error("Failed to complete onboarding:", error);
            setIsVisible(false);
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md" dir="rtl">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-card border border-border w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative"
            >
                {/* Background Glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${steps[currentStep].color} transition-colors duration-500`} />

                <div className="relative z-10 p-8 md:p-12">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ x: 50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -50, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col items-center text-center space-y-6"
                        >
                            <div className="p-6 bg-background/50 rounded-2xl border border-white/10 shadow-xl backdrop-blur-sm">
                                {steps[currentStep].icon}
                            </div>

                            <div className="space-y-3">
                                <h2 className="text-3xl font-black tracking-tight text-foreground">
                                    {steps[currentStep].title}
                                </h2>
                                <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
                                    {steps[currentStep].description}
                                </p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Progress Indicators */}
                    <div className="flex justify-center gap-2 mt-12">
                        {steps.map((_, idx) => (
                            <div
                                key={idx}
                                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentStep ? "w-8 bg-primary" : "w-2 bg-muted"
                                    }`}
                            />
                        ))}
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-between mt-10">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 0}
                            className={`flex items-center gap-2 text-sm font-medium transition-colors ${currentStep === 0 ? "text-muted-foreground/30" : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            <ChevronRight className="w-4 h-4" /> {/* Arabic RTL flip */}
                            السابق
                        </button>

                        <button
                            onClick={handleNext}
                            className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
                        >
                            {currentStep === steps.length - 1 ? (
                                <>
                                    ابدأ الآن رحلتك
                                    <CheckCircle2 className="w-5 h-5" />
                                </>
                            ) : (
                                <>
                                    التالي
                                    <ChevronLeft className="w-4 h-4" /> {/* Arabic RTL flip */}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Skip button visually subtle */}
                <button
                    onClick={completeOnboarding}
                    className="absolute top-4 left-4 text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                >
                    تخطي العرض
                </button>
            </motion.div>
        </div>
    );
}
