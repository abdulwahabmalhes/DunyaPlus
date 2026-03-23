import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET - single log by ID
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { id } = await params;

        const log = await prisma.habitLog.findFirst({ where: { id, userId } });
        if (!log) return notFoundResponse('السجل');

        return NextResponse.json({ log });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
