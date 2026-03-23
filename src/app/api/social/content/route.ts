import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all social content
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const content = await prisma.socialContent.findMany({
            where: { userId },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ content });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - create new social content
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { platform, title, description, date, status, url } = body;

        if (!platform || !title || !date) {
            return NextResponse.json(
                { error: 'المنصة والعنوان والتاريخ مطلوبون' },
                { status: 400 }
            );
        }

        const content = await prisma.socialContent.create({
            data: {
                userId,
                platform,
                title,
                description: description || null,
                date,
                status: status || "planned",
                url: url || null,
            },
        });

        return NextResponse.json({ content }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
