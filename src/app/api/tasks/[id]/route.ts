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

        const existing = await prisma.task.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('المهمة');

        const task = await prisma.task.update({
            where: { id },
            data: {
                ...(body.title !== undefined && { title: body.title }),
                ...(body.description !== undefined && { description: body.description }),
                ...(body.completed !== undefined && { completed: body.completed }),
                ...(body.priority !== undefined && { priority: body.priority }),
                ...(body.date !== undefined && { date: body.date }),
                ...(body.category !== undefined && { category: body.category }),
            },
        });

        return NextResponse.json({ task });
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

        const existing = await prisma.task.findFirst({ where: { id, userId } });
        if (!existing) return notFoundResponse('المهمة');

        await prisma.task.delete({ where: { id } });
        return NextResponse.json({ message: 'تم حذف المهمة بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
