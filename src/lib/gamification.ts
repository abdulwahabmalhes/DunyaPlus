/**
 * Life OS Gamification Logic
 * Calculates levels, progress, and awards XP for activities.
 */

export const XP_CONFIG = {
    PRAYER_COMPLETED: 20,
    HABIT_COMPLETED: 15,
    TASK_COMPLETED: 10,
    FINANCE_LOGGED: 10,
    HEALTH_LOGGED: 15,
    ONBOARDING_COMPLETED: 50,
    DAILY_LOG_COMPLETED: 25,
};

/**
 * Calculates the level based on total XP.
 * Formula: Level = floor(sqrt(XP / 100)) + 1
 * This creates a curve where each level requires more XP.
 */
export function calculateLevel(xp: number): number {
    if (xp <= 0) return 1;
    return Math.floor(Math.sqrt(xp / 100)) + 1;
}

/**
 * Calculates XP required for the next level.
 */
export function getXPForLevel(level: number): number {
    return Math.pow(level - 1, 2) * 100;
}

/**
 * Returns progress percentage towards the next level.
 */
export function getLevelProgress(xp: number): number {
    const currentLevel = calculateLevel(xp);
    const currentLevelXP = getXPForLevel(currentLevel);
    const nextLevelXP = getXPForLevel(currentLevel + 1);

    const progressXP = xp - currentLevelXP;
    const levelBracketXP = nextLevelXP - currentLevelXP;

    return Math.min(Math.round((progressXP / levelBracketXP) * 100), 100);
}

/**
 * Level Titles (Storytelling component)
 */
export function getLevelTitle(level: number): string {
    if (level < 5) return "مبتدئ طموح";
    if (level < 10) return "صانع عادات";
    if (level < 20) return "مسيطر مرن";
    if (level < 40) return "خبير إنتاجية";
    if (level < 70) return "مايسترو حياة";
    return "أسطورة Dunya+";
}
