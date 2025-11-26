import { useState } from 'react';

type FilePickerAcceptType = {
  description?: string;
  accept?: Record<string, string[]>;
};

interface FilePickerOptions {
  types?: FilePickerAcceptType[];
  suggestedName?: string;
  multiple?: boolean;
}

interface FileSystemAccessWindow extends Window {
  showSaveFilePicker?: (options?: FilePickerOptions) => Promise<FileSystemFileHandle>;
  showOpenFilePicker?: (options?: FilePickerOptions) => Promise<FileSystemFileHandle[]>;
}

export default function FileSystemDemo() {
  const [note, setNote] = useState('My offline note. Feel free to edit.');
  const [openedFile, setOpenedFile] = useState('');
  const [status, setStatus] = useState('');

  const fsWindow = typeof window !== 'undefined' ? (window as FileSystemAccessWindow) : undefined;
  const supported = Boolean(fsWindow?.showSaveFilePicker && fsWindow?.showOpenFilePicker);

  const handleSave = async () => {
    if (!supported || !fsWindow?.showSaveFilePicker) {
      setStatus('File System Access API not supported.');
      return;
    }
    try {
      const handle = await fsWindow.showSaveFilePicker({
        suggestedName: 'demo-note.txt',
        types: [{ description: 'Text Files', accept: { 'text/plain': ['.txt'] } }]
      });
      const writable = await handle.createWritable();
      await writable.write(note);
      await writable.close();
      setStatus('Saved using the File System Access API.');
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setStatus('Save canceled.');
      } else {
        setStatus((error as Error).message);
      }
    }
  };

  const handleOpen = async () => {
    if (!supported || !fsWindow?.showOpenFilePicker) {
      setStatus('File System Access API not supported.');
      return;
    }
    try {
      const [handle] = await fsWindow.showOpenFilePicker({
        multiple: false,
        types: [{ description: 'Text Files', accept: { 'text/plain': ['.txt'] } }]
      });
      const file = await handle.getFile();
      const text = await file.text();
      setOpenedFile(text);
      setStatus(`Loaded ${file.name}`);
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setStatus('Open canceled.');
      } else {
        setStatus((error as Error).message);
      }
    }
  };

  return (
    <div>
      <p>Modern Chromium exposes the File System Access API for simple read/write demos.</p>
      <textarea rows={4} value={note} onChange={(event) => setNote(event.target.value)} />
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button onClick={handleSave} disabled={!supported}>
          Save Text File
        </button>
        <button onClick={handleOpen} disabled={!supported}>
          Open Text File
        </button>
      </div>
      {!supported && <small>This browser does not allow File System Access API calls.</small>}
      {status && <small>{status}</small>}
      {openedFile && (
        <div className="fetch-result" style={{ marginTop: '0.5rem' }}>
          <strong>Opened file contents:</strong>
          <pre>{openedFile}</pre>
        </div>
      )}
    </div>
  );
}
