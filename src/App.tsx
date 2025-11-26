import DataFetcher from './components/DataFetcher';
import FileSystemDemo from './components/FileSystemDemo';
import InstallButton from './components/InstallButton';
import NotesManager from './components/NotesManager';
import StatusBanner from './components/StatusBanner';
import SyncDemo from './components/SyncDemo';
import WebShareDemo from './components/WebShareDemo';

function App() {
  return (
    <main>
      <header>
        <h1>Basic PWA Demo</h1>
        <p>Install, go offline, and inspect caching/storage/service worker events directly in DevTools -&gt; Application.</p>
      </header>

      <StatusBanner />

      <section>
        <h2>A. Install Prompt</h2>
        <InstallButton />
      </section>

      <section>
        <h2>B. Offline Notes</h2>
        <NotesManager />
      </section>

      <section>
        <h2>C. Cache API Demo</h2>
        <DataFetcher />
      </section>

      <section>
        <h2>D. Background Sync Stub</h2>
        <SyncDemo />
      </section>

      <section>
        <h2>E. Web Share API</h2>
        <WebShareDemo />
      </section>

      <section>
        <h2>F. File System Access</h2>
        <FileSystemDemo />
      </section>

      <section>
        <h2>G. Developer Tips</h2>
        <ul>
          <li>Open Chrome DevTools -&gt; Application -&gt; Service Workers to check install/activate/fetch logs.</li>
          <li>Use the "Offline" checkbox under Application -&gt; Service Workers to force offline scenarios.</li>
          <li>Application -&gt; Storage -&gt; IndexedDB shows the notes store managed via localforage.</li>
          <li>Application -&gt; Manifest exposes the "Install as App" controls on desktop Chrome.</li>
        </ul>
      </section>
    </main>
  );
}

export default App;
