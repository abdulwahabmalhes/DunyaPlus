import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Client {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    companyName?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Project {
    id: string;
    title: string;
    clientId?: string;
    clientName?: string;
    value: number;
    paidAmount: number;
    currency: string;
    status: 'lead' | 'negotiation' | 'active' | 'completed';
    serviceDetails?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface WorkSession {
    id: string;
    description: string;
    date: string;
    startTime?: string;
    durationMinutes: number;
    createdAt: string;
}

export interface WorkTask {
    id: string;
    title: string;
    companyName: string;
    date: string;
    isCompleted: boolean;
    durationMinutes?: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export function useCareer() {
    const { data: session } = useSession();
    const [clients, setClients] = useState<Client[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [workSessions, setWorkSessions] = useState<WorkSession[]>([]);
    const [workTasks, setWorkTasks] = useState<WorkTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(async () => {
        if (!session) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const [clientsRes, projectsRes, sessionsRes, tasksRes] = await Promise.all([
                fetch('/api/career/clients'),
                fetch('/api/career/projects'),
                fetch('/api/career/work-sessions?limit=50'),
                fetch('/api/career/work-tasks?limit=50')
            ]);

            const [clientsData, projectsData, sessionsData, tasksData] = await Promise.all([
                clientsRes.json(),
                projectsRes.json(),
                sessionsRes.json(),
                tasksRes.json()
            ]);

            if (clientsData.clients) setClients(clientsData.clients);
            if (projectsData.projects) setProjects(projectsData.projects);
            if (sessionsData.sessions) setWorkSessions(sessionsData.sessions);
            if (tasksData.workTasks) setWorkTasks(tasksData.workTasks);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [session]);

    useEffect(() => {
        fetchAll();
    }, [fetchAll]);

    // Client Operations
    const addClient = async (clientData: Partial<Client>) => {
        const res = await fetch('/api/career/clients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(clientData),
        });
        const data = await res.json();
        if (res.ok) setClients(prev => [...prev, data.client]);
        return data.client;
    };

    const updateClient = async (id: string, clientData: Partial<Client>) => {
        const res = await fetch(`/api/career/clients/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(clientData),
        });
        const data = await res.json();
        if (res.ok) setClients(prev => prev.map(c => c.id === id ? data.client : c));
        return data.client;
    };

    const deleteClient = async (id: string) => {
        const res = await fetch(`/api/career/clients/${id}`, { method: 'DELETE' });
        if (res.ok) setClients(prev => prev.filter(c => c.id !== id));
        return res.ok;
    };

    // Project Operations
    const addProject = async (projectData: Partial<Project>) => {
        const res = await fetch('/api/career/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData),
        });
        const data = await res.json();
        if (res.ok) setProjects(prev => [data.project, ...prev]);
        return data.project;
    };

    const updateProject = async (id: string, projectData: Partial<Project>) => {
        const res = await fetch(`/api/career/projects/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData),
        });
        const data = await res.json();
        if (res.ok) setProjects(prev => prev.map(p => p.id === id ? data.project : p));
        return data.project;
    };

    const deleteProject = async (id: string) => {
        const res = await fetch(`/api/career/projects/${id}`, { method: 'DELETE' });
        if (res.ok) setProjects(prev => prev.filter(p => p.id !== id));
        return res.ok;
    };

    // Work Session Operations
    const addWorkSession = async (sessionData: Partial<WorkSession>) => {
        const res = await fetch('/api/career/work-sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sessionData),
        });
        const data = await res.json();
        if (res.ok) setWorkSessions(prev => [data.session, ...prev]);
        return data.session;
    };

    const updateWorkSession = async (id: string, sessionData: Partial<WorkSession>) => {
        const res = await fetch(`/api/career/work-sessions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sessionData),
        });
        const data = await res.json();
        if (res.ok) setWorkSessions(prev => prev.map(s => s.id === id ? data.session : s));
        return data.session;
    };

    const deleteWorkSession = async (id: string) => {
        const res = await fetch(`/api/career/work-sessions/${id}`, { method: 'DELETE' });
        if (res.ok) setWorkSessions(prev => prev.filter(s => s.id !== id));
        return res.ok;
    };

    // Work Task Operations (Employment)
    const addWorkTask = async (taskData: Partial<WorkTask>) => {
        const res = await fetch('/api/career/work-tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData),
        });
        const data = await res.json();
        if (res.ok) setWorkTasks(prev => [data.workTask, ...prev]);
        return data.workTask;
    };

    const updateWorkTask = async (id: string, taskData: Partial<WorkTask>) => {
        const res = await fetch(`/api/career/work-tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData),
        });
        const data = await res.json();
        if (res.ok) setWorkTasks(prev => prev.map(t => t.id === id ? data.workTask : t));
        return data.workTask;
    };

    const deleteWorkTask = async (id: string) => {
        const res = await fetch(`/api/career/work-tasks/${id}`, { method: 'DELETE' });
        if (res.ok) setWorkTasks(prev => prev.filter(t => t.id !== id));
        return res.ok;
    };

    const toggleWorkTaskComplete = async (id: string) => {
        const task = workTasks.find(t => t.id === id);
        if (!task) return;
        return updateWorkTask(id, { isCompleted: !task.isCompleted });
    };

    return {
        clients,
        projects,
        workSessions,
        workTasks,
        loading,
        error,
        refresh: fetchAll,
        addClient,
        updateClient,
        deleteClient,
        addProject,
        updateProject,
        deleteProject,
        addWorkSession,
        updateWorkSession,
        deleteWorkSession,
        addWorkTask,
        updateWorkTask,
        deleteWorkTask,
        toggleWorkTaskComplete
    };
}
