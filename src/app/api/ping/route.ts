import { NextResponse } from 'next/server';

// Very basic test - no imports
export async function GET() {
    return NextResponse.json({
        status: 'success',
        message: 'API route is working!',
        timestamp: new Date().toISOString(),
    });
}
