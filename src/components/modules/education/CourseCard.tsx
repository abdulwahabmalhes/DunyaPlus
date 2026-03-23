"use client";

import { cn } from "@/lib/utils";
import { Course } from "@/lib/db";
import { useEducation } from "@/hooks/useEducation";
import { BookOpen, CheckCircle, PlayCircle, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

interface CourseCardProps {
    course: Course;
    onEdit?: (course: Course) => void;
    onDelete?: (id: string) => void;
}

export function CourseCard({ course, onEdit, onDelete }: CourseCardProps) {
    const { updateRecord } = useEducation();
    const progress = (course.completedLessons / course.totalLessons) * 100;

    const handleIncrement = async () => {
        if (course.completedLessons < course.totalLessons) {
            await updateRecord(course.id, {
                completedHours: course.completedLessons + 1,
                status: course.completedLessons + 1 === course.totalLessons ? 'completed' : 'in-progress'
            });
        }
    };

    return (
        <div className="group relative bg-card border border-border rounded-xl p-5 shadow-sm hover:border-primary/50 transition-all overflow-hidden">
            {/* Background Progress Bar (Subtle) */}
            <div
                className="absolute bottom-0 left-0 h-1 bg-primary/20 w-full"
            >
                <motion.div
                    className="h-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1 }}
                />
            </div>

            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-lg bg-secondary",
                        course.category === 'AI' ? 'text-purple-400' :
                            course.category === 'Marketing' ? 'text-pink-400' : 'text-blue-400'
                    )}>
                        <BookOpen size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg leading-tight">{course.title}</h3>
                        <p className="text-xs text-muted-foreground">{course.provider || "ذاتي"}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Edit/Delete buttons - visible on hover */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {onEdit && (
                            <button
                                onClick={() => onEdit(course)}
                                className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-primary transition-colors"
                                title="تعديل"
                            >
                                <Pencil size={14} />
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={() => onDelete(course.id)}
                                className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors"
                                title="حذف"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                    <span className="text-xl font-bold">{Math.round(progress)}%</span>
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex justify-between text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                    <span>التقدم</span>
                    <span>{course.completedLessons} / {course.totalLessons} درس</span>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handleIncrement}
                        className="flex-1 flex items-center justify-center gap-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground py-2 rounded-lg text-sm font-medium transition-colors"
                        disabled={course.completedLessons >= course.totalLessons}
                    >
                        {course.completedLessons >= course.totalLessons ? (
                            <>
                                <CheckCircle size={16} /> مكتمل
                            </>
                        ) : (
                            <>
                                <PlayCircle size={16} /> دراسة الدرس
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
