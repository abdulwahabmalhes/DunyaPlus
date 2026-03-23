import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all services
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const services = await (prisma as any).teachingService.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ services });
    } catch (error) {
        console.error('GET Teaching Services Error:', error);
        return serverErrorResponse();
    }
}

// POST new service
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, description, currentPrice, currency, type } = body;

        const service = await (prisma as any).teachingService.create({
            data: {
                userId,
                title,
                description,
                currentPrice: Number(currentPrice),
                currency: currency || 'USD',
                type: type || 'service',
                status: 'active',
            },
        });

        return NextResponse.json({ service });
    } catch (error) {
        console.error('POST Teaching Service Error:', error);
        return serverErrorResponse();
    }
}
