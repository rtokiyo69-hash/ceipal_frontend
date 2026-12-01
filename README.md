# Vista Web

Vista Web is the React + TypeScript frontend for the ATS. It is built with Vite and Tailwind CSS.

## Development

```sh
npm install
npm run dev
```

The development server is available at `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env.local` for local overrides:

- `VITE_APP_URL` (optional): absolute public app URL used to generate shareable links. If unset, the current browser URL is used.
- `VITE_CORE_API_URL` (optional): Core API base URL for resume parsing. If unset, development requests use the Vite proxy at `http://127.0.0.1:8000`.
- `DISABLE_HMR` (optional): set to `true` to disable Vite hot-module replacement and file watching.

Values prefixed with `VITE_` are bundled into client-side code and must not contain secrets. Keep credentials in a server-side secret manager.

## Project structure

```text
src/
  app/          Application-level error boundary and runtime handling
  components/   Shared UI, navigation, and layout components
  config/       Typed application configuration
  features/     User-facing domain modules
  services/     API/data access, persistence, and error reporting
  store/        Shared application state
  types/        Domain types
  utils/        Cross-feature utilities
```

Feature-specific UI belongs under `src/features/<domain>`. Keep reusable presentation components in `src/components`, and put persistence, API calls, and other side effects behind `src/services`. `@/` imports resolve from `src/`.

## State and data access

`useAppStore()` is the shared application-state interface. Its state is published through React's `useSyncExternalStore`; route, authentication, and theme actions remain available through the existing hook.

`src/services/api.ts` is currently a compatibility façade for the local demo data: it simulates request delays, persists records in local storage, and stores uploaded documents in IndexedDB. Resume parsing uses the Core API through `src/services/resumeParser.ts`, configured with `VITE_CORE_API_URL` or the development proxy. New data domains should keep UI components independent of transport and persistence details, and should be introduced behind this service boundary rather than adding direct storage calls to new components.

The central store and API service use shared local-storage serialization and error behavior from `src/services/storage.ts`. Read/parse failures are reported and fall back to defaults; write/remove failures are surfaced as errors. A few older feature panels still access browser storage directly; migrate those to the shared service as they are updated. The application error boundary handles render failures, and unexpected runtime errors are reported in an in-app notice.

## Checks

```sh
npm run lint
npm run build
```
