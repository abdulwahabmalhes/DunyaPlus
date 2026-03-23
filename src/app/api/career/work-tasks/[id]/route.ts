import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// PUT - Update a work task
export async function PUT(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await context.params;
        const body = await request.json();

        // First verify the task belongs to this user
        const existingTask = await prisma.workTask.findFirst({
            where: { id, userId }
        });

        if (!existingTask) {
            return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        }

        const workTask = await prisma.workTask.update({
            where: { id },
            data: body,
        });

        return NextResponse.json({ workTask });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// DELETE - Delete a work task
export async function DELETE(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await context.params;

        // First verify the task belongs to this user
        const existingTask = await prisma.workTask.findFirst({
            where: { id, userId }
        });

        if (!existingTask) {
            return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        }

        await prisma.workTask.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return serverErrorResponse(error);
    }
}


