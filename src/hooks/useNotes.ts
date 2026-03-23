import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Note {
    id: string;
    title: string;
    content: string;
    tags: string[];
    isPinned: boolean;
    createdAt: string;
    updatedAt: string;
}

export function useNotes() {
    const { data: session } = useSession();
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNotes = useCallback(async () => {
        if (!session) {
            setNotes([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch('/api/notes');
            if (!res.ok) throw new Error('Failed to fetch notes');
            const data = await res.json();
            setNotes(data.notes || []);
            setError(null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchNotes();
    }, [fetchNotes]);

    const addNote = async (noteData: Partial<Note>) => {
        try {
            const res = await fetch('/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(noteData),
            });
            if (!res.ok) throw new Error('Failed to add note');
            const data = await res.json();
            setNotes(prev => [data.note, ...prev]);
            return data.note;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateNote = async (id: string, updates: Partial<Note>) => {
        try {
            const res = await fetch(`/api/notes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (!res.ok) throw new Error('Failed to update note');
            const data = await res.json();
            setNotes(prev => prev.map(n => n.id === id ? data.note : n));
            return data.note;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const deleteNote = async (id: string) => {
        try {
            const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete note');
            setNotes(prev => prev.filter(n => n.id !== id));
            return true;
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const togglePin = async (id: string, currentPin: boolean) => {
        return await updateNote(id, { isPinned: !currentPin });
    };

    return {
        notes,
        loading,
        error,
        refresh: fetchNotes,
        addNote,
        updateNote,
        deleteNote,
        togglePin
    };
}
