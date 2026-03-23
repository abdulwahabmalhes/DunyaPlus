import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, notFoundResponse } from '@/lib/api-helpers';

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await prisma.weightRecord.findFirst({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('سجل الوزن');

        await prisma.weightRecord.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
