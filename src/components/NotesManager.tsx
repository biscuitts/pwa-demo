import localforage from 'localforage';
import { FormEvent, useEffect, useState } from 'react';

type Note = {
  id: string;
  text: string;
  createdAt: string;
};

const notesStore = localforage.createInstance({
  name: 'pwa-demo',
  storeName: 'notes'
});

export default function NotesManager() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteText, setNoteText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    notesStore.getItem<Note[]>('entries').then((stored) => {
      if (isMounted) {
        setNotes(stored ?? []);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;

    const note: Note = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Date.now().toString(),
      text: trimmed,
      createdAt: new Date().toISOString()
    };

    const updated = [note, ...notes];
    setIsSaving(true);
    setNotes(updated);
    setNoteText('');
    await notesStore.setItem('entries', updated);
    setIsSaving(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <textarea
          rows={4}
          placeholder="Capture a quick note. Works fully offline via IndexedDB/localforage."
          value={noteText}
          onChange={(event) => setNoteText(event.target.value)}
        />
        <button type="submit" disabled={isSaving}>
          Save Note
        </button>
      </form>
      <small>Notes persist across refreshes because they are stored in IndexedDB.</small>
      <ul className="notes-list">
        {notes.map((note) => (
          <li key={note.id}>
            <p>{note.text}</p>
            <small>{new Date(note.createdAt).toLocaleString()}</small>
          </li>
        ))}
        {!notes.length && (
          <li>No notes yet - try adding one and toggle DevTools -&gt; Application -&gt; IndexedDB to watch it sync.</li>
        )}
      </ul>
    </div>
  );
}
