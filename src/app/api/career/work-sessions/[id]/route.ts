import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT update work session
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { description, date, startTime, durationMinutes } = body;

        const existing = await (prisma as any).workSession.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('جلسة العمل');

        const session = await (prisma as any).workSession.update({
            where: { id },
            data: {
                description,
                date,
                startTime,
                durationMinutes: durationMinutes !== undefined ? Number(durationMinutes) : undefined,
            },
        });

        return NextResponse.json({ session });
    } catch (error) {
        console.error('PUT WorkSession Error:', error);
        return serverErrorResponse();
    }
}

// DELETE work session
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await (prisma as any).workSession.findUnique({
            where: { id, userId }
        });

        if (!existing) return notFoundResponse('جلسة العمل');

        await (prisma as any).workSession.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم الحذف بنجاح' });
    } catch (error) {
        console.error('DELETE WorkSession Error:', error);
        return serverErrorResponse();
    }
}
