"use client";

import { useState } from "react";
import { useEducation, type EducationRecord } from "@/hooks/useEducation";
import { CourseCard } from "./CourseCard";
import { Plus, GraduationCap, Sparkles, Trash2, X, StickyNote } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDialog } from "@/components/ui/GlobalDialog";

export default function EducationModule() {
    const { showConfirm } = useDialog();
    const { records, loading, addRecord, updateRecord, deleteRecord } = useEducation();
    const [isAdding, setIsAdding] = useState(false);
    const [editingRecord, setEditingRecord] = useState<EducationRecord | null>(null);
    const [newCourseTitle, setNewCourseTitle] = useState("");
    const [newCourseTotal, setNewCourseTotal] = useState(10);
    const [newCourseCompleted, setNewCourseCompleted] = useState(0);
    const [newCourseCategory, setNewCourseCategory] = useState<string>('Development');
    const [customCategory, setCustomCategory] = useState("");

    const handleAddCourse = async () => {
        if (!newCourseTitle) return;

        const finalCategory = newCourseCategory === 'Other' ? (customCategory || 'Uncategorized') : newCourseCategory;

        if (editingRecord) {
            await updateRecord(editingRecord.id, {
                courseTitle: newCourseTitle,
                platform: finalCategory,
                totalHours: newCourseTotal,
                completedHours: newCourseCompleted,
                status: newCourseCompleted >= newCourseTotal ? 'completed' : 'in-progress'
            });
            setEditingRecord(null);
        } else {
            await addRecord({
                courseTitle: newCourseTitle,
                platform: finalCategory,
                progress: (newCourseCompleted / newCourseTotal) * 100,
                totalHours: newCourseTotal,
                completedHours: newCourseCompleted,
                status: newCourseCompleted >= newCourseTotal ? 'completed' : 'in-progress'
            });
        }

        setIsAdding(false);
        setNewCourseTitle("");
        setNewCourseTotal(10);
        setNewCourseCompleted(0);
        setNewCourseCategory('Development');
        setCustomCategory("");
    };

    const handleEditCourse = (record: EducationRecord) => {
        setEditingRecord(record);
        setNewCourseTitle(record.courseTitle);
        setNewCourseTotal(record.totalHours || 10);
        setNewCourseCompleted(record.completedHours || 0);

        const standardCategories = ['AI', 'Marketing', 'Business', 'Development', 'Design', 'Data Science', 'Language', 'Soft Skills', 'Finance', 'Health'];
        if (record.platform && standardCategories.includes(record.platform)) {
            setNewCourseCategory(record.platform);
            setCustomCategory("");
        } else {
            setNewCourseCategory('Other');
            setCustomCategory(record.platform || "");
        }

        setIsAdding(true);
    };

    const handleDeleteCourse = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف هذه الدورة؟")) {
            await deleteRecord(id);
        }
    };

    const handleCancelEdit = () => {
        setIsAdding(false);
        setEditingRecord(null);
        setNewCourseTitle("");
        setNewCourseTotal(10);
        setNewCourseCompleted(0);
        setNewCourseCategory('Development');
        setCustomCategory("");
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                        <GraduationCap className="text-primary" size={40} />
                        تطوير المهارات المهنية
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        تعلم ممنهج. نمو قابل للقياس.
                    </p>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-bold"
                >
                    <Plus size={20} /> إضافة دورة
                </button>
            </div>

            {/* Add Course Form */}
            {isAdding && (
                <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-300 mb-8">
                    <h3 className="font-bold mb-4">{editingRecord ? 'تعديل الدورة' : 'إضافة هدف تعليمي جديد'}</h3>
                    <div className="grid md:grid-cols-4 gap-4">
                        <div className="md:col-span-1">
                            <label className="text-xs font-medium text-muted-foreground block mb-1">عنوان الدورة</label>
                            <input
                                type="text"
                                placeholder="مثال: أتمتة متقدمة باستخدام n8n"
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={newCourseTitle}
                                onChange={(e) => setNewCourseTitle(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">التصنيف</label>
                            <select
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={newCourseCategory}
                                onChange={(e) => setNewCourseCategory(e.target.value)}
                            >
                                <option value="Development">💻 البرمجة والتطوير</option>
                                <option value="AI">🤖 الذكاء الاصطناعي</option>
                                <option value="Business">💼 إدارة الأعمال</option>
                                <option value="Marketing">📈 التسويق</option>
                                <option value="Design">🎨 التصميم</option>
                                <option value="Data Science">📊 علوم البيانات</option>
                                <option value="Language">🗣️ اللغات</option>
                                <option value="Soft Skills">🤝 المهارات الشخصية</option>
                                <option value="Finance">💰 المالية والاستثمار</option>
                                <option value="Health">💪 الصحة واللياقة</option>
                                <option value="Religion">🕋 العلوم الشرعية</option>
                                <option value="Other">✏️ أخرى (كتابة يدوية)</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">عدد الدروس الكلي</label>
                            <input
                                type="number"
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={newCourseTotal}
                                onChange={(e) => setNewCourseTotal(Number(e.target.value))}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1">الدروس المكتملة</label>
                            <input
                                type="number"
                                className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                value={newCourseCompleted}
                                onChange={(e) => setNewCourseCompleted(Number(e.target.value))}
                            />
                        </div>
                    </div>

                    {newCourseCategory === 'Other' && (
                        <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                            <label className="text-xs font-medium text-muted-foreground block mb-1">اسم التصنيف الخاص</label>
                            <input
                                type="text"
                                placeholder="اكتب اسم التصنيف هنا..."
                                value={customCategory}
                                onChange={(e) => setCustomCategory(e.target.value)}
                                className="w-full md:w-1/2 bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                autoFocus
                            />
                        </div>
                    )}

                    <div className="mt-4 flex justify-end gap-3">
                        <button onClick={handleCancelEdit} className="text-sm text-muted-foreground hover:text-foreground">إلغاء</button>
                        <button onClick={handleAddCourse} className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium">
                            {editingRecord ? 'حفظ التعديلات' : 'حفظ الدورة'}
                        </button>
                    </div>
                </div>
            )}

            {/* Course Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {records.map(record => (
                    <CourseCard
                        key={record.id}
                        course={{
                            id: record.id,
                            title: record.courseTitle,
                            provider: record.platform,
                            totalLessons: record.totalHours || 10,
                            completedLessons: record.completedHours || 0,
                            progress: record.progress,
                            status: record.status as any,
                            category: record.platform,
                        } as any}
                        onEdit={() => handleEditCourse(record)}
                        onDelete={() => handleDeleteCourse(record.id)}
                    />
                ))}
                {records.length === 0 && !isAdding && !loading && (
                    <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
                        <p>لا توجد دورات نشطة. أضف دورة للبدء في التتبع.</p>
                    </div>
                )}
                {loading && (
                    <div className="col-span-full py-12 text-center">جاري التحميل...</div>
                )}
            </div>
        </div>
    );
}
