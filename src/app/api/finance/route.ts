import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Fetch all finance transactions
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type'); // 'income' or 'expense'
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const transactions = await prisma.finance.findMany({
            where: {
                userId,
                ...(type && { type }),
                ...(startDate && endDate && {
                    date: {
                        gte: startDate,
                        lte: endDate,
                    },
                }),
            },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ transactions });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - Create a new transaction
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { type, amount, category, description, date, weddingFundAmount } = body;

        if (!type || !amount || !category || !date) {
            return NextResponse.json(
                { error: 'النوع، المبلغ، الفئة والتاريخ مطلوبة' },
                { status: 400 }
            );
        }

        if (!['income', 'expense'].includes(type)) {
            return NextResponse.json(
                { error: 'النوع يجب أن يكون income أو expense' },
                { status: 400 }
            );
        }

        const transaction = await prisma.finance.create({
            data: {
                userId,
                type,
                amount: parseFloat(amount),
                category,
                description: description || null,
                date,
                weddingFundAmount: weddingFundAmount ? parseFloat(weddingFundAmount) : null,
            },
        });

        return NextResponse.json({ transaction }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
