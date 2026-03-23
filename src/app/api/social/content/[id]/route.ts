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
        const { platform, title, description, date, status, url } = body;

        const existing = await prisma.socialContent.findFirst({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('المحتوى الاجتماعي');

        const content = await prisma.socialContent.update({
            where: { id },
            data: {
                ...(platform !== undefined && { platform }),
                ...(title !== undefined && { title }),
                ...(description !== undefined && { description }),
                ...(date !== undefined && { date }),
                ...(status !== undefined && { status }),
                ...(url !== undefined && { url }),
            },
        });

        return NextResponse.json({ content });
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

        const existing = await prisma.socialContent.findFirst({
            where: { id, userId },
        });

        if (!existing) return notFoundResponse('المحتوى الاجتماعي');

        await prisma.socialContent.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'تم حذف المحتوى بنجاح' });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
