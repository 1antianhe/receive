interface NoteForm {
    noteId: string;
    content: string;
    categoryId: string;
    title: string
}

interface Note {
    noteId: string;
    userId: string;
    content: string;
    categoryId: string;
    createdAt: string;
    updatedAt: string;
    title: string
}

interface Category {
    categoryId: string;
    name: string;
    userId: string;
}

export type { Note, NoteForm, Category }