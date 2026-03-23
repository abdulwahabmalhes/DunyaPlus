import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const sadaqas = await prisma.ramadanSadaqa.findMany({
            where: { userId: user.id },
            orderBy: { date: 'desc' },
        });

        return NextResponse.json({ sadaqas });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch sadaqa records' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { amount, currency, description, type, date } = body;

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const sadaqa = await prisma.ramadanSadaqa.create({
            data: {
                userId: user.id,
                amount: parseFloat(amount),
                currency: currency || 'AED',
                description,
                type: type || 'sadaqa',
                date,
            },
        });

        return NextResponse.json({ sadaqa });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create sadaqa record' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        await prisma.ramadanSadaqa.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete sadaqa record' }, { status: 500 });
    }
}
