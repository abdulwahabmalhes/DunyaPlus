import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    notFoundResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// PUT
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;
        const body = await request.json();
        const { courseTitle, platform, progress, totalHours, completedHours, status, certificateUrl } = body;

        const existing = await prisma.education.findFirst({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('السجل التعليمي');

        const record = await prisma.education.update({
            where: { id },
            data: {
                ...(courseTitle !== undefined && { courseTitle }),
                ...(platform !== undefined && { platform }),
                ...(progress !== undefined && { progress }),
                ...(totalHours !== undefined && { totalHours }),
                ...(completedHours !== undefined && { completedHours }),
                ...(status !== undefined && { status }),
                ...(certificateUrl !== undefined && { certificateUrl }),
            },
        });

        return NextResponse.json({ record });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// DELETE
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { id } = await params;

        const existing = await prisma.education.findFirst({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('السجل التعليمي');

        await prisma.education.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم حذف السجل بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
