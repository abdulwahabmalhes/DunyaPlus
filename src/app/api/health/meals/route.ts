import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');

        const meals = await prisma.meal.findMany({
            where: {
                userId,
                ...(date && { date })
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ meals });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { type, description, date, calories } = body;

        if (!type || !description || !date) {
            return NextResponse.json({ error: 'الرجاء توفير كافة البيانات المطلوبة' }, { status: 400 });
        }

        const meal = await prisma.meal.create({
            data: {
                userId,
                type,
                description,
                date,
                calories: calories ? parseInt(calories) : null,
            },
        });

        return NextResponse.json({ meal });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
