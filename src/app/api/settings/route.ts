import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse } from '@/lib/api-helpers';

export async function GET() {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        let settings = await prisma.settings.findUnique({
            where: { userId }
        });

        if (!settings) {
            // Fetch user's name from User model for initial settings
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { name: true, username: true }
            });

            // Create default settings if not exists
            settings = await prisma.settings.create({
                data: {
                    userId,
                    userName: user?.name || user?.username || 'المستخدم',
                    healthGoals: { startWeight: 125, targetWeight: 85 }
                }
            });
        }

        return NextResponse.json({ settings });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

export async function PUT(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { userName, healthGoals, sectionVisibility, sectionLabels, ramadanStartDate, ramadanModeEnabled } = body;

        const settings = await prisma.settings.upsert({
            where: { userId },
            update: {
                ...(userName !== undefined && { userName }),
                ...(healthGoals !== undefined && { healthGoals }),
                ...(sectionVisibility !== undefined && { sectionVisibility }),
                ...(sectionLabels !== undefined && { sectionLabels }),
                ...(ramadanStartDate !== undefined && { ramadanStartDate }),
                ...(ramadanModeEnabled !== undefined && { ramadanModeEnabled }),
            },
            create: {
                userId,
                userName: userName || 'المستخدم',
                healthGoals: healthGoals || { startWeight: 125, targetWeight: 85 },
                sectionVisibility,
                sectionLabels,
                ramadanStartDate,
                ramadanModeEnabled
            }
        });

        return NextResponse.json({ settings });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
