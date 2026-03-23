import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface FinanceTransaction {
    id: string;
    type: 'income' | 'expense';
    category: string;
    amount: number;
    description?: string;
    date: string;
    weddingFundAllocation?: number;
    goalId?: string;
    goalContribution?: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface FinanceStats {
    totalIncome: number;
    totalExpenses: number;
    balance: number;
    weddingFundTotal: number;
    monthlyIncome: number;
    monthlyExpenses: number;
}

export function useFinance() {
    const { data: session } = useSession();
    const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
    const [stats, setStats] = useState<FinanceStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTransactions = useCallback(async () => {
        if (!session) {
            setTransactions([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/finance');

            if (!res.ok) {
                throw new Error('Failed to fetch transactions');
            }

            const data = await res.json();
            setTransactions(data.transactions || []);
            setError(null);
        } catch (err: any) {
            setError(err.message);
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    }, [session]);

    const fetchStats = useCallback(async () => {
        if (!session) return;

        try {
            const res = await fetch('/api/finance/stats');

            if (!res.ok) {
                throw new Error('Failed to fetch stats');
            }

            const data = await res.json();
            setStats(data.stats);
        } catch (err: any) {
            setError(err.message);
        }
    }, [session]);

    useEffect(() => {
        fetchTransactions();
        fetchStats();
    }, [fetchTransactions, fetchStats]);

    const addTransaction = async (transactionData: Omit<FinanceTransaction, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            const res = await fetch('/api/finance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transactionData),
            });

            if (!res.ok) {
                throw new Error('Failed to add transaction');
            }

            const data = await res.json();
            setTransactions(prev => [...prev, data.transaction]);
            fetchStats(); // Refresh stats
            return data.transaction;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateTransaction = async (id: string, updates: Partial<FinanceTransaction>) => {
        try {
            const res = await fetch(`/api/finance/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });

            if (!res.ok) {
                throw new Error('Failed to update transaction');
            }

            const data = await res.json();
            setTransactions(prev => prev.map(t => t.id === id ? data.transaction : t));
            fetchStats(); // Refresh stats
            return data.transaction;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteTransaction = async (id: string) => {
        try {
            const res = await fetch(`/api/finance/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                throw new Error('Failed to delete transaction');
            }

            setTransactions(prev => prev.filter(t => t.id !== id));
            fetchStats(); // Refresh stats
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    return {
        transactions,
        stats,
        loading,
        error,
        refresh: fetchTransactions,
        refreshStats: fetchStats,
        addTransaction,
        updateTransaction,
        deleteTransaction,
    };
}
