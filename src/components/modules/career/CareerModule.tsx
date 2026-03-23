"use client";

import { useState, useEffect } from "react";
import { useCareer, useFinance, type Project, type WorkSession, type Client, type WorkTask } from "@/hooks";
import { ProjectCard } from "./ProjectCard";
import { Plus, Briefcase, Clock, Timer, TrendingUp, DollarSign, PenTool, Trash2, Users, Building, Phone, Wallet, Check, AlertCircle, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { sounds } from "@/lib/sounds";
import { useSettings } from "@/context/SettingsContext";

import { useDialog } from "@/components/ui/GlobalDialog";

export default function CareerModule() {
    const { showConfirm, showAlert } = useDialog();
    const { settings, currency } = useSettings();
    const [activeTab, setActiveTab] = useState<'projects' | 'clients' | 'work'>('projects');
    const [isAddingProject, setIsAddingProject] = useState(false);
    const [isAddingClient, setIsAddingClient] = useState(false);
    const [isAddingLog, setIsAddingLog] = useState(false);

    // Editing States
    const [editingLogId, setEditingLogId] = useState<string | null>(null);
    const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
    const [editingClientId, setEditingClientId] = useState<string | null>(null);

    // Client Form State
    const [clientName, setClientName] = useState("");
    const [clientPhone, setClientPhone] = useState("");
    const [clientCompany, setClientCompany] = useState("");
    const [clientEmail, setClientEmail] = useState("");

    // Project Form State
    const [projectTitle, setProjectTitle] = useState("");
    const [selectedClientId, setSelectedClientId] = useState("");
    const [projectValue, setProjectValue] = useState("");
    const [paidAmount, setPaidAmount] = useState("");
    const [projectStatus, setProjectStatus] = useState<Project['status']>('lead');
    const [serviceDetails, setServiceDetails] = useState("");

    // Work Log Form
    const [logDesc, setLogDesc] = useState("");
    const [logDuration, setLogDuration] = useState("");
    const [logDate, setLogDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));

    // Hooks
    const {
        clients, projects, workSessions, workTasks, loading,
        addClient, updateClient, deleteClient,
        addProject, updateProject, deleteProject,
        addWorkSession, updateWorkSession, deleteWorkSession,
        addWorkTask, updateWorkTask, deleteWorkTask, toggleWorkTaskComplete
    } = useCareer();

    // Work Task Form State
    const [workTaskTitle, setWorkTaskTitle] = useState("");
    const [companyName, setCompanyName] = useState(() => {
        // Get last used company name
        if (typeof window !== 'undefined') {
            return localStorage.getItem('lastCompanyName') || '';
        }
        return '';
    });
    const [isAddingWorkTask, setIsAddingWorkTask] = useState(false);
    const [selectedDate, setSelectedDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
    const { addTransaction } = useFinance();

    // --- Handlers ---

    // CLIENTS Handlers
    const handleSaveClient = async () => {
        if (!clientName) return;

        const clientData = {
            name: clientName,
            phone: clientPhone,
            companyName: clientCompany,
            email: clientEmail,
        };

        if (editingClientId) {
            await updateClient(editingClientId, clientData);
        } else {
            await addClient(clientData);
        }
        resetClientForm();
    };

    const handleEditClient = (client: Client) => {
        setEditingClientId(client.id);
        setClientName(client.name);
        setClientPhone(client.phone || "");
        setClientCompany(client.companyName || "");
        setClientEmail(client.email || "");
        setIsAddingClient(true);
    };

    const handleDeleteClient = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف العميل؟ سيؤدي هذا لتأثير على المشاريع المرتبطة.")) {
            await deleteClient(id);
        }
    };

    const resetClientForm = () => {
        setIsAddingClient(false);
        setEditingClientId(null);
        setClientName("");
        setClientPhone("");
        setClientCompany("");
        setClientEmail("");
    };

    // PROJECTS Handlers
    const handleSaveProject = async () => {
        if (!projectTitle || !selectedClientId) {
            await showAlert("يرجى اختيار العميل وإدخال عنوان المشروع");
            return;
        }

        const client = clients.find(c => c.id === selectedClientId);
        const nameToUse = client ? client.name : "Unknown";

        const newValue = Number(projectValue) || 0;
        const newPaid = Number(paidAmount) || 0;

        // Check if we need to record a transaction
        if (editingProjectId) {
            const oldProject = projects.find(p => p.id === editingProjectId);
            if (oldProject) {
                const diff = newPaid - (oldProject.paidAmount || 0);
                if (diff > 0) {
                    if (await showConfirm(`تم تسجيل دفعة جديدة بقيمة ${diff} ${currency}. هل تريد إضافتها كدخل في المالية؟`)) {
                        await addTransaction({
                            date: new Date().toISOString(),
                            amount: diff,
                            type: 'income',
                            category: 'Freelance',
                            description: `دفعة من مشروع: ${projectTitle} (${nameToUse})`,
                        });
                    }
                }
            }
        } else {
            // New project with initial payment
            if (newPaid > 0) {
                if (await showConfirm(`هل تريد تسجيل الدفعة المقدمة (${newPaid} ${currency}) كدخل في المالية؟`)) {
                    await addTransaction({
                        date: new Date().toISOString(),
                        amount: newPaid,
                        type: 'income',
                        category: 'Freelance',
                        description: `دفعة مقدمة: ${projectTitle} (${nameToUse})`,
                    });
                }
            }
        }

        const projectData = {
            title: projectTitle,
            clientId: selectedClientId,
            clientName: nameToUse,
            value: newValue,
            paidAmount: newPaid,
            currency: currency,
            status: projectStatus,
            serviceDetails: serviceDetails,
        };

        if (editingProjectId) {
            await updateProject(editingProjectId, projectData);
        } else {
            await addProject(projectData);
        }

        resetProjectForm();
    };

    const handleEditProject = (project: Project) => {
        setEditingProjectId(project.id);
        setProjectTitle(project.title);
        setSelectedClientId(project.clientId || "");
        setProjectValue(project.value.toString());
        setPaidAmount(project.paidAmount?.toString() || "0");
        setProjectStatus(project.status);
        setServiceDetails(project.serviceDetails || "");
        setIsAddingProject(true);
    };

    const handleDeleteProject = async (id: string) => {
        if (await showConfirm("حذف المشروع؟")) {
            await deleteProject(id);
        }
    };

    const handleCompleteProject = async (id: string) => {
        await updateProject(id, { status: 'completed' });
    };

    const resetProjectForm = () => {
        setIsAddingProject(false);
        setEditingProjectId(null);
        setProjectTitle("");
        setSelectedClientId("");
        setProjectValue("");
        setPaidAmount("");
        setServiceDetails("");
        setProjectStatus("lead");
    };

    // LOGS Handlers
    const handleSaveLog = async () => {
        if (!logDesc || !logDuration) return;

        const sessionData = {
            description: logDesc,
            date: logDate,
            durationMinutes: Number(logDuration),
        };

        if (editingLogId) {
            await updateWorkSession(editingLogId, sessionData);
        } else {
            await addWorkSession(sessionData);
        }
        resetLogForm();
    };

    const resetLogForm = () => {
        setIsAddingLog(false);
        setEditingLogId(null);
        setLogDesc("");
        setLogDuration("");
        setLogDate(format(new Date(), 'yyyy-MM-dd'));
    };

    const handleEditLog = (session: WorkSession) => {
        setEditingLogId(session.id);
        setLogDesc(session.description);
        setLogDuration(session.durationMinutes.toString());
        setLogDate(session.date);
        setIsAddingLog(true);
    };

    const handleDeleteLog = async (id: string) => {
        if (await showConfirm("هل أنت متأكد من حذف جلسة العمل هذه؟")) {
            await deleteWorkSession(id);
        }
    }


    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    if (!isMounted || loading) return null;

    const activeValue = projects
        .filter(p => p.status === 'active' || p.status === 'negotiation')
        .reduce((sum, p) => sum + p.value, 0);

    const totalCollected = projects.reduce((sum, p) => sum + (p.paidAmount || 0), 0);
    const totalPending = activeValue - projects.reduce((sum, p) => p.status === 'active' || p.status === 'negotiation' ? sum + (p.paidAmount || 0) : sum, 0);


    return (
        <div className="space-y-8 max-w-6xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                        <Briefcase className="text-primary" size={40} />
                        المسار المهني والعملاء
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        إدارة شاملة للمشاريع، العملاء، والمالية.
                    </p>
                </div>
                <div className="flex bg-secondary p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('projects')}
                        className={cn("px-4 py-2 rounded-md font-medium text-sm transition-all", activeTab === 'projects' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                        المشاريع
                    </button>
                    <button
                        onClick={() => setActiveTab('clients')}
                        className={cn("px-4 py-2 rounded-md font-medium text-sm transition-all", activeTab === 'clients' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                        العملاء
                    </button>
                    <button
                        onClick={() => setActiveTab('work')}
                        className={cn("px-4 py-2 rounded-md font-medium text-sm transition-all", activeTab === 'work' ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                        مهام الوظيفة
                    </button>
                </div>
            </div>

            {/* TAB: PROJECTS */}
            {activeTab === 'projects' && (
                <div className="space-y-6">
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold">القيمة المتوقعة</span>
                            <span className="text-2xl font-black">{activeValue.toLocaleString()} <span className="text-xs text-muted-foreground">{currency}</span></span>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold">تم تحصيله</span>
                            <span className="text-2xl font-black text-green-500">{totalCollected.toLocaleString()} <span className="text-xs text-muted-foreground">{currency}</span></span>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1">
                            <div className="flex justify-between">
                                <span className="text-xs text-muted-foreground uppercase font-bold">صفقات نشطة</span>
                                <TrendingUp size={16} className="text-blue-500" />
                            </div>
                            <span className="text-2xl font-black">{projects.filter(p => p.status === 'active').length}</span>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-1 cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => { resetLogForm(); setIsAddingLog(true); }}>
                            <div className="flex justify-between">
                                <span className="text-xs text-muted-foreground uppercase font-bold">ساعات اليوم</span>
                                <Plus size={16} className="text-primary" />
                            </div>
                            <span className="text-2xl font-black">
                                {Math.round(workSessions.filter(s => s.date === format(new Date(), 'yyyy-MM-dd')).reduce((acc, curr) => acc + curr.durationMinutes, 0) / 60 * 10) / 10}h
                            </span>
                        </div>
                    </div>

                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-xl">قائمة المشاريع</h3>
                        <div className="flex gap-2">
                            <button
                                onClick={() => { resetLogForm(); setIsAddingLog(true); }}
                                className="flex items-center gap-2 px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 text-sm font-bold"
                            >
                                <Clock size={16} /> تسجيل وقت
                            </button>
                            <button
                                onClick={() => { resetProjectForm(); setIsAddingProject(true); }}
                                className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 text-sm font-bold"
                            >
                                <Plus size={16} /> مشروع جديد
                            </button>
                        </div>
                    </div>

                    {/* Work Logs List (Compact) */}
                    {isAddingLog && (
                        <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-300">
                            <h3 className="font-bold mb-4">{editingLogId ? 'تعديل جلسة' : 'تسجيل جلسة جديدة'}</h3>
                            <div className="grid md:grid-cols-4 gap-4">
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold mb-1 block">الوصف</label>
                                    <input value={logDesc} onChange={e => setLogDesc(e.target.value)} className="w-full bg-secondary p-2 rounded-md" placeholder="عملت على..." />
                                </div>
                                <div>
                                    <label className="text-xs font-bold mb-1 block">التاريخ</label>
                                    <input type="date" value={logDate} onChange={e => setLogDate(e.target.value)} className="w-full bg-secondary p-2 rounded-md" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold mb-1 block">المدة (د)</label>
                                    <input type="number" value={logDuration} onChange={e => setLogDuration(e.target.value)} className="w-full bg-secondary p-2 rounded-md" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button onClick={() => setIsAddingLog(false)} className="px-4 py-2 text-sm text-muted-foreground">إلغاء</button>
                                <button onClick={handleSaveLog} className="px-4 py-2 text-sm bg-primary text-white rounded-md">حفظ</button>
                            </div>
                        </div>
                    )}

                    {/* Projects Grid */}
                    <div className="grid md:grid-cols-2 gap-4">
                        {projects.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
                                <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                <p>لا توجد مشاريع. أضف عميلاً ثم أنشئ مشروعاً.</p>
                            </div>
                        ) : (
                            projects.map(project => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    onEdit={handleEditProject}
                                    onDelete={handleDeleteProject}
                                    onComplete={handleCompleteProject}
                                />
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* TAB: CLIENTS */}
            {activeTab === 'clients' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-xl">قاعدة العملاء</h3>
                        <button
                            onClick={() => { resetClientForm(); setIsAddingClient(true); }}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 text-sm font-bold"
                        >
                            <Users size={16} /> عميل جديد
                        </button>
                    </div>

                    {isAddingClient && (
                        <div className="bg-card border border-border rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-300">
                            <h3 className="font-bold mb-4">{editingClientId ? 'تعديل بيانات العميل' : 'إضافة عميل جديد'}</h3>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold mb-1 block">الاسم الكامل</label>
                                    <input value={clientName} onChange={e => setClientName(e.target.value)} className="w-full bg-secondary p-2 rounded-md" placeholder="اسم العميل" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold mb-1 block">الشركة (اختياري)</label>
                                    <input value={clientCompany} onChange={e => setClientCompany(e.target.value)} className="w-full bg-secondary p-2 rounded-md" placeholder="اسم الشركة" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold mb-1 block">رقم الهاتف</label>
                                    <input value={clientPhone} onChange={e => setClientPhone(e.target.value)} className="w-full bg-secondary p-2 rounded-md" placeholder="+971..." />
                                </div>
                                <div>
                                    <label className="text-xs font-bold mb-1 block">البريد الإلكتروني (اختياري)</label>
                                    <input value={clientEmail} onChange={e => setClientEmail(e.target.value)} className="w-full bg-secondary p-2 rounded-md" placeholder="example@email.com" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button onClick={() => setIsAddingClient(false)} className="px-4 py-2 text-sm text-muted-foreground">إلغاء</button>
                                <button onClick={handleSaveClient} className="px-4 py-2 text-sm bg-primary text-white rounded-md">حفظ العميل</button>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {clients.map(client => {
                            const clientProjects = projects.filter(p => p.clientId === client.id);
                            const totalSpent = clientProjects.reduce((sum, p) => sum + (p.paidAmount || 0), 0);

                            return (
                                <div key={client.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 transition-all group relative">
                                    <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEditClient(client)} className="p-1 hover:bg-secondary rounded text-blue-500"><PenTool size={14} /></button>
                                        <button onClick={() => handleDeleteClient(client.id)} className="p-1 hover:bg-secondary rounded text-red-500"><Trash2 size={14} /></button>
                                    </div>

                                    <div className="mb-4">
                                        <h4 className="font-bold text-lg flex items-center gap-2">
                                            {client.name}
                                            {client.companyName && <span className="text-xs font-normal bg-secondary px-2 py-0.5 rounded text-muted-foreground">{client.companyName}</span>}
                                        </h4>
                                        <div className="text-sm text-muted-foreground space-y-1 mt-2">
                                            {client.phone && <div className="flex items-center gap-2"><Phone size={12} /> {client.phone}</div>}
                                            {client.email && <div className="flex items-center gap-2"><Users size={12} /> {client.email}</div>}
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-border flex justify-between items-end">
                                        <div>
                                            <p className="text-xs text-muted-foreground">مشاريع</p>
                                            <p className="font-bold">{clientProjects.length}</p>
                                        </div>
                                        <div className="text-left">
                                            <p className="text-xs text-muted-foreground">إجمالي المدفوعات</p>
                                            <p className="font-bold text-green-500">{totalSpent.toLocaleString()} {currency}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {clients.length === 0 && (
                            <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
                                <p>لا يوجد عملاء. أضف أول عميل لك.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB: WORK TASKS */}
            {activeTab === 'work' && (
                <div className="space-y-6">
                    {/* Company Name Setup */}
                    <div className="bg-card border border-border rounded-xl p-6">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                            <Building size={20} className="text-primary" />
                            اسم الشركة
                        </h3>
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={companyName}
                                onChange={(e) => {
                                    setCompanyName(e.target.value);
                                    localStorage.setItem('lastCompanyName', e.target.value);
                                }}
                                placeholder="أدخل اسم الشركة التي تعمل بها..."
                                className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Date Navigation */}
                    <div className="bg-card border border-border rounded-xl p-4">
                        <div className="flex items-center justify-between">
                            <button
                                onClick={() => {
                                    const currentDate = new Date(selectedDate);
                                    currentDate.setDate(currentDate.getDate() - 1);
                                    setSelectedDate(format(currentDate, 'yyyy-MM-dd'));
                                }}
                                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                            >
                                <ChevronRight size={24} />
                            </button>

                            <div className="flex items-center gap-4">
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="bg-secondary border border-border rounded-lg px-4 py-2 text-center"
                                />
                                {selectedDate !== format(new Date(), 'yyyy-MM-dd') && (
                                    <button
                                        onClick={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))}
                                        className="text-primary text-sm hover:underline"
                                    >
                                        اليوم
                                    </button>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    const currentDate = new Date(selectedDate);
                                    currentDate.setDate(currentDate.getDate() + 1);
                                    setSelectedDate(format(currentDate, 'yyyy-MM-dd'));
                                }}
                                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                            >
                                <ChevronLeft size={24} />
                            </button>
                        </div>
                    </div>

                    {/* Quick Add Task - Only for today */}
                    {selectedDate === format(new Date(), 'yyyy-MM-dd') && (
                        <div className="bg-card border border-border rounded-xl p-6">
                            <h3 className="font-bold mb-4">إضافة مهمة عمل</h3>
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                if (!workTaskTitle.trim() || !companyName.trim()) return;
                                sounds.playClick();
                                await addWorkTask({
                                    title: workTaskTitle,
                                    companyName: companyName,
                                    date: selectedDate,
                                    isCompleted: false
                                });
                                setWorkTaskTitle("");
                            }} className="flex gap-4">
                                <input
                                    type="text"
                                    value={workTaskTitle}
                                    onChange={(e) => setWorkTaskTitle(e.target.value)}
                                    placeholder="ماذا عملت اليوم؟ (مثال: اجتماع مع الفريق، إعداد تقرير...)"
                                    className="flex-1 bg-secondary border border-border rounded-lg px-4 py-3 focus:ring-1 focus:ring-primary focus:outline-none"
                                    disabled={!companyName.trim()}
                                />
                                <button
                                    type="submit"
                                    disabled={!workTaskTitle.trim() || !companyName.trim()}
                                    className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-bold hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50"
                                >
                                    <Plus size={20} />
                                    إضافة
                                </button>
                            </form>
                            {!companyName.trim() && (
                                <p className="text-xs text-yellow-500 mt-2">⚠️ يرجى إدخال اسم الشركة أولاً</p>
                            )}
                        </div>
                    )}

                    {/* Stats for Selected Date */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="bg-card border border-border rounded-xl p-4">
                            <p className="text-xs text-muted-foreground">مهام هذا اليوم</p>
                            <p className="text-2xl font-black">
                                {workTasks.filter(t => t.date === selectedDate).length}
                            </p>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-4">
                            <p className="text-xs text-muted-foreground">مهام منجزة</p>
                            <p className="text-2xl font-black text-green-500">
                                {workTasks.filter(t => t.date === selectedDate && t.isCompleted).length}
                            </p>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-4">
                            <p className="text-xs text-muted-foreground">قيد التنفيذ</p>
                            <p className="text-2xl font-black text-yellow-500">
                                {workTasks.filter(t => t.date === selectedDate && !t.isCompleted).length}
                            </p>
                        </div>
                    </div>

                    {/* Auto-carry notice for incomplete tasks from previous days */}
                    {(() => {
                        const today = format(new Date(), 'yyyy-MM-dd');
                        const incompletePastTasks = workTasks.filter(t =>
                            t.date < today && !t.isCompleted
                        );
                        if (incompletePastTasks.length > 0 && selectedDate === today) {
                            return (
                                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                                    <div className="flex items-center justify-between flex-wrap gap-3">
                                        <div className="flex items-center gap-3">
                                            <AlertCircle className="text-yellow-500" size={20} />
                                            <span className="font-medium">لديك {incompletePastTasks.length} مهام غير منجزة من أيام سابقة</span>
                                        </div>
                                        <button
                                            onClick={async () => {
                                                for (const task of incompletePastTasks) {
                                                    await updateWorkTask(task.id, { date: today });
                                                }
                                            }}
                                            className="bg-yellow-500 text-black text-sm px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
                                        >
                                            نقل للّيوم
                                        </button>
                                    </div>
                                </div>
                            );
                        }
                        return null;
                    })()}

                    {/* Kanban Board */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Column: Pending */}
                        <div className="bg-card border border-border rounded-xl overflow-hidden">
                            <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-3 flex items-center gap-2">
                                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                <h4 className="font-bold">قيد التنفيذ</h4>
                                <span className="text-xs bg-yellow-500/20 text-yellow-600 px-2 py-0.5 rounded-full mr-auto">
                                    {workTasks.filter(t => t.date === selectedDate && !t.isCompleted).length}
                                </span>
                            </div>
                            <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
                                {workTasks
                                    .filter(t => t.date === selectedDate && !t.isCompleted)
                                    .map(task => (
                                        <div key={task.id} className="bg-secondary/50 border border-border rounded-lg p-4 group hover:border-yellow-500/40 transition-colors">
                                            <div className="flex items-start gap-3">
                                                <button
                                                    onClick={() => { sounds.playSuccess(); toggleWorkTaskComplete(task.id); }}
                                                    className="w-5 h-5 mt-0.5 border-2 border-yellow-500 rounded flex-shrink-0 hover:bg-yellow-500/20 transition-colors"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-sm">{task.title}</p>
                                                    <p className="text-xs text-muted-foreground mt-1">{task.companyName}</p>
                                                </div>
                                                <button
                                                    onClick={() => { sounds.playDelete(); deleteWorkTask(task.id); }}
                                                    className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/10 rounded"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                {workTasks.filter(t => t.date === selectedDate && !t.isCompleted).length === 0 && (
                                    <div className="text-center text-muted-foreground py-8 text-sm">
                                        لا توجد مهام قيد التنفيذ
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Column: Completed */}
                        <div className="bg-card border border-border rounded-xl overflow-hidden">
                            <div className="bg-green-500/10 border-b border-green-500/20 px-4 py-3 flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <h4 className="font-bold">تم الإنجاز</h4>
                                <span className="text-xs bg-green-500/20 text-green-600 px-2 py-0.5 rounded-full mr-auto">
                                    {workTasks.filter(t => t.date === selectedDate && t.isCompleted).length}
                                </span>
                            </div>
                            <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
                                {workTasks
                                    .filter(t => t.date === selectedDate && t.isCompleted)
                                    .map(task => (
                                        <div key={task.id} className="bg-green-500/5 border border-green-500/20 rounded-lg p-4 group">
                                            <div className="flex items-start gap-3">
                                                <button
                                                    onClick={() => { sounds.playToggle(); toggleWorkTaskComplete(task.id); }}
                                                    className="w-5 h-5 mt-0.5 bg-green-500 text-white rounded flex-shrink-0 flex items-center justify-center"
                                                >
                                                    <Check size={12} />
                                                </button>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-sm line-through text-muted-foreground">{task.title}</p>
                                                    <p className="text-xs text-muted-foreground mt-1">{task.companyName}</p>
                                                </div>
                                                <button
                                                    onClick={() => { sounds.playDelete(); deleteWorkTask(task.id); }}
                                                    className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/10 rounded"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                {workTasks.filter(t => t.date === selectedDate && t.isCompleted).length === 0 && (
                                    <div className="text-center text-muted-foreground py-8 text-sm">
                                        لم يتم إنجاز أي مهام بعد
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Daily Summary */}
                    {workTasks.filter(t => t.date === selectedDate && t.isCompleted).length > 0 && (
                        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/5 border border-green-500/20 rounded-xl p-6">
                            <h4 className="font-bold text-green-500 mb-3 flex items-center gap-2">
                                <Check size={20} />
                                ملخص اليوم
                            </h4>
                            <p className="text-sm leading-relaxed">
                                <span className="font-bold">أنجزت {workTasks.filter(t => t.date === selectedDate && t.isCompleted).length} مهام</span>
                                {companyName && <span> في <span className="text-primary font-medium">{companyName}</span></span>}:
                            </p>
                            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                                {workTasks
                                    .filter(t => t.date === selectedDate && t.isCompleted)
                                    .map(task => (
                                        <li key={task.id} className="flex items-center gap-2">
                                            <Check size={12} className="text-green-500" />
                                            {task.title}
                                        </li>
                                    ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {/* Global Project Form (Modal-like within layout) */}
            {isAddingProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-right" dir="rtl">
                    <div className="bg-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border shadow-2xl p-6">
                        <h3 className="font-bold text-xl mb-6">{editingProjectId ? 'تعديل المشروع' : 'مشروع جديد'}</h3>

                        <div className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-muted-foreground">العميل</label>
                                    <div className="flex gap-2">
                                        <select
                                            value={selectedClientId}
                                            onChange={e => setSelectedClientId(e.target.value)}
                                            className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                        >
                                            <option value="">اختر عميل...</option>
                                            {clients.map(c => <option key={c.id} value={c.id}>{c.name} {c.companyName ? `(${c.companyName})` : ''}</option>)}
                                        </select>
                                        <button
                                            onClick={() => { setIsAddingProject(false); setActiveTab('clients'); setIsAddingClient(true); }}
                                            className="p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20"
                                            title="إضافة عميل جديد"
                                        >
                                            <Plus size={20} />
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-muted-foreground">عنوان المشروع</label>
                                    <input
                                        value={projectTitle}
                                        onChange={e => setProjectTitle(e.target.value)}
                                        className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                        placeholder="تصميم هوية بصرية..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-muted-foreground">تفاصيل الخدمة (ماذا طلب العميل؟)</label>
                                <textarea
                                    value={serviceDetails}
                                    onChange={e => setServiceDetails(e.target.value)}
                                    className="w-full h-24 bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none resize-none"
                                    placeholder="شرح مختصر للخدمات المقدمة..."
                                />
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-muted-foreground">قيمة المشروع (د.إ)</label>
                                    <input
                                        type="number"
                                        value={projectValue}
                                        onChange={e => setProjectValue(e.target.value)}
                                        className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-muted-foreground text-green-500">المدفوع حتى الآن</label>
                                    <input
                                        type="number"
                                        value={paidAmount}
                                        onChange={e => setPaidAmount(e.target.value)}
                                        className="w-full bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-green-500 focus:outline-none"
                                        placeholder="0.00"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-muted-foreground">الحالة</label>
                                    <select
                                        value={projectStatus}
                                        onChange={e => setProjectStatus(e.target.value as any)}
                                        className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                                    >
                                        <option value="lead">فرصة محتملة</option>
                                        <option value="negotiation">تفاوض</option>
                                        <option value="active">قيد التنفيذ</option>
                                        <option value="completed">مكتمل</option>
                                    </select>
                                </div>
                            </div>

                            <div className="bg-yellow-500/10 p-3 rounded-lg flex gap-3 text-xs text-yellow-600 dark:text-yellow-400">
                                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                <p>عند تحديث "المدفوع حتى الآن"، سيسألك النظام عما إذا كنت تريد تسجيل الزيادة كدخل في قسم المالية تلقائياً.</p>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-border">
                            <button onClick={resetProjectForm} className="px-5 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">إلغاء</button>
                            <button onClick={handleSaveProject} className="px-6 py-2 text-sm font-bold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
                                {editingProjectId ? 'حفظ التغييرات' : 'إنشاء المشروع'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
