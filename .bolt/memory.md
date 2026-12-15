# Project memory

## Product intent & audience

- App is a production-quality web application with user authentication (sign-in / sign-up) backed by a Bolt-managed Supabase database.
- Built on the Bolt Vite + React template (Vite 8, Tailwind v4 via `@tailwindcss/vite`, `@/` path alias to `src/`, lucide-react icons, hooks, JSX).

## Brand personality & voice

- Polished, non-cookie-cutter aesthetic expected per `.bolt/prompt` guidance; user-facing copy should be clear and reassuring (e.g., diagnosis messages explained in plain language).

## Visual design & UX direction

- Standard template stack assumed: Tailwind utility classes, lucide-react for icons/logos.
- Auth flows should give clear, specific error feedback (e.g., distinguish network/connection failure from invalid credentials).

## Decisions, constraints & rationale

- Supabase client is configured from environment variables; no `.env` file exists in the workspace and env values are not exposed to the shell or assistant.
- Diagnosed "Failed to fetch" on login as missing database connection config, not a code bug; auth code is correct and unchanged.
- Resolution path: user reconnects the database via Bolt's database icon → Advanced settings so Bolt re-adds locked env values; fallback is Bolt support (Supabase URL error case). No code changes made or needed.
- Keep authentication requirements intact; never hardcode or output connection URLs, keys, or tokens — rely on environment config restored by Bolt.

## Open questions & assumptions

- Assumption: the database exists and previously worked; the env file was lost during a project restore/reset.
- Unresolved: whether the user completes the database reconnection successfully; verify auth works once connection values are restored.
- Assumption: only the login/sign-up flow depends on the missing env config; other features using the database may also have been failing silently.