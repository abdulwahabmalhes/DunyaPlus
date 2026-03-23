import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT update event
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();

        // Check ownership
        const existing = await (prisma as any).event.findUnique({ where: { id, userId } });
        if (!existing) return notFoundResponse('الحدث');

        const event = await (prisma as any).event.update({
            where: { id },
            data: {
                title: body.title,
                start: body.start,
                end: body.end,
                description: body.description,
                type: body.type,
                status: body.status,
            },
        });

        return NextResponse.json({ event });
    } catch (error) {
        console.error('PUT Event Error:', error);
        return serverErrorResponse();
    }
}

// DELETE event
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        // Check ownership
        const existing = await (prisma as any).event.findUnique({ where: { id, userId } });
        if (!existing) return notFoundResponse('الحدث');

        await (prisma as any).event.delete({ where: { id } });

        return NextResponse.json({ message: 'تم حذف الحدث' });
    } catch (error) {
        console.error('DELETE Event Error:', error);
        return serverErrorResponse();
    }
}
