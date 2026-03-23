import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Book {
    id: string;
    title: string;
    author: string;
    format: 'physical' | 'digital' | 'audio';
    coverUrl?: string;
    link?: string;
    status: 'reading' | 'completed' | 'to_read';
    currentProgress: number;
    totalProgress: number;
    createdAt: string;
    updatedAt: string;
}

export interface Podcast {
    id: string;
    title: string;
    episode: string;
    creator?: string;
    url?: string;
    status: 'listening' | 'completed';
    currentProgress: number;
    totalDuration: number;
    createdAt: string;
}

export interface YouTubeVideo {
    id: string;
    title: string;
    channel?: string;
    url?: string;
    status: 'to_watch' | 'watched';
    addedAt: string;
}

export interface LanguageLog {
    id: string;
    date: string;
    language: string;
    activity: string;
    duration: number;
}

export function useCultural() {
    const { data: session } = useSession();
    const [books, setBooks] = useState<Book[]>([]);
    const [podcasts, setPodcasts] = useState<Podcast[]>([]);
    const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
    const [languageLogs, setLanguageLogs] = useState<LanguageLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(async () => {
        if (!session) return;
        setLoading(true);
        try {
            const [booksRes, podcastsRes, youtubeRes, languagesRes] = await Promise.all([
                fetch('/api/cultural/books'),
                fetch('/api/cultural/podcasts'),
                fetch('/api/cultural/youtube'),
                fetch('/api/cultural/languages')
            ]);

            const [booksData, podcastsData, youtubeData, languagesData] = await Promise.all([
                booksRes.json(),
                podcastsRes.json(),
                youtubeRes.json(),
                languagesRes.json()
            ]);

            if (booksData.books) setBooks(booksData.books);
            if (podcastsData.podcasts) setPodcasts(podcastsData.podcasts);
            if (youtubeData.videos) setYoutubeVideos(youtubeData.videos);
            if (languagesData.logs) setLanguageLogs(languagesData.logs);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    // Book Operations
    const addBook = async (data: Partial<Book>) => {
        const res = await fetch('/api/cultural/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setBooks(prev => [result.book, ...prev]);
        return result.book;
    };

    const updateBook = async (id: string, data: Partial<Book>) => {
        const res = await fetch(`/api/cultural/books/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setBooks(prev => prev.map(b => b.id === id ? result.book : b));
        return result.book;
    };

    const deleteBook = async (id: string) => {
        const res = await fetch(`/api/cultural/books/${id}`, { method: 'DELETE' });
        if (res.ok) setBooks(prev => prev.filter(b => b.id !== id));
        return res.ok;
    };

    // Podcast Operations
    const addPodcast = async (data: Partial<Podcast>) => {
        const res = await fetch('/api/cultural/podcasts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setPodcasts(prev => [result.podcast, ...prev]);
        return result.podcast;
    };

    const updatePodcast = async (id: string, data: Partial<Podcast>) => {
        const res = await fetch(`/api/cultural/podcasts/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setPodcasts(prev => prev.map(p => p.id === id ? result.podcast : p));
        return result.podcast;
    };

    const deletePodcast = async (id: string) => {
        const res = await fetch(`/api/cultural/podcasts/${id}`, { method: 'DELETE' });
        if (res.ok) setPodcasts(prev => prev.filter(p => p.id !== id));
        return res.ok;
    };

    // YouTube Operations
    const addYouTubeVideo = async (data: Partial<YouTubeVideo>) => {
        const res = await fetch('/api/cultural/youtube', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setYoutubeVideos(prev => [result.video, ...prev]);
        return result.video;
    };

    const updateYouTubeVideo = async (id: string, data: Partial<YouTubeVideo>) => {
        const res = await fetch(`/api/cultural/youtube/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setYoutubeVideos(prev => prev.map(v => v.id === id ? result.youtube : v));
        return result.youtube;
    };

    const deleteYouTubeVideo = async (id: string) => {
        const res = await fetch(`/api/cultural/youtube/${id}`, { method: 'DELETE' });
        if (res.ok) setYoutubeVideos(prev => prev.filter(v => v.id !== id));
        return res.ok;
    };

    // Language Operations
    const addLanguageLog = async (data: Partial<LanguageLog>) => {
        const res = await fetch('/api/cultural/languages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setLanguageLogs(prev => [result.log, ...prev]);
        return result.log;
    };

    const updateLanguageLog = async (id: string, data: Partial<LanguageLog>) => {
        const res = await fetch(`/api/cultural/languages/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await res.json();
        if (res.ok) setLanguageLogs(prev => prev.map(l => l.id === id ? result.log : l));
        return result.log;
    };

    const deleteLanguageLog = async (id: string) => {
        const res = await fetch(`/api/cultural/languages/${id}`, { method: 'DELETE' });
        if (res.ok) setLanguageLogs(prev => prev.filter(l => l.id !== id));
        return res.ok;
    };

    return {
        books,
        podcasts,
        youtubeVideos,
        languageLogs,
        loading,
        error,
        refresh: fetchAll,
        addBook,
        updateBook,
        deleteBook,
        addPodcast,
        updatePodcast,
        deletePodcast,
        addYouTubeVideo,
        updateYouTubeVideo,
        deleteYouTubeVideo,
        addLanguageLog,
        updateLanguageLog,
        deleteLanguageLog
    };
}
