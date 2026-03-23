"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Users, DollarSign, UserPlus, Trash2, Edit, Check, X,
    AlertCircle, RefreshCw, Crown, LogOut, Home
} from "lucide-react";
import { format } from "date-fns";
import { sounds } from "@/lib/sounds";

interface User {
    id: string;
    username: string;
    name: string | null;
    email: string | null;
    role: string;
    isActive: boolean;
    subscriptionStatus: string;
    subscriptionExpiry: string | null;
    subscriptionAmount: number | null;
    job?: string;
    age?: number;
    country?: string;
    currency?: string;
    createdAt: string;
}

interface Stats {
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    activeSubscriptions: number;
}

export default function AdminDashboard() {
    const router = useRouter();

    const [users, setUsers] = useState<User[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // New user form
    const [showNewUserForm, setShowNewUserForm] = useState(false);
    const [newUser, setNewUser] = useState({
        username: '',
        password: '',
        name: '',
        email: '',
        subscriptionAmount: '',
        subscriptionExpiry: '',
        subscriptionStatus: 'active',
        job: '',
        age: '',
        country: '',
        currency: 'AED'
    });

    // Edit user
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<User & { age: string | number }>>({});

    // Check auth and fetch data
    useEffect(() => {
        checkAuthAndFetch();
    }, []);

    const checkAuthAndFetch = async () => {
        try {
            const authRes = await fetch('/api/admin/auth');
            if (!authRes.ok) {
                router.push('/admin');
                return;
            }
            await fetchData();
        } catch {
            router.push('/admin');
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, statsRes] = await Promise.all([
                fetch('/api/admin/users'),
                fetch('/api/admin/stats')
            ]);

            if (!usersRes.ok || !statsRes.ok) {
                router.push('/admin');
                return;
            }

            const usersData = await usersRes.json();
            const statsData = await statsRes.json();

            setUsers(usersData.users);
            setStats(statsData.stats);
            setError(null);
        } catch {
            setError('حدث خطأ');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await fetch('/api/admin/auth', { method: 'DELETE' });
        router.push('/admin');
    };

    // Create user
    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newUser,
                    subscriptionAmount: newUser.subscriptionAmount ? parseFloat(newUser.subscriptionAmount) : null,
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error);
            }

            sounds.playSuccess();
            setShowNewUserForm(false);
            setNewUser({
                username: '',
                password: '',
                name: '',
                email: '',
                subscriptionAmount: '',
                subscriptionExpiry: '',
                subscriptionStatus: 'active',
                job: '',
                age: '',
                country: '',
                currency: 'AED'
            });
            fetchData();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'فشل إنشاء المستخدم');
        }
    };

    // Update user
    const handleUpdateUser = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm),
            });

            if (!res.ok) throw new Error('فشل التحديث');

            sounds.playClick();
            setEditingUserId(null);
            fetchData();
        } catch {
            setError('فشل تحديث المستخدم');
        }
    };

    // Delete user
    const handleDeleteUser = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع بياناته!')) return;

        try {
            const res = await fetch(`/api/admin/users/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('فشل الحذف');

            sounds.playDelete();
            fetchData();
        } catch {
            setError('فشل حذف المستخدم');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-yellow-500"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background p-6" dir="rtl">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <Crown className="text-yellow-500" size={32} />
                        <h1 className="text-3xl font-black">لوحة الإدارة</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => router.push('/')}
                            className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg hover:bg-secondary/80"
                        >
                            <Home size={18} />
                            الرئيسية
                        </button>
                        <button
                            onClick={fetchData}
                            className="flex items-center gap-2 bg-secondary px-4 py-2 rounded-lg hover:bg-secondary/80"
                        >
                            <RefreshCw size={18} />
                            تحديث
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 bg-red-500/10 text-red-500 px-4 py-2 rounded-lg hover:bg-red-500/20"
                        >
                            <LogOut size={18} />
                            خروج
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
                        <AlertCircle size={18} />
                        {error}
                        <button onClick={() => setError(null)} className="mr-auto">
                            <X size={18} />
                        </button>
                    </div>
                )}

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-card border border-border rounded-xl p-5">
                            <div className="flex items-center gap-3 mb-2">
                                <Users className="text-primary" size={24} />
                                <span className="text-muted-foreground text-sm">إجمالي المستخدمين</span>
                            </div>
                            <p className="text-3xl font-black">{stats.totalUsers}</p>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-5">
                            <div className="flex items-center gap-3 mb-2">
                                <Check className="text-green-500" size={24} />
                                <span className="text-muted-foreground text-sm">اشتراكات نشطة</span>
                            </div>
                            <p className="text-3xl font-black text-green-500">{stats.activeSubscriptions}</p>
                        </div>
                        <div className="bg-card border border-border rounded-xl p-5">
                            <div className="flex items-center gap-3 mb-2">
                                <AlertCircle className="text-yellow-500" size={24} />
                                <span className="text-muted-foreground text-sm">تجريبي</span>
                            </div>
                            <p className="text-3xl font-black text-yellow-500">{stats.totalUsers}</p>
                        </div>
                        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/5 border border-green-500/20 rounded-xl p-5">
                            <div className="flex items-center gap-3 mb-2">
                                <DollarSign className="text-green-500" size={24} />
                                <span className="text-muted-foreground text-sm">إجمالي الإيرادات</span>
                            </div>
                            <p className="text-3xl font-black text-green-500">{stats.totalRevenue.toLocaleString()} د.إ</p>
                        </div>
                    </div>
                )}

                {/* Add User Button */}
                <div className="mb-6">
                    <button
                        onClick={() => setShowNewUserForm(!showNewUserForm)}
                        className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-yellow-400"
                    >
                        <UserPlus size={20} />
                        إضافة مستخدم جديد
                    </button>
                </div>

                {/* New User Form */}
                {showNewUserForm && (
                    <div className="bg-card border border-border rounded-xl p-6 mb-6">
                        <h3 className="font-bold text-lg mb-4">إنشاء مستخدم جديد</h3>
                        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="اسم المستخدم *"
                                value={newUser.username}
                                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                                required
                            />
                            <input
                                type="password"
                                placeholder="كلمة السر *"
                                value={newUser.password}
                                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                                required
                            />
                            <input
                                type="text"
                                placeholder="الاسم الكامل"
                                value={newUser.name}
                                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            />
                            <input
                                type="email"
                                placeholder="البريد الإلكتروني"
                                value={newUser.email}
                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            />
                            <input
                                type="number"
                                placeholder="قيمة الاشتراك (د.إ)"
                                value={newUser.subscriptionAmount}
                                onChange={(e) => setNewUser({ ...newUser, subscriptionAmount: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            />
                            <input
                                type="date"
                                placeholder="تاريخ انتهاء الاشتراك"
                                value={newUser.subscriptionExpiry}
                                onChange={(e) => setNewUser({ ...newUser, subscriptionExpiry: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            />
                            <input
                                type="text"
                                placeholder="المسمى الوظيفي"
                                value={newUser.job}
                                onChange={(e) => setNewUser({ ...newUser, job: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            />
                            <input
                                type="number"
                                placeholder="العمر"
                                value={newUser.age}
                                onChange={(e) => setNewUser({ ...newUser, age: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            />
                            <select
                                value={newUser.country}
                                onChange={(e) => setNewUser({ ...newUser, country: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            >
                                <option value="">اختر الدولة</option>
                                <option value="SY">سوريا 🇸🇾</option>
                                <option value="AE">الإمارات 🇦🇪</option>
                                <option value="SA">السعودية 🇸🇦</option>
                                <option value="QA">قطر 🇶🇦</option>
                                <option value="EG">مصر 🇪🇬</option>
                                <option value="TR">تركيا 🇹🇷</option>
                                <option value="JO">الأردن 🇯🇴</option>
                                <option value="LB">لبنان 🇱🇧</option>
                                <option value="KW">الكويت 🇰🇼</option>
                                <option value="BH">البحرين 🇧🇭</option>
                                <option value="OM">عمان 🇴🇲</option>
                                <option value="IQ">العراق 🇮🇶</option>
                            </select>
                            <select
                                value={newUser.currency}
                                onChange={(e) => setNewUser({ ...newUser, currency: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            >
                                <option value="AED">درهم إماراتي (AED)</option>
                                <option value="SAR">ريال سعودي (SAR)</option>
                                <option value="QAR">ريال قطري (QAR)</option>
                                <option value="EGP">جنيه مصري (EGP)</option>
                                <option value="SYP">ليرة سورية (SYP)</option>
                                <option value="TRY">ليرة تركية (TRY)</option>
                                <option value="USD">دولار أمريكي (USD)</option>
                                <option value="EUR">يورو (EUR)</option>
                            </select>
                            <select
                                value={newUser.subscriptionStatus}
                                onChange={(e) => setNewUser({ ...newUser, subscriptionStatus: e.target.value })}
                                className="bg-secondary border border-border rounded-lg px-4 py-3"
                            >
                                <option value="active">نشط</option>
                                <option value="trial">تجريبي</option>
                                <option value="expired">منتهي</option>
                            </select>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="bg-green-500 text-white px-6 py-3 rounded-lg font-bold flex-1"
                                >
                                    إنشاء
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowNewUserForm(false)}
                                    className="bg-secondary px-6 py-3 rounded-lg"
                                >
                                    إلغاء
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Users Table */}
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-secondary">
                                <tr>
                                    <th className="px-4 py-3 text-right text-sm font-bold">المستخدم</th>
                                    <th className="px-4 py-3 text-right text-sm font-bold">الحالة</th>
                                    <th className="px-4 py-3 text-right text-sm font-bold">الاشتراك</th>
                                    <th className="px-4 py-3 text-right text-sm font-bold">المبلغ</th>
                                    <th className="px-4 py-3 text-right text-sm font-bold">الانتهاء</th>
                                    <th className="px-4 py-3 text-right text-sm font-bold">تاريخ الإنشاء</th>
                                    <th className="px-4 py-3 text-right text-sm font-bold">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id} className="border-t border-border hover:bg-secondary/50">
                                        <td className="px-4 py-4">
                                            <div>
                                                <p className="font-bold">{user.name || user.username}</p>
                                                <p className="text-xs text-muted-foreground">@{user.username}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs ${user.isActive
                                                ? 'bg-green-500/20 text-green-500'
                                                : 'bg-red-500/20 text-red-500'
                                                }`}>
                                                {user.isActive ? 'نشط' : 'معطل'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs ${user.subscriptionStatus === 'active' ? 'bg-green-500/20 text-green-500' :
                                                user.subscriptionStatus === 'trial' ? 'bg-yellow-500/20 text-yellow-500' :
                                                    'bg-red-500/20 text-red-500'
                                                }`}>
                                                {user.subscriptionStatus === 'active' ? 'نشط' :
                                                    user.subscriptionStatus === 'trial' ? 'تجريبي' : 'منتهي'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 font-bold">
                                            {user.subscriptionAmount ? `${user.subscriptionAmount} د.إ` : '-'}
                                        </td>
                                        <td className="px-4 py-4 text-sm">
                                            {user.subscriptionExpiry || '-'}
                                        </td>
                                        <td className="px-4 py-4 text-sm text-muted-foreground">
                                            {format(new Date(user.createdAt), 'yyyy-MM-dd')}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingUserId(user.id);
                                                        setEditForm(user);
                                                    }}
                                                    className="p-2 hover:bg-secondary rounded-lg text-primary"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="p-2 hover:bg-red-500/10 rounded-lg text-red-500"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Edit Modal */}
                {editingUserId && (
                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
                        <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md">
                            <h3 className="font-bold text-lg mb-4">تعديل المستخدم</h3>
                            <div className="space-y-4">
                                <input
                                    type="text"
                                    placeholder="الاسم"
                                    value={editForm.name || ''}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                />
                                <select
                                    value={editForm.subscriptionStatus || 'trial'}
                                    onChange={(e) => setEditForm({ ...editForm, subscriptionStatus: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                >
                                    <option value="active">نشط</option>
                                    <option value="trial">تجريبي</option>
                                    <option value="expired">منتهي</option>
                                </select>
                                <input
                                    type="number"
                                    placeholder="قيمة الاشتراك"
                                    value={editForm.subscriptionAmount || ''}
                                    onChange={(e) => setEditForm({ ...editForm, subscriptionAmount: parseFloat(e.target.value) })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                />
                                <input
                                    type="date"
                                    placeholder="تاريخ الانتهاء"
                                    value={editForm.subscriptionExpiry || ''}
                                    onChange={(e) => setEditForm({ ...editForm, subscriptionExpiry: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                />
                                <input
                                    type="text"
                                    placeholder="المسمى الوظيفي"
                                    value={editForm.job || ''}
                                    onChange={(e) => setEditForm({ ...editForm, job: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                />
                                <input
                                    type="number"
                                    placeholder="العمر"
                                    value={editForm.age || ''}
                                    onChange={(e) => setEditForm({ ...editForm, age: e.target.value ? parseInt(e.target.value) : undefined })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                />
                                <select
                                    value={editForm.country || ''}
                                    onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                >
                                    <option value="">اختر الدولة</option>
                                    <option value="SY">سوريا 🇸🇾</option>
                                    <option value="AE">الإمارات 🇦🇪</option>
                                    <option value="SA">السعودية 🇸🇦</option>
                                    <option value="QA">قطر 🇶🇦</option>
                                    <option value="EG">مصر 🇪🇬</option>
                                    <option value="TR">تركيا 🇹🇷</option>
                                    <option value="JO">الأردن 🇯🇴</option>
                                    <option value="LB">لبنان 🇱🇧</option>
                                    <option value="KW">الكويت 🇰🇼</option>
                                    <option value="BH">البحرين 🇧🇭</option>
                                    <option value="OM">عمان 🇴🇲</option>
                                    <option value="IQ">العراق 🇮🇶</option>
                                </select>
                                <select
                                    value={editForm.currency || 'AED'}
                                    onChange={(e) => setEditForm({ ...editForm, currency: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg px-4 py-3"
                                >
                                    <option value="AED">درهم إماراتي (AED)</option>
                                    <option value="SAR">ريال سعودي (SAR)</option>
                                    <option value="QAR">ريال قطري (QAR)</option>
                                    <option value="EGP">جنيه مصري (EGP)</option>
                                    <option value="SYP">ليرة سورية (SYP)</option>
                                    <option value="TRY">ليرة تركية (TRY)</option>
                                    <option value="USD">دولار أمريكي (USD)</option>
                                    <option value="EUR">يورو (EUR)</option>
                                </select>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={editForm.isActive}
                                        onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                                        className="w-5 h-5"
                                    />
                                    الحساب نشط
                                </label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleUpdateUser(editingUserId)}
                                        className="bg-yellow-500 text-black px-6 py-3 rounded-lg font-bold flex-1"
                                    >
                                        حفظ
                                    </button>
                                    <button
                                        onClick={() => setEditingUserId(null)}
                                        className="bg-secondary px-6 py-3 rounded-lg"
                                    >
                                        إلغاء
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
