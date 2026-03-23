import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkAdminAuth } from '@/lib/admin-auth';
import bcrypt from 'bcryptjs';

// GET all users (admin only)
export async function GET() {
    try {
        const isAdmin = await checkAdminAuth();
        if (!isAdmin) {
            return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
        }

        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                username: true,
                name: true,
                role: true,
                isActive: true,
                subscriptionStatus: true,
                subscriptionExpiry: true,
                subscriptionAmount: true,
                job: true,
                age: true,
                country: true,
                currency: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json({ users });
    } catch (error) {
        console.error('Admin users error:', error);
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}

// POST create new user (admin only)
export async function POST(request: Request) {
    try {
        const isAdmin = await checkAdminAuth();
        if (!isAdmin) {
            return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
        }

        const body = await request.json();
        const { username, password, name, email, subscriptionAmount, subscriptionExpiry, subscriptionStatus, job, age, country, currency } = body;

        if (!username || !password) {
            return NextResponse.json({ error: 'اسم المستخدم وكلمة السر مطلوبة' }, { status: 400 });
        }

        // Check if username exists
        const existingUser = await prisma.user.findUnique({
            where: { username }
        });

        if (existingUser) {
            return NextResponse.json({ error: 'اسم المستخدم موجود مسبقاً' }, { status: 400 });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                name: name || username,
                email: email || null,
                job: job || null,
                age: age ? parseInt(age) : null,
                country: country || null,
                currency: currency || "AED",
                role: 'user',
                isActive: true,
                subscriptionStatus: subscriptionStatus || 'active',
                subscriptionExpiry: subscriptionExpiry || null,
                subscriptionAmount: subscriptionAmount || null,
            },
            select: {
                id: true,
                username: true,
                name: true,
                email: true,
                role: true,
                isActive: true,
                subscriptionStatus: true,
                subscriptionExpiry: true,
                subscriptionAmount: true,
                createdAt: true,
            }
        });

        return NextResponse.json({ user }, { status: 201 });
    } catch (error) {
        console.error('Admin create user error:', error);
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}
