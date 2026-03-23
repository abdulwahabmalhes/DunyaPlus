import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkAdminAuth } from '@/lib/admin-auth';

// GET admin stats
export async function GET() {
    try {
        const isAdmin = await checkAdminAuth();
        if (!isAdmin) {
            return NextResponse.json({ error: 'غير مصرح' }, { status: 403 });
        }

        // Total users count
        const totalUsers = await prisma.user.count();

        // Active users count
        const activeUsers = await prisma.user.count({
            where: { isActive: true }
        });

        // Users by subscription status
        const trialUsers = await prisma.user.count({
            where: { subscriptionStatus: 'trial' }
        });

        const activeSubscriptions = await prisma.user.count({
            where: { subscriptionStatus: 'active' }
        });

        const expiredSubscriptions = await prisma.user.count({
            where: { subscriptionStatus: 'expired' }
        });

        // Total revenue (sum of subscriptionAmount for all users)
        const revenueResult = await prisma.user.aggregate({
            _sum: {
                subscriptionAmount: true
            }
        });
        const totalRevenue = revenueResult._sum.subscriptionAmount || 0;

        // Recent users (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentUsers = await prisma.user.count({
            where: {
                createdAt: {
                    gte: sevenDaysAgo
                }
            }
        });

        return NextResponse.json({
            stats: {
                totalUsers,
                activeUsers,
                trialUsers,
                activeSubscriptions,
                expiredSubscriptions,
                totalRevenue,
                recentUsers,
            }
        });
    } catch (error) {
        console.error('Admin stats error:', error);
        return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
    }
}
