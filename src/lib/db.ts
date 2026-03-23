
import Dexie, { type EntityTable } from 'dexie';

export interface Goal {
    id: string;
    title: string;
    description: string;
    category: 'education' | 'social_media' | 'career_business' | 'finance' | 'religious' | 'health_fitness' | 'cultural' | 'other';
    completed: boolean;
    deadline?: string;
    targetAmount?: number; // For financial goals
    savedAmount?: number; // Pre-calculated or just purely display
    createdAt: string;
}

export interface Metric {
    id: string;
    date: string;
    type: 'weight' | 'steps' | 'calories' | 'sleep' | 'water' | 'mood' | 'other';
    value: number;
    unit: string;
}

export interface ContentItem {
    id: string;
    title: string;
    platform: 'youtube' | 'instagram' | 'tiktok' | 'linkedin' | 'website' | 'facebook' | 'behance' | 'telegram';
    contentType: 'video' | 'reel' | 'post' | 'carousel';
    status: 'idea' | 'scripting' | 'filming' | 'editing' | 'published';
    publishDate?: string;
    notes: string;
    url?: string;
}

export interface Transaction {
    id: string;
    date: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    description: string;
    currency: string;
    weddingContribution?: number; // Deprecated, migrating to goalContribution
    goalContribution?: number;
    goalId?: string;
}

export interface Note {
    id: string;
    title: string;
    content: string;
    tags: string[];
    isPinned?: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    type: 'meeting' | 'work' | 'personal' | 'deadline' | 'other' | 'task' | 'event' | 'reminder';
    description?: string;
    status: 'scheduled' | 'completed' | 'cancelled' | 'pending';
}

export interface DailyLog {
    id: string;
    date: string; // YYYY-MM-DD
    achievements: string;
    notes: string;
    moodRating?: number; // 1-5
}

export interface Course {
    id: string;
    title: string;
    platform?: string;
    provider?: string;
    status: 'not_started' | 'in_progress' | 'completed';
    totalLessons: number;
    completedLessons: number;
    totalModules?: number;
    completedModules?: number;
    category: string;
    notes?: string;
    lastStudied?: string;
}


export interface CRMClient {
    id: string;
    name: string;
    phone: string;
    companyName?: string;
    email?: string;
    notes?: string;
    createdAt: string;
}

export interface Project {
    id: string;
    title: string;
    clientId: string; // Link to CRMClient
    clientName: string; // Denormalized for display if needed, or fetched
    value: number; // Total agreed cost
    paidAmount: number; // How much they paid so far
    currency: string;
    status: 'lead' | 'negotiation' | 'active' | 'completed';
    deadline?: string;
    notes: string;
    serviceDetails?: string; // What they took
    createdAt: string;
}

export interface WorkSession {
    id: string;
    projectId?: string; // Optional linkage to a project
    description: string;
    startTime: string; // ISO date string
    durationMinutes: number;
    date: string; // YYYY-MM-DD for easier querying
}

export interface WorshipLog {
    id: string;
    date: string; // YYYY-MM-DD
    completedPrayers: string[]; // ["fajr", "dhuhr", "asr", "maghrib", "isha", "witr"]
    quranPagesRead: number;
    fasting: boolean;
    dhikrCompleted: boolean;
    completedCustomTasks?: string[]; // IDs of ReligiousTasks
}

export interface ReligiousTask {
    id: string;
    title: string;
    type: 'quran' | 'adhkar' | 'other';
    isDaily: boolean; // if true, resets every day
    createdAt: string;
}

export interface QuranProgress {
    id: string; // Using surah number as string "1", "2"... or uuid? Le't use uuid for flexibility or surah number. Actually keeping simple.
    surahNumber: number;
    surahNameAr: string;
    surahNameEn: string;
    totalVerses: number;
    memorizedVerses: number;
    status: 'not_started' | 'memorizing' | 'completed';
    lastRevisionDate?: string;
}

export interface WeightRecord {
    id: string;
    date: string;
    weight: number;
    unit: 'kg' | 'lbs';
}

