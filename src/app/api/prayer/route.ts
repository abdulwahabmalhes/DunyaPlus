import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
    getAuthenticatedUser,
    unauthorizedResponse,
    serverErrorResponse,
} from '@/lib/api-helpers';

// GET - Fetch prayer logs
export async function GET(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const logs = await prisma.prayerLog.findMany({
            where: {
                userId,
                ...(startDate && endDate && {
                    date: {
                        gte: startDate,
                        lte: endDate,
                    },
                }),
            },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ logs });
    } catch (error) {
        return serverErrorResponse(error);
    }
}

// POST - Create or update prayer log
export async function POST(request: Request) {
    try {
        const userId = await getAuthenticatedUser();
        if (!userId) return unauthorizedResponse();

        const body = await request.json();
        const { date, fajr, dhuhr, asr, maghrib, isha } = body;

        if (!date) {
            return NextResponse.json(
                { error: 'التاريخ مطلوب' },
                { status: 400 }
            );
        }

        // Check if log exists
        const existing = await prisma.prayerLog.findUnique({
            where: {
                userId_date: {
                    userId,
                    date,
                },
            },
        });

        let log;
        if (existing) {
            // Update
            log = await prisma.prayerLog.update({
                where: { id: existing.id },
                data: {
                    ...(fajr !== undefined && { fajr }),
                    ...(dhuhr !== undefined && { dhuhr }),
                    ...(asr !== undefined && { asr }),
                    ...(maghrib !== undefined && { maghrib }),
                    ...(isha !== undefined && { isha }),
                },
            });
        } else {
            // Create
            log = await prisma.prayerLog.create({
                data: {
                    userId,
                    date,
                    fajr: fajr ?? false,
                    dhuhr: dhuhr ?? false,
                    asr: asr ?? false,
                    maghrib: maghrib ?? false,
                    isha: isha ?? false,
                },
            });
        }

        return NextResponse.json({ log }, { status: existing ? 200 : 201 });
    } catch (error) {
        return serverErrorResponse(error);
    }
}
