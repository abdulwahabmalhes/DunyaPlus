import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Get financial statistics
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const whereClause: any = { userId };
        if (startDate && endDate) {
            whereClause.date = { gte: startDate, lte: endDate };
        }

        // Get all transactions
        const transactions = await prisma.finance.findMany({
            where: whereClause,
        });

        // Calculate statistics
        const totalIncome = transactions
            .filter((t) => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalExpenses = transactions
            .filter((t) => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const weddingFund = transactions
            .reduce((sum, t) => sum + (t.weddingFundAmount || 0), 0);

        const balance = totalIncome - totalExpenses;

        // Group by category
        const expensesByCategory = transactions
            .filter((t) => t.type === 'expense')
            .reduce((acc: any, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const incomeByCategory = transactions
            .filter((t) => t.type === 'income')
            .reduce((acc: any, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        return NextResponse.json({
            stats: {
                totalIncome,
                totalExpenses,
                balance,
                weddingFund,
                expensesByCategory,
                incomeByCategory,
                transactionCount: transactions.length,
            },
        });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
