// Export all custom hooks from one place
export { useTasks } from './useTasks';
export { useHabits } from './useHabits';
export { useFinance } from './useFinance';
export { useEducation } from './useEducation';
export { useSocial } from './useSocial';
export { usePrayer } from './usePrayer';
export { useSettings } from './useSettings';
export { useCultural } from './useCultural';
export * from './useDailyLogs';
export * from './useAnnualGoals';
export * from './useEvents';
export * from './useReligiousTasks';
export * from './useQuran';
export * from './useTeaching';
export * from './useHealth';
export * from './useCareer';
export * from './useRamadan';

// Export types
export type { Task } from './useTasks';
export type { Habit, HabitLog } from './useHabits';
export type { FinanceTransaction, FinanceStats } from './useFinance';
export type { EducationRecord as Course } from './useEducation';
export type { SocialGoal, ContentPiece } from './useSocial';
export type { PrayerLog } from './usePrayer';
export type { UserSettings as Settings } from './useSettings';
export type { Book, Podcast, YouTubeVideo, LanguageLog } from './useCultural';
export type { DailyLog } from './useDailyLogs';
export type { AnnualGoal, GoalCategory } from './useAnnualGoals';
export type { CalendarEvent } from './useEvents';
export type { RamadanDailyLog, RamadanGoal, RamadanSadaqa, RamadanStats } from './useRamadan';
