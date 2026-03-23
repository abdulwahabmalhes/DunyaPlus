"use client";

import { createContext, useContext, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertCircle, CheckCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type DialogType = 'alert' | 'confirm' | 'success' | 'danger';

interface DialogOptions {
    title?: string;
    confirmText?: string;
    cancelText?: string;
    type?: DialogType;
}

interface DialogContextType {
    showAlert: (message: string, options?: DialogOptions) => Promise<void>;
    showConfirm: (message: string, options?: DialogOptions) => Promise<boolean>;
    showSuccess: (message: string) => Promise<void>;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export function useDialog() {
    const context = useContext(DialogContext);
    if (!context) {
        throw new Error("useDialog must be used within a GlobalDialogProvider");
    }
    return context;
}

export function GlobalDialogProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [type, setType] = useState<DialogType>('alert');
    const [options, setOptions] = useState<DialogOptions>({});

    // We use refs to store the promise resolution functions so they persist across renders
    const resolveRef = useRef<(value: boolean | PromiseLike<boolean>) => void>(() => { });

    const openDialog = useCallback((msg: string, dialogType: DialogType, opts: DialogOptions = {}) => {
        return new Promise<boolean>((resolve) => {
            setMessage(msg);
            setType(dialogType);
            setOptions(opts);
            setIsOpen(true);
            resolveRef.current = resolve;
        });
    }, []);

    const showAlert = useCallback(async (msg: string, opts?: DialogOptions) => {
        await openDialog(msg, 'alert', opts);
    }, [openDialog]);

    const showConfirm = useCallback(async (msg: string, opts?: DialogOptions) => {
        return await openDialog(msg, opts?.type || 'confirm', opts);
    }, [openDialog]);

    const showSuccess = useCallback(async (msg: string) => {
        await openDialog(msg, 'success');
    }, [openDialog]);

    const handleConfirm = () => {
        setIsOpen(false);
        resolveRef.current(true);
    };

    const handleCancel = () => {
        setIsOpen(false);
        resolveRef.current(false);
    };

    // Determine Icon and Color based on type
    const getIcon = () => {
        switch (type) {
            case 'danger': return <AlertCircle size={48} className="text-red-500" />;
            case 'success': return <CheckCircle size={48} className="text-green-500" />;
            case 'confirm': return <HelpCircle size={48} className="text-blue-500" />;
            default: return <AlertCircle size={48} className="text-yellow-500" />;
        }
    };

    const getPrimaryButtonClass = () => {
        switch (type) {
            case 'danger': return "bg-red-600 hover:bg-red-700 data-[selected=true]:bg-red-700";
            case 'success': return "bg-green-600 hover:bg-green-700";
            default: return "bg-primary hover:bg-primary/90";
        }
    };

    return (
        <DialogContext.Provider value={{ showAlert, showConfirm, showSuccess }}>
            {children}
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCancel}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        {/* Dialog Box */}
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="bg-card border border-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden relative z-10"
                            dir="rtl"
                        >
                            <div className="p-6 flex flex-col items-center text-center">
                                <div className="mb-4 p-3 bg-secondary/50 rounded-full">
                                    {getIcon()}
                                </div>
                                {options.title && <h3 className="text-xl font-bold mb-2">{options.title}</h3>}
                                <p className="text-lg text-foreground/90 font-medium mb-8 leading-relaxed">
                                    {message}
                                </p>

                                <div className="flex gap-3 w-full">
                                    {(type === 'confirm' || type === 'danger') && (
                                        <button
                                            onClick={handleCancel}
                                            className="flex-1 py-3 px-4 rounded-xl border border-border font-bold hover:bg-secondary transition-colors"
                                        >
                                            {options.cancelText || "إلغاء"}
                                        </button>
                                    )}
                                    <button
                                        onClick={handleConfirm}
                                        className={cn(
                                            "flex-1 py-3 px-4 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl active:scale-95",
                                            getPrimaryButtonClass()
                                        )}
                                    >
                                        {options.confirmText || "موافق"}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DialogContext.Provider>
    );
}
