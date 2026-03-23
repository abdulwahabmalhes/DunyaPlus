import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET all education records
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const records = await prisma.education.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ records });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - create new education record
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { courseTitle, platform, progress, totalHours, completedHours, status, certificateUrl } = body;

        if (!courseTitle) {
            return NextResponse.json(
                { error: 'عنوان الكورس مطلوب' },
                { status: 400 }
            );
        }

        const record = await prisma.education.create({
            data: {
                userId,
                courseTitle,
                platform: platform || "Unknown",
                progress: progress || 0,
                totalHours: totalHours || null,
                completedHours: completedHours || null,
                status: status || "in-progress",
                certificateUrl: certificateUrl || null,
            },
        });

        return NextResponse.json({ record }, { status: 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
