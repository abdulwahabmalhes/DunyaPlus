"use client";

import { useState, useEffect } from "react";
import { useNotes, type Note } from "@/hooks/useNotes";
import { Brain, Plus, Tag, Search, Pin, Trash2, Calendar, Pencil, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useDialog } from "@/components/ui/GlobalDialog";

export default function SecondBrainModule() {
    const { showConfirm } = useDialog();
    const {
        notes, loading, addNote, updateNote, deleteNote, togglePin
    } = useNotes();

    const [isAdding, setIsAdding] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);

    // Form State
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [tags, setTags] = useState("");

    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => setIsMounted(true), []);

    if (!isMounted) return null;

    const handleSaveNote = async () => {
        if (!title && !content) return;

        const noteData = {
            title: title || "ملاحظة بدون عنوان",
            content,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
            isPinned: false
        };

        if (editingId) {
            await updateNote(editingId, noteData);
        } else {
            await addNote(noteData);
        }

        setIsAdding(false);
        setEditingId(null);
        setTitle("");
        setContent("");
        setTags("");
    };

    const handleEdit = (note: Note) => {
        setEditingId(note.id);
        setTitle(note.title);
        setContent(note.content);
        setTags(note.tags.join(', '));
        setIsAdding(true);
    };

    const handleDeleteNote = async (id: string) => {
        if (await showConfirm('هل أنت متأكد من حذف هذه الملاحظة؟')) {
            await deleteNote(id);
        }
    };

    const filteredNotes = notes.filter(n =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const pinnedNotes = filteredNotes.filter(n => n.isPinned);
    const otherNotes = filteredNotes.filter(n => !n.isPinned);

    const NoteCard = ({ note }: { note: Note }) => (
        <div className={cn(
            "bg-card border rounded-xl p-5 flex flex-col justify-between group transition-all hover:shadow-md",
            note.isPinned ? "border-primary/50 bg-primary/5" : "border-border"
        )}>
            <div>
                <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-lg leading-tight">{note.title}</h3>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={() => togglePin(note.id, note.isPinned)}
                            className={cn("p-1.5 rounded-md hover:bg-secondary", note.isPinned ? "text-primary" : "text-muted-foreground")}
                        >
                            <Pin size={16} className={cn(note.isPinned && "fill-current")} />
                        </button>
                        <button
                            onClick={() => handleEdit(note)}
                            className="p-1.5 rounded-md hover:bg-blue-500/10 text-muted-foreground hover:text-blue-500"
                        >
                            <Pencil size={16} />
                        </button>
                        <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="p-1.5 rounded-md hover:bg-red-500/10 text-muted-foreground hover:text-red-500"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
                <p className="text-muted-foreground whitespace-pre-wrap text-sm line-clamp-4 mb-4">
                    {note.content}
                </p>
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
                <div className="flex flex-wrap gap-2">
                    {note.tags.map((tag: string) => (
                        <span key={tag} className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-secondary text-muted-foreground tracking-wider">
                            #{tag}
                        </span>
                    ))}
                </div>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar size={10} />
                    {format(new Date(note.createdAt), 'd MMM')}
                </span>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="animate-spin text-primary" size={40} />
                <p className="text-muted-foreground">جاري تحميل أفكارك...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                        <Brain className="text-primary" size={40} />
                        العقل الثاني
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        التقط كل شيء. لا تنس شيئاً.
                    </p>
                </div>

                <div className="flex w-full md:w-auto gap-3">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <input
                            className="w-full bg-secondary border-none rounded-lg pr-10 pl-4 py-2.5 focus:ring-1 focus:ring-primary focus:outline-none"
                            placeholder="بحث في الملاحظات..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => { setIsAdding(!isAdding); setEditingId(null); setTitle(""); setContent(""); setTags(""); }}
                        className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    >
                        <Plus size={24} />
                    </button>
                </div>
            </div>

            {/* Quick Capture Input */}
            {isAdding && (
                <div className="bg-card border border-primary/50 rounded-xl p-6 shadow-lg shadow-primary/5 animate-in slide-in-from-top-4">
                    <input
                        className="w-full bg-transparent text-xl font-bold placeholder:text-zinc-400 mb-4 border-none focus:outline-none text-white"
                        placeholder="عنوان الملاحظة..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        autoFocus
                    />
                    <textarea
                        className="w-full bg-zinc-800 rounded-lg p-4 min-h-[150px] resize-none focus:ring-1 focus:ring-primary mb-4 focus:outline-none text-white placeholder:text-zinc-400 border border-zinc-700"
                        placeholder="بماذا تفكر؟..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    />
                    <div className="flex items-center gap-4">
                        <div className="flex-1 relative">
                            <Tag className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                            <input
                                className="w-full bg-zinc-800 rounded-lg pr-9 pl-4 py-2 text-sm focus:outline-none text-white border border-zinc-700 placeholder:text-zinc-400"
                                placeholder="وسوم (مفصولة بفواصل)..."
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">إلغاء</button>
                            <button onClick={handleSaveNote} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold">حفظ الملاحظة</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Notes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Pinned Notes First */}
                {pinnedNotes.map(note => <NoteCard key={note.id} note={note} />)}

                {/* Other Notes */}
                {otherNotes.map(note => <NoteCard key={note.id} note={note} />)}

                {filteredNotes.length === 0 && (
                    <div className="col-span-full py-24 text-center border-2 border-dashed border-border rounded-xl">
                        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                            <Brain size={32} />
                        </div>
                        <h3 className="font-bold text-lg">لا توجد ملاحظات</h3>
                        <p className="text-muted-foreground">التقط فكرتك الأولى لتبدأ.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