export interface WorkoutLog {
    id: string;
    date: string;
    type: 'cardio' | 'strength' | 'flexibility' | 'sport';
    durationMinutes: number;
    caloriesBurned?: number;
    notes?: string;
}

export interface Podcast {
    id: string;
    title: string;
    episode: string;
    creator: string;
    link?: string;
    description?: string;
    status: 'listening' | 'completed';
    currentProgress: number; // minutes
    totalDuration: number; // minutes
}

export interface YoutubeResource {
    id: string;
    title: string;
    channel: string;
    link: string;
    status: 'to_watch' | 'watched';
    addedAt: string;
}

export interface Book {
    id: string;
    title: string;
    author: string;
    format: 'audio' | 'physical' | 'digital';
    coverUrl?: string; // New: Image URL
    link?: string;     // New: PDF/Audio Link
    status: 'reading' | 'completed' | 'wishlist';
    currentProgress: number; // page or chapter
    totalProgress: number;   // total pages or chapters
}



export interface LanguageLog {
    id: string;
    date: string;
    language: string; // e.g., "Arabic", "Spanish"
    activity: string; // e.g., "Duolingo", "Reading", "Listening"
    duration: number; // minutes
}

export interface TeachingCourse {
    id: string;
    title: string;
    description: string;
    currentPrice: number;
    currency: string;
    status: 'active' | 'archived';
    createdAt: string;
}

export interface StudentEnrollment {
    id: string;
    courseId: string;
    studentName?: string;
    amountPaid: number;
    currency: string;
    enrollmentDate: string;
    notes?: string;
}

export interface Habit {
    id: string;
    title: string;
    description?: string;
    createdAt: string;
    isArchived?: boolean;
    type?: 'good' | 'bad'; // Default 'good'
    quitDate?: string; // For bad habits
    relapseHistory?: string[]; // Dates of relapses
}

export interface HabitLog {
    id: string;
    habitId: string;
    date: string; // YYYY-MM-DD
    completed: boolean;
}


export interface MealLog {
    id: string;
    date: string; // YYYY-MM-DD
    type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    description: string;
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
}

export interface WaterLog {
    id: string;
    date: string; // YYYY-MM-DD
    amount: number; // in cups
}

export interface GoalCategory {
    id: string;
    name: string;
    color: string;
    isDefault?: boolean;
}

export interface AnnualGoal {
    id: string;
    text: string;
    categoryId: string;
    isCompleted: boolean;
    position: number;
    createdAt: string;
    year: number;
}

