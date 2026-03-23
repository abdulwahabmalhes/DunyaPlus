import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');

        if (!date) {
            return NextResponse.json({ error: 'التاريخ مطلوب' }, { status: 400 });
        }

        const log = await prisma.waterLog.findUnique({
            where: {
                userId_date: { userId, date }
            }
        });

        return NextResponse.json({ log: log || { amount: 0, date } });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { date, amount } = body;

        if (!date || amount === undefined) {
            return NextResponse.json({ error: 'البيانات ناقصة' }, { status: 400 });
        }

        const log = await prisma.waterLog.upsert({
            where: {
                userId_date: { userId, date }
            },
            update: { amount },
            create: { userId, date, amount }
        });

        return NextResponse.json({ log });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
