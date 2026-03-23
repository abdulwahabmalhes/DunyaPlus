import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function GET() {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const weights = await prisma.weightRecord.findMany({
            where: { userId },
            orderBy: { date: 'asc' },
        });

        return NextResponse.json({ weights });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { weight, date, unit } = body;

        if (!weight || !date) {
            return NextResponse.json({ error: 'الرجاء توفير الوزن والتاريخ' }, { status: 400 });
        }

        const record = await prisma.weightRecord.create({
            data: {
                userId,
                weight: parseFloat(weight),
                date,
                unit: unit || 'kg',
            },
        });

        return NextResponse.json({ record });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
