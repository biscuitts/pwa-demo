# Basic PWA Demo

A minimal but polished Vite + React + TypeScript Progressive Web App for demonstrating installability, offline caching, local storage, Cache API usage, and a background-sync style workflow. Everything ships with clear console logs and DevTools guidance so engineers can explore PWAs quickly.

## Quick start

```bash
npm install
npm run dev
```

The dev server opens on http://localhost:5173 by default. Build with `npm run build` and preview the production bundle via `npm run preview`.

## Feature tour

1. **Install prompt** - `beforeinstallprompt` is captured inside `InstallButton`. Click **Install as App** after Chrome fires the event and watch the logs in DevTools -> Application -> Manifest.
2. **Offline notes (IndexedDB/localforage)** - `NotesManager` writes all notes to IndexedDB so they persist offline. Inspect the store via DevTools -> Application -> Storage -> IndexedDB.
3. **Web Share API** - `WebShareDemo` lets you open the native share sheet with a custom message + the current URL (Chrome + Edge on desktop/mobile).
4. **Cache API demo** - The **Fetch Data** button manually caches `/data/example.json`. Toggle offline and re-run it to see `Cache API` vs `network` in the UI and console.
5. **Online/offline indicator** - `StatusBanner` reacts in real-time so you know whether data is live or cached.
6. **Background sync stub** - `SyncDemo` queues tasks while offline and nudges the service worker to report "Background sync executed" when the network returns (or immediately if SyncManager is unavailable).
7. **File System Access** - `FileSystemDemo` uses the File System Access API to read/write `.txt` files without leaving the browser (Chromium only).
8. **Service worker** - `public/sw.js` precaches the shell, logs install/activate/fetch events, caches runtime assets, and echoes background sync lifecycle messages back to the page.

## Testing offline behavior

1. Run `npm run dev` and open the site in Chrome.
2. Open DevTools -> **Application** -> **Service Workers**.
3. Check **Update on reload** while developing, then tick **Offline** to simulate disconnects.
4. Watch the **Console** for `[SW]` logs (install, activate, fetch decisions, background sync messages).
5. Use **Application -> Storage -> IndexedDB** to verify notes persist, and **Cache Storage** to inspect both the precache and manual `manual-data-cache` entries.

## Forcing install prompts on desktop

1. Open DevTools -> Application -> Manifest.
2. Confirm there are no warnings for icons or manifest fields.
3. Use the context menu (Chrome menu -> `Install Basic PWA Demo`). Alternatively, trigger `beforeinstallprompt` by refreshing - once it fires, the **Install as App** button enables.

## Background sync walkthrough

1. Toggle **Offline** in DevTools.
2. Click **Queue Sync Task** a few times. The queued tasks persist in `localStorage`.
3. Go back online (uncheck **Offline**). The app sends the queue to the service worker, which logs `Background sync executed` and posts a `sync-complete` message back to the UI, clearing the list.
4. If SyncManager is supported, it uses `registration.sync.register('demo-background-sync')`; otherwise it simulates the event via `postMessage`.

## Web Share + File System Access

- Web Share needs a secure origin (https or localhost) and a browser that implements `navigator.share`. When available, the **Share Demo** button opens the native sheet with the editable text + current URL.
- File System Access currently works in Chromium browsers. Click **Save Text File** to export the text area to disk, or **Open Text File** to load a `.txt` file and display its contents below the buttons.

## Production build tips

- Run `npm run build` which executes `tsc` type-checking before bundling with Vite.
- Deploy the `dist` folder over HTTPS (required for service workers). A static host such as Vercel, Netlify, or GitHub Pages works well.
- After deploying, use **Application -> Service Workers** to inspect the live worker, verify the manifest, and add the site to the home screen on both desktop and mobile Chrome.

Enjoy exploring PWAs with this barebones demo. Each feature is intentionally simple so you can step through it live while narrating what DevTools shows.
