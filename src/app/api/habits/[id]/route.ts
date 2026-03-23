import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// PUT
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { id } = await params;
        const body = await request.json();

        const existing = await prisma.habit.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('العادة');

        const habit = await prisma.habit.update({
            where: { id },
            data: {
                ...(body.title !== undefined && { title: body.title }),
                ...(body.type !== undefined && { type: body.type }),
                ...(body.frequency !== undefined && { frequency: body.frequency }),
                ...(body.icon !== undefined && { icon: body.icon }),
                ...(body.color !== undefined && { color: body.color }),
                ...(body.target !== undefined && { target: body.target }),
                ...(body.isArchived !== undefined && { isArchived: body.isArchived }),
            },
        });

        return NextResponse.json({ habit });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// DELETE
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { id } = await params;

        const existing = await prisma.habit.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('العادة');

        await prisma.habit.delete({ where: { id } });
        return NextResponse.json({ message: 'تم حذف العادة بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
