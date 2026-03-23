import { prisma } from './src/lib/prisma';

async function resetDatabase() {
    try {
        console.log('🗑️  Deleting all data...');

        // Delete all users (this will cascade delete all related data)
        await prisma.user.deleteMany({});

        console.log('✅ Database reset successfully!');
        console.log('You can now create new users.');

    } catch (error) {
        console.error('❌ Error resetting database:', error);
    } finally {
        await prisma.$disconnect();
    }
}

resetDatabase();
