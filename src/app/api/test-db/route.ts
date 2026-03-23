import { NextResponse } from 'next/server';

// Simple test without Prisma
export async function GET() {
    try {
        // Test 1: Check if route works
        const test1 = { message: 'Route is working' };

        // Test 2: Check Prisma import
        let prismaStatus = 'not imported';
        try {
            const { prisma } = await import('@/lib/prisma');
            prismaStatus = 'imported successfully';

            // Test 3: Try to connect
            await prisma.$connect();
            prismaStatus = 'connected successfully';

            // Test 4: Try to query
            const count = await prisma.user.count();

            await prisma.$disconnect();

            return NextResponse.json({
                status: 'success',
                tests: {
                    route: 'working',
                    prismaImport: 'success',
                    connection: 'success',
                    query: 'success',
                    userCount: count,
                }
            });
        } catch (prismaError: any) {
            return NextResponse.json({
                status: 'prisma_error',
                prismaStatus,
                error: prismaError.message,
                stack: prismaError.stack,
            }, { status: 500 });
        }
    } catch (error: any) {
        return NextResponse.json({
            status: 'route_error',
            error: error.message,
            stack: error.stack,
        }, { status: 500 });
    }
}
