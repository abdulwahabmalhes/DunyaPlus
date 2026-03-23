"use client";

import { Project } from "@/hooks";
import { MoreVertical, Calendar, DollarSign, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useSettings } from "@/context/SettingsContext";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
    project: Project;
    onEdit: (project: Project) => void;
    onDelete: (id: string) => void;
    onComplete: (id: string) => void;
}

export function ProjectCard({ project, onEdit, onDelete, onComplete }: ProjectCardProps) {
    const { currency } = useSettings();
    const statusConfig = {
        'lead': { label: 'فرصة / Lead', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
        'negotiation': { label: 'تفاوض', color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
        'active': { label: 'جاري التنفيذ', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
        'completed': { label: 'مكتمل', color: 'bg-green-500/10 text-green-500 border-green-500/20' },
        'cancelled': { label: 'ملغي', color: 'bg-red-500/10 text-red-500 border-red-500/20' },
    };

    const config = statusConfig[project.status] || statusConfig['lead'];

    return (
        <div className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-all group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-1 h-full ${config.color.replace('text-', 'bg-').split(' ')[0]}`} />

            <div className="flex justify-between items-start mb-4">
                <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary border ${config.color} mb-2`}>
                        {config.label}
                    </span>
                    <h3 className="font-bold text-lg leading-tight mb-1">{project.title}</h3>
                    <p className="text-sm text-muted-foreground">{project.clientName}</p>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button onClick={() => onEdit(project)} className="p-1.5 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground transition-colors">
                        <MoreVertical size={16} />
                    </button>
                    {project.status !== 'completed' && (
                        <button onClick={() => onComplete(project.id)} className="p-1.5 hover:bg-secondary rounded-md text-muted-foreground hover:text-green-500 transition-colors" title="تحديد كمكتمل">
                            <CheckCircle2 size={16} />
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                        <DollarSign size={14} /> القيمة
                    </span>
                    <span className="font-bold font-mono">
                        {project.value.toLocaleString()} {currency}
                    </span>
                </div>

                {project.paidAmount !== undefined && project.paidAmount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                            <CheckCircle2 size={14} className="text-green-500" /> مدفوع
                        </span>
                        <span className="font-bold font-mono text-green-500">
                            {project.paidAmount.toLocaleString()} {currency}
                        </span>
                    </div>
                )}

                {project.value > (project.paidAmount || 0) && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                            <Clock size={14} className="text-orange-500" /> متبقي
                        </span>
                        <span className="font-bold font-mono text-orange-500">
                            {((project.value || 0) - (project.paidAmount || 0)).toLocaleString()} {currency} <span className="text-[10px] font-normal opacity-70">(متبقي)</span>
                        </span>
                    </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border mt-3">
                    <span className="flex items-center gap-1">
                        <Calendar size={12} /> {format(new Date(project.createdAt || new Date()), 'd MMM yyyy', { locale: ar })}
                    </span>
                </div>
            </div>
        </div>
    );
}