export interface UserSettings {
    id: string; // Always 'user_settings' for single user
    userName: string;
    primaryColor: string; // Hex color
    accentColor: string;
    sidebarLabels: Record<string, string>; // {"education": "التعليم", ...}
    hiddenSections: string[]; // ["teaching", "cultural"] - sections to hide
    email?: string;
    emailNotifications?: {
        weeklyReport: boolean;
        dailyReminders: boolean;
        budgetAlerts: boolean;
    };
    healthGoals?: {
        startWeight: number;
        targetWeight: number;
    };
    culturalGoals?: {
        booksTarget: number;
        podcastsTarget: number;
        youtubeTarget: number;
        languageGoal: string; // Description or target
    };
    hasCompletedOnboarding?: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Task {
    id: string;
    title: string;
    description?: string;
    date: string; // YYYY-MM-DD
    completed: boolean;
    priority: 'low' | 'medium' | 'high';
    category?: string;
    createdAt: string;
}

export interface WeeklyPlanItem {
    id: string;
    days: string; // e.g. "الاثنين/الأربعاء"
    activity: string;
    order: number;
}

export interface CourseNote {
    id: string;
    content: string;
    courseId: string | null; // null means "all courses"
    createdAt: string;
}

export interface SocialGoal {
    platform: string; // 'youtube', 'instagram', etc.
    target: number;
}

type LOSDatabase = Dexie & {
    goals: EntityTable<Goal, 'id'>;
    metrics: EntityTable<Metric, 'id'>;
    content: EntityTable<ContentItem, 'id'>;
    finance: EntityTable<Transaction, 'id'>;
    notes: EntityTable<Note, 'id'>;
    events: EntityTable<CalendarEvent, 'id'>;
    logs: EntityTable<DailyLog, 'id'>;
    courses: EntityTable<Course, 'id'>;
    projects: EntityTable<Project, 'id'>;
    workSessions: EntityTable<WorkSession, 'id'>;
    worship: EntityTable<WorshipLog, 'id'>;
    quran: EntityTable<QuranProgress, 'id'>;
    weight: EntityTable<WeightRecord, 'id'>;
    workouts: EntityTable<WorkoutLog, 'id'>;
    books: EntityTable<Book, 'id'>;
    languageLogs: EntityTable<LanguageLog, 'id'>;
    teachingCourses: EntityTable<TeachingCourse, 'id'>;
    studentEnrollments: EntityTable<StudentEnrollment, 'id'>;
    habits: EntityTable<Habit, 'id'>;
    habitLogs: EntityTable<HabitLog, 'id'>;
    meals: EntityTable<MealLog, 'id'>;
    water: EntityTable<WaterLog, 'id'>;
    settings: EntityTable<UserSettings, 'id'>;
    tasks: EntityTable<Task, 'id'>;
    weeklyPlan: EntityTable<WeeklyPlanItem, 'id'>;
    courseNotes: EntityTable<CourseNote, 'id'>;
    socialGoals: EntityTable<SocialGoal, 'platform'>;
    clients: EntityTable<CRMClient, 'id'>;
    religiousTasks: EntityTable<ReligiousTask, 'id'>;
    podcasts: EntityTable<Podcast, 'id'>;
    youtubeResources: EntityTable<YoutubeResource, 'id'>;
    yearlyGoals: EntityTable<AnnualGoal, 'id'>;
    goalCategories: EntityTable<GoalCategory, 'id'>;
};

const db = new Dexie('LOS2026') as LOSDatabase;

db.version(1).stores({
    goals: 'id, type, status, deadline',
    metrics: 'id, date, type',
    content: 'id, status, type',
    finance: 'id, date, type, category',
    notes: 'id, tags',
    events: 'id, date, type'
});

db.version(2).stores({
    logs: 'id, date',
    workSessions: 'id, date',
    courses: 'id, status',
    projects: 'id, status',
    worship: 'id, date',
    quran: 'id',
    weight: 'id, date',
    workouts: 'id, date',
    books: 'id, status',
    languageLogs: 'id, date'
});

db.version(3).stores({
    teachingCourses: 'id, status',
    studentEnrollments: 'id, courseId, enrollmentDate'
});

db.version(4).stores({
    habits: 'id, isArchived',
    habitLogs: 'id, habitId, date'
});

db.version(5).stores({
    quran: 'id, surahNumber'
});


db.version(6).stores({
    notes: 'id, tags, createdAt'
});

db.version(7).stores({
    goals: 'id, category, completed'
});

db.version(8).stores({
    meals: 'id, date, type',
    water: 'id, date'
});

db.version(9).stores({
    settings: 'id'
});

db.version(10).stores({
    tasks: 'id, date, completed, priority'
});

db.version(11).stores({
    weeklyPlan: 'id, order',
    courseNotes: 'id, courseId, createdAt'
});

db.version(12).stores({
    socialGoals: 'platform'
});

db.version(13).stores({
    clients: 'id, name, companyName',
    projects: 'id, clientId, status' // Update indexes for projects
});

db.version(14).stores({
    religiousTasks: 'id, type'
});

db.version(15).stores({
    podcasts: 'id, status',
    youtubeResources: 'id, status'
});

db.version(16).stores({
    youtubeResources: 'id, status, addedAt'
});

db.version(17).stores({}); // Empty previous attempt if it helps, or just leave it. better to override.

db.version(19).stores({
    yearlyGoals: 'id, categoryId, year, createdAt',
    goalCategories: 'id',
    events: 'id, start, end' // Adding start index
});

db.version(20).stores({
    content: 'id, status, type, publishDate'
});

db.version(21).stores({
    events: 'id, start, end' // Re-applying to ensure index is created
});

db.version(22).stores({
    habits: 'id, isArchived, type'
});

export { db };
