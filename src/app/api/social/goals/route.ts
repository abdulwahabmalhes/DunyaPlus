import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const socialGoals = await prisma.socialGoal.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ socialGoals });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { platform, targetValue, metric, currentValue, frequency } = body;

        if (!platform || targetValue === undefined) {
            return NextResponse.json(
                { error: 'المنصة والهدف مطلوبان' },
                { status: 400 }
            );
        }

        const goal = await (prisma as any).socialGoal.create({
            data: {
                userId,
                platform,
                metric: metric || 'posts',
                targetValue: Number(targetValue),
                currentValue: Number(currentValue) || 0,
                frequency: frequency || null,
            },
        });

        return NextResponse.json({ goal }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
