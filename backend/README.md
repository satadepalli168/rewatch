# Feature-based backend modules

| Folder | Responsibility | Runtime |
| --- | --- | --- |
| `features/music` | iTunes HTTP API plus shared album/song catalog repository | Vercel / local middleware; catalog repository in browser |
| `features/auth` | Access and enrollment RPCs | Session-scoped Supabase client |
| `features/catalog` | Paginated master titles | Session-scoped or anonymous Supabase client |
| `features/library` | Private collection, status, ratings, moments, Storyboard | Session-scoped Supabase client |
| `features/activity` | Private activity records | Session-scoped Supabase client |
| `features/reviews` | Publish, unpublish, browse, search reviews | Session-scoped or anonymous Supabase client |
| `shared/http.js` | JSON responses and headers | Server |

`api/music.js` is a thin Vercel entry point. Business logic lives in the music feature, and the same handler runs locally. Only files under `api/` become HTTP endpoints; internal feature modules are not standalone public functions.

Repository modules accept a Supabase client rather than creating privileged clients. They are bundled into the browser where imported. Supabase Auth, database grants, RLS policies, and RPCs enforce authorization. The folder name does not make these files a server security boundary. Never import server credentials into a repository used by the frontend.

`src/store.js` remains the UI state facade: it restores the session, applies domain validation, manages offline demo data, and invokes feature repositories. `src/main.js` owns UI composition; `src/title-catalog.js` preserves its existing import path. The Admin catalog editor still contains its specialized edit/upload queries. Import jobs live in `scripts/`, while schema and policies live in `database/` and `supabase/migrations/`.

## Add an HTTP feature

1. Add `backend/features/<feature>/service.js` for business logic with injectable dependencies.
2. Add `handler.js` for request validation and HTTP responses. Use `shared/http.js`.
3. Add a thin `api/<feature>.js` entry point that exports the handler.
4. If needed in development, mount the same handler in `vite.config.js`.
5. Test bad inputs, authorization requirements, upstream failures, and the successful response.
6. Document the URL and response shape in the app guide. Ensure deployment uploads include `backend/`.

Do not expose a new privileged database endpoint just to duplicate an existing RLS-protected Supabase operation. If server-only access is necessary, verify the caller and resource ownership in that endpoint.
