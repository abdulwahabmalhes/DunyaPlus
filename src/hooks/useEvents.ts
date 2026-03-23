import { useState, useEffect, useCallback } from 'react';

export interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    start: string;
    end: string;
    type: 'meeting' | 'work' | 'personal' | 'deadline' | 'task' | 'event' | 'reminder';
    status: 'scheduled' | 'completed' | 'cancelled' | 'pending';
}

export function useEvents() {
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchEvents = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/events');
            if (response.ok) {
                const data = await response.json();
                setEvents(data.events);
            } else {
                setError('Failed to fetch events');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const addEvent = async (eventData: Omit<CalendarEvent, 'id'>) => {
        try {
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData),
            });
            if (response.ok) {
                const data = await response.json();
                setEvents(prev => [...prev, data.event]);
                return data.event;
            }
        } catch (err) {
            console.error('Add event error:', err);
        }
        return null;
    };

    const updateEvent = async (id: string, updates: Partial<CalendarEvent>) => {
        try {
            const response = await fetch(`/api/events/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            });
            if (response.ok) {
                const data = await response.json();
                setEvents(prev => prev.map(e => e.id === id ? data.event : e));
                return data.event;
            }
        } catch (err) {
            console.error('Update event error:', err);
        }
        return null;
    };

    const deleteEvent = async (id: string) => {
        try {
            const response = await fetch(`/api/events/${id}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                setEvents(prev => prev.filter(e => e.id !== id));
                return true;
            }
        } catch (err) {
            console.error('Delete event error:', err);
        }
        return false;
    };

    return { events, loading, error, refresh: fetchEvents, addEvent, updateEvent, deleteEvent };
}
