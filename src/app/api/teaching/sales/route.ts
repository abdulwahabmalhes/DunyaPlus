import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all sales
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const sales = await (prisma as any).teachingSale.findMany({
            where: { userId },
            include: { service: true },
            orderBy: { enrollmentDate: 'desc' },
        });

        return NextResponse.json({ sales });
    } catch (error) {
        console.error('GET Teaching Sales Error:', error);
        return serverErrorResponse();
    }
}

// POST new sale
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { serviceId, studentName, amountPaid, currency, enrollmentDate, notes } = body;

        if (!serviceId || amountPaid === undefined) {
            return NextResponse.json({ error: 'الخدمة والمبلغ مطلوبان' }, { status: 400 });
        }

        const sale = await (prisma as any).teachingSale.create({
            data: {
                userId,
                serviceId,
                studentName: studentName || 'عميل',
                amountPaid: Number(amountPaid),
                currency,
                enrollmentDate: enrollmentDate || new Date().toISOString(),
                notes,
            },
        });

        return NextResponse.json({ sale });
    } catch (error) {
        console.error('POST Teaching Sale Error:', error);
        return serverErrorResponse();
    }
}
