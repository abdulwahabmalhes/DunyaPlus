import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface TeachingService {
    id: string;
    title: string;
    description?: string;
    currentPrice: number;
    currency: string;
    type: string;
    status: 'active' | 'archived';
    createdAt: Date;
    updatedAt: Date;
}

export interface TeachingSale {
    id: string;
    serviceId: string;
    studentName: string;
    amountPaid: number;
    currency: string;
    enrollmentDate: string;
    notes?: string;
    createdAt: Date;
    service?: TeachingService;
}

export function useTeaching() {
    const { data: session } = useSession();
    const [services, setServices] = useState<TeachingService[]>([]);
    const [sales, setSales] = useState<TeachingSale[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(async () => {
        if (!session) return;
        try {
            setLoading(true);
            const [servicesRes, salesRes] = await Promise.all([
                fetch('/api/teaching/services'),
                fetch('/api/teaching/sales')
            ]);

            if (servicesRes.ok && salesRes.ok) {
                const servicesData = await servicesRes.json();
                const salesData = await salesRes.json();
                setServices(servicesData.services || []);
                setSales(salesData.sales || []);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    const addService = async (serviceData: Partial<TeachingService>) => {
        try {
            const res = await fetch('/api/teaching/services', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(serviceData),
            });
            if (res.ok) {
                const data = await res.json();
                setServices(prev => [data.service, ...prev]);
                return data.service;
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateService = async (id: string, updates: Partial<TeachingService>) => {
        try {
            const res = await fetch(`/api/teaching/services/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (res.ok) {
                const data = await res.json();
                setServices(prev => prev.map(s => s.id === id ? data.service : s));
                return data.service;
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteService = async (id: string) => {
        try {
            const res = await fetch(`/api/teaching/services/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                setServices(prev => prev.filter(s => s.id !== id));
                setSales(prev => prev.filter(s => s.serviceId !== id));
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const recordSale = async (saleData: Partial<TeachingSale>) => {
        try {
            const res = await fetch('/api/teaching/sales', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(saleData),
            });
            if (res.ok) {
                const data = await res.json();
                setSales(prev => [data.sale, ...prev]);
                return data.sale;
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        services,
        sales,
        loading,
        error,
        refresh: fetchAll,
        addService,
        updateService,
        deleteService,
        recordSale
    };
}
