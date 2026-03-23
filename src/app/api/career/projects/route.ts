import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all projects
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const projects = await (prisma as any).project.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ projects });
    } catch (error) {
        console.error('GET Projects Error:', error);
        return serverErrorResponse();
    }
}

// POST new project
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { title, clientId, clientName, value, paidAmount, currency, status, serviceDetails, notes } = body;

        if (!title) return NextResponse.json({ error: 'العنوان مطلوب' }, { status: 400 });

        const project = await (prisma as any).project.create({
            data: {
                userId,
                title,
                clientId,
                clientName,
                value: Number(value) || 0,
                paidAmount: Number(paidAmount) || 0,
                currency: currency || 'AED',
                status: status || 'lead',
                serviceDetails,
                notes,
            },
        });

        return NextResponse.json({ project });
    } catch (error) {
        console.error('POST Project Error:', error);
        return serverErrorResponse();
    }
}
