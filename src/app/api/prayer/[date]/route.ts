import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-helpers';

// GET
export async function GET(request: Request, { params }: { params: Promise<{ date: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { date } = await params;

        const log = await (prisma as any).prayerLog.findFirst({ where: { userId, date } });
        if (!log) {
            // Return a default log structure instead of 404 to avoid frontend errors on first load
            return NextResponse.json({ log: null });
        }

        return NextResponse.json({ log });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// PUT
export async function PUT(request: Request, { params }: { params: Promise<{ date: string }> }) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();
        const { date } = await params;
        const body = await request.json();

        const log = await (prisma as any).prayerLog.upsert({
            where: { userId_date: { userId, date } },
            update: {
                ...(body.fajr !== undefined && { fajr: body.fajr }),
                ...(body.dhuhr !== undefined && { dhuhr: body.dhuhr }),
                ...(body.asr !== undefined && { asr: body.asr }),
                ...(body.maghrib !== undefined && { maghrib: body.maghrib }),
                ...(body.isha !== undefined && { isha: body.isha }),
                ...(body.sunnah !== undefined && { sunnah: body.sunnah }),
                ...(body.fasting !== undefined && { fasting: body.fasting }),
                ...(body.quranPages !== undefined && { quranPages: body.quranPages }),
                ...(body.dhikr !== undefined && { dhikr: body.dhikr }),
                ...(body.customTasks !== undefined && { customTasks: body.customTasks }),
                ...(body.notes !== undefined && { notes: body.notes }),
            },
            create: {
                userId,
                date,
                fajr: body.fajr || false,
                dhuhr: body.dhuhr || false,
                asr: body.asr || false,
                maghrib: body.maghrib || false,
                isha: body.isha || false,
                sunnah: body.sunnah || false,
                fasting: body.fasting || false,
                quranPages: body.quranPages || 0,
                dhikr: body.dhikr || false,
                customTasks: body.customTasks || [],
                notes: body.notes,
            },
        });

        return NextResponse.json({ log });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
