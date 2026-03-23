"use client";

import { useState } from 'react';
import { useTeaching, type TeachingService, type TeachingSale } from '@/hooks';
import { Plus, Users, DollarSign, Edit2, Trash2, X, Briefcase, Package, MessageSquare, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDialog } from "@/components/ui/GlobalDialog";
import { useSettings } from "@/context/SettingsContext";

type ServiceType = 'consultation' | 'service' | 'digital_product' | 'course';

export default function TeachingModule() {
    const { showConfirm } = useDialog();
    const { settings, currency } = useSettings();
    const { services, sales, addService, updateService, deleteService, recordSale } = useTeaching();

    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
    const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<TeachingService | null>(null);
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

    // Form States - Service
    const [serviceTitle, setServiceTitle] = useState('');
    const [serviceDescription, setServiceDescription] = useState('');
    const [servicePrice, setServicePrice] = useState('0');
    const [serviceCurrency, setServiceCurrency] = useState(currency); // Default to user currency
    const [serviceType, setServiceType] = useState<ServiceType>('service');

    // Form States - Sale
    const [clientName, setClientName] = useState('');
    const [amountPaid, setAmountPaid] = useState('0');
    const [saleCurrency, setSaleCurrency] = useState(currency); // Default to user currency
    const [saleNotes, setSaleNotes] = useState('');

    // Stats calculations
    const getServiceStats = (serviceId: string) => {
        const serviceSales = sales.filter(e => e.serviceId === serviceId);
        const totalRevenue = serviceSales.reduce((sum, e) => sum + e.amountPaid, 0);
        // const displayRevenue = totalRevenue * 3.67; // Assuming conversion... disable for now or use direct
        const displayRevenue = totalRevenue; // Simplified for now as we don't have exchange rates

        return {
            clients: serviceSales.length,
            revenue: displayRevenue,
            currency: currency
        };
    };

    const handleSaveService = async () => {
        if (!serviceTitle) return;

        const serviceData = {
            title: serviceTitle,
            description: serviceDescription,
            currentPrice: parseFloat(servicePrice),
            currency: serviceCurrency,
            type: serviceType,
            status: 'active' as const,
        };

        if (editingService) {
            await updateService(editingService.id, serviceData);
        } else {
            await addService(serviceData);
        }

        closeServiceModal();
    };

    const handleDeleteService = async (id: string) => {
        if (await showConfirm('هل أنت متأكد من حذف هذه الخدمة؟ سيتم حذف جميع سجلات المبيعات المرتبطة بها.')) {
            await deleteService(id);
        }
    };

    const handleRecordSale = async () => {
        if (!selectedServiceId) return;

        await recordSale({
            serviceId: selectedServiceId,
            studentName: clientName || 'عميل',
            amountPaid: parseFloat(amountPaid),
            currency: saleCurrency,
            enrollmentDate: new Date().toISOString(),
            notes: saleNotes
        });

        closeSaleModal();
    };

    const openServiceModal = (service?: TeachingService) => {
        if (service) {
            setEditingService(service);
            setServiceTitle(service.title);
            setServiceDescription(service.description || "");
            setServicePrice(service.currentPrice.toString());
            setServiceCurrency(service.currency);
        } else {
            setEditingService(null);
            setServiceTitle('');
            setServiceDescription('');
            setServicePrice('0');
            setServiceCurrency('USD');
            setServiceType('service');
        }
        setIsServiceModalOpen(true);
    };

    const closeServiceModal = () => {
        setIsServiceModalOpen(false);
        setEditingService(null);
    };

    const openSaleModal = (service: TeachingService) => {
        setSelectedServiceId(service.id);
        setAmountPaid(service.currentPrice.toString());
        setSaleCurrency(service.currency);
        setClientName('');
        setSaleNotes('');
        setIsSaleModalOpen(true);
    };

    const closeSaleModal = () => {
        setIsSaleModalOpen(false);
        setSelectedServiceId(null);
    };

    const getServiceIcon = (type?: string) => {
        switch (type) {
            case 'consultation': return MessageSquare;
            case 'digital_product': return Package;
            case 'course': return GraduationCap;
            default: return Briefcase;
        }
    };

    const getServiceTypeLabel = (type?: string) => {
        switch (type) {
            case 'consultation': return 'استشارة';
            case 'digital_product': return 'منتج رقمي';
            case 'course': return 'كورس';
            default: return 'خدمة';
        }
    };

    return (
        <div className="h-[calc(100vh-2rem)] flex flex-col gap-6" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-card p-6 rounded-2xl border border-border shadow-sm">
                <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-l from-primary to-purple-600 bg-clip-text text-transparent">خدماتي</h2>
                    <p className="text-muted-foreground mt-1">إدارة الاستشارات، الخدمات، والمنتجات الرقمية</p>
                </div>
                <button
                    onClick={() => openServiceModal()}
                    className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/25 active:scale-95 flex items-center gap-2"
                >
                    <Plus size={20} /> إضافة خدمة جديدة
                </button>
            </div>

            {/* Content Grid */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-4">
                {services.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground border-2 border-dashed border-border/50 rounded-3xl bg-secondary/5">
                        <Briefcase size={64} className="mb-4 opacity-50" />
                        <h3 className="text-xl font-bold mb-2">لا توجد خدمات مضافة بعد</h3>
                        <p className="mb-6 max-w-sm">ابدأ بإضافة أول خدمة لك وتتبع أرباحك وعملائك بسهولة.</p>
                        <button
                            onClick={() => openServiceModal()}
                            className="text-primary font-bold hover:underline"
                        >
                            إضافة خدمة الآن
                        </button>
                    </div>
                ) : (
                    services.map(service => {
                        const stats = getServiceStats(service.id);
                        const Icon = getServiceIcon();
                        return (
                            <div key={service.id} className="bg-card rounded-2xl border border-border shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group">
                                <div className="p-6 flex-1 flex flex-col gap-4">
                                    <div className="flex justify-between items-start">
                                        <div className="bg-purple-500/10 text-purple-600 p-3 rounded-xl">
                                            <Icon size={24} />
                                        </div>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => openServiceModal(service)} className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDeleteService(service.id)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-500/70 hover:text-red-500">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold mb-2 line-clamp-1" title={service.title}>{service.title}</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">{service.description || "لا يوجد وصف"}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mt-auto">
                                        <div className="bg-secondary/30 p-3 rounded-xl">
                                            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Users size={12} /> العملاء</div>
                                            <div className="text-lg font-bold">{stats.clients}</div>
                                        </div>
                                        <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl">
                                            <div className="text-xs text-green-700 dark:text-green-400 mb-1 flex items-center gap-1"><DollarSign size={12} /> الأرباح</div>
                                            <div className="text-lg font-bold text-green-700 dark:text-green-400">{stats.revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-xs font-normal">{stats.currency}</span></div>
                                        </div>
                                    </div>

                                    <div className="mt-2 text-xs text-muted-foreground/70 bg-secondary/20 p-2 rounded-lg text-center">
                                        السعر: <span className="font-semibold text-foreground">{service.currentPrice} {service.currency}</span>
                                    </div>
                                </div>

                                <div className="p-4 border-t border-border bg-secondary/5">
                                    <button
                                        onClick={() => openSaleModal(service)}
                                        className="w-full py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Plus size={18} /> تسجيل عملية بيع
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Service Modal */}
            {isServiceModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-card w-full max-w-lg rounded-3xl border border-border shadow-2xl p-6 md:p-8 space-y-6 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center">
                            <h3 className="text-2xl font-bold">{editingService ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}</h3>
                            <button onClick={closeServiceModal} className="p-2 hover:bg-secondary rounded-full transition-colors"><X size={24} /></button>
                        </div>

                        <div className="space-y-4">
                            {/* Service Type */}
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground">نوع الخدمة</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {(['consultation', 'service', 'digital_product', 'course'] as ServiceType[]).map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setServiceType(type)}
                                            className={cn(
                                                "p-3 rounded-xl border text-sm font-medium transition-all flex flex-col items-center gap-2",
                                                serviceType === type
                                                    ? "border-primary bg-primary/10 text-primary"
                                                    : "border-border hover:border-primary/50"
                                            )}
                                        >
                                            {type === 'consultation' && <MessageSquare size={20} />}
                                            {type === 'service' && <Briefcase size={20} />}
                                            {type === 'digital_product' && <Package size={20} />}
                                            {type === 'course' && <GraduationCap size={20} />}
                                            {getServiceTypeLabel(type)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground">اسم الخدمة</label>
                                <input
                                    type="text"
                                    value={serviceTitle}
                                    onChange={(e) => setServiceTitle(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all text-foreground"
                                    placeholder="مثال: استشارة تسويقية، تصميم هوية بصرية..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground">وصف الخدمة</label>
                                <textarea
                                    value={serviceDescription}
                                    onChange={(e) => setServiceDescription(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all h-24 resize-none text-foreground"
                                    placeholder="وصف مختصر للخدمة وما تتضمنه..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-muted-foreground">السعر</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={servicePrice}
                                            onChange={(e) => setServicePrice(e.target.value)}
                                            className="w-full bg-background border border-border rounded-xl px-4 py-3 pl-16 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all text-foreground"
                                            placeholder="0"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-bold bg-background/50 px-2 py-1 rounded">
                                            {serviceCurrency}
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-muted-foreground">العملة</label>
                                    <select
                                        value={serviceCurrency}
                                        onChange={(e) => setServiceCurrency(e.target.value)}
                                        className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all text-foreground"
                                    >
                                        <option value="USD">USD ($)</option>
                                        <option value="AED">AED (د.إ)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="SAR">SAR (ر.س)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button onClick={closeServiceModal} className="flex-1 py-3.5 rounded-xl font-bold border border-border hover:bg-secondary transition-colors">إلغاء</button>
                            <button onClick={handleSaveService} className="flex-1 py-3.5 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/25">
                                {editingService ? 'حفظ التعديلات' : 'إضافة الخدمة'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Sale Modal */}
            {isSaleModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl p-6 md:p-8 space-y-6 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center">
                            <h3 className="text-2xl font-bold">تسجيل عملية بيع</h3>
                            <button onClick={closeSaleModal} className="p-2 hover:bg-secondary rounded-full transition-colors"><X size={24} /></button>
                        </div>

                        <div className="bg-green-500/10 text-green-700 dark:text-green-300 p-4 rounded-xl text-sm border border-green-500/20 mb-4">
                            سيتم تسجيل المبلغ في الأرباح. لن يتأثر هذا السجل إذا قمت بتغيير سعر الخدمة لاحقاً.
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground">اسم العميل (اختياري)</label>
                                <input
                                    type="text"
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all text-foreground"
                                    placeholder="اسم العميل..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground">المبلغ المدفوع</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={amountPaid}
                                        onChange={(e) => setAmountPaid(e.target.value)}
                                        className="w-full bg-background border border-border rounded-xl px-4 py-3 pl-16 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all font-bold text-lg text-foreground"
                                    />
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-bold bg-background/50 px-2 py-1 rounded">
                                        {saleCurrency}
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-muted-foreground">ملاحظات</label>
                                <textarea
                                    value={saleNotes}
                                    onChange={(e) => setSaleNotes(e.target.value)}
                                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/50 focus:border-primary focus:outline-none transition-all h-20 resize-none text-foreground"
                                    placeholder="ملاحظات إضافية..."
                                />
                            </div>
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button onClick={closeSaleModal} className="flex-1 py-3.5 rounded-xl font-bold border border-border hover:bg-secondary transition-colors">إلغاء</button>
                            <button onClick={handleRecordSale} className="flex-1 py-3.5 rounded-xl font-bold bg-green-600 text-white hover:bg-green-700 transition-all shadow-lg hover:shadow-green-500/25">
                                تأكيد البيع
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
