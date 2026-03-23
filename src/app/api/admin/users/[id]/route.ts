import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkAdminAuth } from '@/lib/admin-auth';
import bcrypt from 'bcryptjs';

// PUT update user (admin only)
export async function PUT(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const isAdmin = await checkAdminAuth();
        if (!isAdmin) {
            return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
        }

        const { id } = await context.params;
        const body = await request.json();
        const { name, email, isActive, subscriptionStatus, subscriptionExpiry, subscriptionAmount, password } = body;

        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (isActive !== undefined) updateData.isActive = isActive;
        if (subscriptionStatus !== undefined) updateData.subscriptionStatus = subscriptionStatus;
        if (subscriptionExpiry !== undefined) updateData.subscriptionExpiry = subscriptionExpiry;
        if (subscriptionStatus !== undefined) updateData.subscriptionStatus = subscriptionStatus;
        if (subscriptionExpiry !== undefined) updateData.subscriptionExpiry = subscriptionExpiry;
        if (subscriptionAmount !== undefined) updateData.subscriptionAmount = subscriptionAmount;

        const { job, age, country, currency } = body;
        if (job !== undefined) updateData.job = job;
        if (age !== undefined) updateData.age = age ? parseInt(age) : null;
        if (country !== undefined) updateData.country = country;
        if (currency !== undefined) updateData.currency = currency;

        // If password provided, hash it
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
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
                job: true,
                age: true,
                country: true,
                currency: true,
                createdAt: true,
                updatedAt: true,
            }
        });

        return NextResponse.json({ user });
    } catch (error) {
        console.error('Admin update user error:', error);
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}

// DELETE user (admin only)
export async function DELETE(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const isAdmin = await checkAdminAuth();
        if (!isAdmin) {
            return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
        }

        const { id } = await context.params;

        await prisma.user.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Admin delete user error:', error);
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}
