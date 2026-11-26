# Posts App: Installable PWA with Firebase Auth and API Caching

React + Vite + React Router + Redux Toolkit + Firebase Authentication, converted into an installable, offline-capable PWA.

## Features

- Posts list with search and pagination (state stored in the URL: `/posts?search=...&page=2`)
- Post details with edit and delete (logged-in users), create post form
- Firebase Authentication: Email/Password and Google, protected `/profile`, persistent sessions
- Installable PWA with a service worker, update prompt, runtime caching, and an offline page
- Online/offline indicator, offline banner, and a notice when saved data is shown
- Responsive UI from 320px width with a mobile menu

## Setup

1. Create a Firebase project, add a Web app, and enable Email/Password and Google sign-in.
2. Copy `.env.example` to `.env.local` and fill in the Firebase values.
3. Install and run:

```
npm install
npm run dev
```

4. Add the deployed domain to Firebase Authentication > Settings > Authorized domains and add the same `VITE_` variables in the hosting dashboard.

The service worker is generated only in the production build. To test the PWA locally:

```
npm run build
npm run preview
```

Then open the preview URL (for example `http://localhost:4173`).

## PWA

### Manifest and installation

- `public/manifest.json` contains `name`, `short_name`, `start_url`, `scope`, `display: "standalone"`, `theme_color`, `background_color`, and icons
- Icons: `public/icons/icon-192.png`, `icon-512.png`, and a maskable 512x512 icon
- The manifest is linked in `index.html`
- The navigation bar shows an "Install app" button when the browser allows installation

### Service worker lifecycle (`src/sw.js`, built with Workbox via vite-plugin-pwa)

- `install`: pre-caches the application shell (built JS/CSS with content hashes, `index.html`, `offline.html`, manifest, icons) and warms the static cache
- `activate`: removes outdated precaches and old runtime caches whose names do not match the current version, then takes control of open pages
- `fetch`: handled by Workbox routes (precache, runtime caching, navigation fallback)
- Update flow: when a new version is deployed the browser installs it in the background and the app shows an "A new version is available" toast. The "Update now" button sends `SKIP_WAITING` to the waiting worker and reloads the page. Users never need to clear browser storage. The app also checks for updates every hour.
- Cache names are versioned (`posts-api-v1`, `static-assets-v1`). Change `CACHE_VERSION` in `src/sw.js` to drop old runtime caches on the next activation.

### Runtime caching

| Resource | Strategy | Cache | Limits |
| --- | --- | --- | --- |
| Public API (`/posts` list and details) | Network-first (5 s timeout, falls back to cache) | `posts-api-v1` | 50 entries, 7 days |
| Images, icons, fonts, logo | Cache-first | `static-assets-v1` | 60 entries, 30 days |
| App shell, JS, CSS, offline page | Precache | Workbox precache | Versioned by content hash |

- Previously loaded posts and post details remain available offline.
- Responses served from the cache are marked by the service worker with an `x-sw-cache` header. The app reads it and shows "Showing saved data" notices.
- Authentication traffic (Firebase and Google domains) uses network-only and is never cached. Only public GET requests to the posts API are stored. Tokens and private user data are not stored in runtime caches.
- Failed requests are handled by the error states in the UI and by a catch handler in the service worker, so the app does not crash.

### Offline behavior

- Dedicated `/offline` route (React page) and a standalone `public/offline.html`, both available without internet because they are pre-cached
- If a page needs data that was never cached and there is no connection, the app redirects to `/offline`. If the browser cannot load a document at all, the service worker serves `offline.html`
- "Retry connection" sends a real network request (`/ping.txt`, network-only) instead of relying on `navigator.onLine`. On success it returns to the page the user wanted
- The navigation bar shows an Online/Offline indicator and a banner appears while offline
- When the connection returns, post queries are refreshed automatically
- Create, edit, and delete are disabled while offline

### Mobile

- Responsive layout from 320px, hamburger menu on narrow screens, touch-friendly controls (44px minimum height, 16px inputs), no horizontal scrolling
- Portrait and landscape layouts, safe-area insets for notched devices

## Redux Toolkit state management

The app uses `configureStore` in `src/app/store.js` and React Redux's `Provider` in `src/main.jsx`. Firebase authentication remains in `AuthContext`, so the app does not duplicate the Firebase user/session in Redux.

### Feature slices

- **`posts`** (`src/features/posts/postsSlice.js`) stores normalized post entities and detail request states. The detail request ID check prevents an older response from replacing a newer request for the same post.
- **`postFeeds`** (`src/features/posts/postFeedsSlice.js`) stores list results and request states by page/search key. It deduplicates in-flight requests, treats results as fresh for one minute, retains cached rows while refreshing, and invalidates affected feeds after create/update/delete or when connectivity returns.
- **`postMutations`** (`src/features/posts/postMutationsSlice.js`) tracks pending, fulfilled, and rejected states for create, update, and delete operations.

The thunks in `src/features/posts/postsThunks.js` implement list fetching, details fetching, and the create/update/delete business operations. `extraReducers` keep the entity, feed, and mutation states in sync. The UI calls those operations through `src/hooks/usePosts.js`, keeping Redux dispatch and selector details out of page components.

`src/features/posts/postsSelectors.js` exports reusable base selectors and memoized selectors made with `createSelector`: `selectPostsForFeed`, `selectFeedCounts`, and `selectPostDetails`. The URL remains the source of truth for `search` and `page`, so existing shared links and browser navigation continue to work without duplicating those values in Redux.

The API used is JSONPlaceholder. It accepts create, update, and delete requests but does not store them, so after the list refetch the server may return the original data. Offline public GET responses continue to be served by the existing service worker cache.

## How to verify

1. `npm run build` and `npm run preview`, open the app, and wait for "The app is ready to work offline".
2. DevTools > Application: check Manifest (no errors), Service Workers (activated), and Cache Storage (`posts-api-v1`, `static-assets-v1`, and the Workbox precache).
3. Open a few posts, then tick Offline in DevTools > Network and reload. Saved pages and posts open with a "saved data" notice.
4. Open a post you have not visited while offline to see the `/offline` page, then untick Offline and press "Retry connection".
5. Lighthouse > Progressive Web App audit should pass the installability checks.
6. To test the update prompt: change any text, build and deploy again, then reload the old tab and press "Update now".

## Project structure

- `src/sw.js` service worker
- `src/hooks/usePwaUpdate.js`, `useInstallPrompt.js`, `useOnlineStatus.js` PWA hooks
- `src/services/api.js`, `connection.js` HTTP and connectivity checks
- `src/components/` NavBar, ConnectionStatus, OfflineBanner, CacheNotice, PwaUpdatePrompt, ProtectedRoute, PostForm
- `src/pages/` Posts, PostDetails, Login, Signup, Profile, Offline, NotFound
- `public/` manifest, icons, offline page, logo
