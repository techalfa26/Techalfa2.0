# TECHALFA 2.0

TechAlfa 2.0 is a React/Vite event site with an Express API. Hackathon registrations use Firebase Realtime Database; organizer access uses Firebase Authentication. MongoDB is optional and used only to persist contact messages.

## Project structure

- `src/` — React application, route pages, shared layout, styles, data, and config.
- `.env.local` — local Firebase Web SDK configuration consumed by Vite.
- `client/.env.example` — optional production API URL template; Vite reads the project-root environment files.
- `server/src/` — Express application, API routes, validators, Firebase registration services, and optional contact-message persistence.
- `.env.example` — canonical backend environment template. The API reads the project-root `.env`.
- `public/` — static public assets and pages.
- `public/landing-pages/envision-2027-preview.html` — migrated static UI page. It reuses the shared `public/assets/kage/` assets.

The existing Vite app is configured at the repository root, so source remains in `src/` rather than `client/src/`. The `client/` directory holds its Vite environment file.

## Local development

Requirements: Node.js 20.19+ and Firebase project access. MongoDB is needed only if contact messages should be persisted.

1. Copy `.env.example` to `.env` if setting up another environment. The local `.env.local` contains the supplied public Firebase Web SDK configuration. Keep backend credentials in `.env`, never in `.env.local`.
2. Leave `VITE_API_URL` empty for local development. Vite proxies `/api` to `API_PROXY_TARGET` (default `http://127.0.0.1:3001`).
3. Install dependencies:

   ```sh
   npm install
   ```

4. Start the API and frontend together:

   ```sh
   npm run dev
   ```

   This builds the gallery, starts the API on port `3001`, and starts Vite on port `5173`; the API loads the repository-root `.env` before initializing Firebase Admin. If Vite cannot start (for example, because another Vite instance owns its lock), the launcher reports the failure and leaves the API running. Resolve the Vite startup error, stop the remaining API with `Ctrl+C`, then run `npm run dev` again. Startup logs missing or invalid Firebase variable names only; credential values are never logged. MongoDB is not required for API startup or hackathon registration. The contact endpoint connects to MongoDB only when used and returns `503` if its optional storage is unavailable. Use `npm run api` to run the API independently without Vite.

5. Run checks:

   ```sh
   npm test
   npm run lint
   npm run build
   ```

## Environment variables

Backend values are read from the repository-root `.env` by the supplied npm scripts. `server/.env.example` contains the same backend template for deployments or manual server setup.

- `PORT` — API port (default `3001`).
- `VITE_PORT` — Vite development port (default `5173`).
- `API_PROXY_TARGET` — local Vite proxy target (default `http://127.0.0.1:3001`); set this if the API uses a different port.
- `MONGODB_URI` — optional MongoDB connection string, used only by contact-message persistence.
- `FIREBASE_DATABASE_URL` — HTTPS Realtime Database origin for backend registration writes (for example, `https://<database-name>.firebasedatabase.app`).
- `FIREBASE_SERVICE_ACCOUNT_JSON` — optional backend-only service-account JSON with `project_id`, `client_email`, and `private_key`; never expose it in frontend environment variables or source control. Keep the JSON valid and encode private-key line breaks as `\n` (a JSON-stringified service-account object works).
- `GOOGLE_APPLICATION_CREDENTIALS` — alternative to inline JSON; path to a local service-account JSON file. The API validates the file before initializing Admin SDK services. Never commit the file.
- `CLIENT_ORIGIN` — allowed browser client origin (default `http://localhost:5173`). Comma-separated origins are supported; schemes and trailing slashes are normalized.
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and `VITE_FIREBASE_MEASUREMENT_ID` — public Firebase Web SDK settings loaded from the project-root `.env.local`. These do not grant Admin access.
- `VITE_API_URL` — optional API origin in the project-root `.env.local` or client build environment; blank uses the Vite `/api` proxy locally. In production, set this to the deployed API origin without a trailing slash or `/api` suffix.

Do not commit `.env` files or credentials in production.

## Firebase registration and admin setup

The Firebase Web SDK configuration in `src/firebase.js` is loaded from `VITE_FIREBASE_*` settings and initializes one reusable App, Authentication, and Realtime Database client for organizer sign-in and the admin dashboard. Participant submissions go through the Express API without Firebase Authentication accounts. Registration data is written directly to Realtime Database with the Firebase Admin SDK; UTR is the only payment field. Store `FIREBASE_SERVICE_ACCOUNT_JSON` or `GOOGLE_APPLICATION_CREDENTIALS` and `FIREBASE_DATABASE_URL` only in the backend environment (the repository-root `.env` locally); never add service-account credentials to `VITE_*` settings or commit them. The API validates the database URL and selected service-account source before serving registration requests.

1. In Firebase Console, enable **Email/Password** sign-in for organizers. Participants do not create Firebase Authentication accounts.
2. Provide the backend with either service-account JSON in `FIREBASE_SERVICE_ACCOUNT_JSON` or a local service-account file path in `GOOGLE_APPLICATION_CREDENTIALS`, plus `FIREBASE_DATABASE_URL`. Grant this service account Realtime Database access. Keep the key server-side and out of source control.
3. Create Realtime Database, then deploy repository rules with Firebase CLI: `firebase deploy --only database --project techalfa-web`. The rules deny public registration reads/writes; only authorized admins can read/update registrations through the client. The backend Admin SDK performs validated participant writes.
4. Create each organizer account in Firebase Authentication using the console. Sign in at `/admin/login`; if the account is not authorized, the page displays the authenticated UID and exact database path. As a Firebase project owner/editor, add `admins/<uid>` with boolean value `true` in the Realtime Database Data view, or use the authenticated Firebase CLI: `firebase database:set /admins/<uid> true --project techalfa-web`. Confirm the UID is copied exactly from the login page. Never give project-owner access to the organizer account solely to bypass this allowlist; do not make `admins` writable from the client.
5. Visit `/admin/login` to authenticate; successful admins are sent to `/admin/dashboard`. The dashboard subscribes to registrations in real time.

Keep the Firebase project’s Authentication and Realtime Database services enabled and deploy the database rules before accepting registrations. Firebase rules protect participant data; never replace them with public read access.

The admin verifier checks the currently signed-in Firebase UID against the exact path `admins/<uid>` and requires the stored value to be boolean `true`. A missing/false value is reported as an unregistered admin; a database permission/network failure is reported separately. Authentication by itself does not grant dashboard access.

## Gallery assets

The Gallery page is generated exclusively from supported image files (`jpg`, `jpeg`, `png`, `webp`, `heic`, `heif`) found directly inside the repository `Gallery/` folder. `npm run dev` and `npm run build` automatically run `scripts/build-gallery.mjs` first; files in other folders and external URLs are not included.

## Routes and API

Public pages: `/`, `/about`, `/sponsors`, `/gallery`, `/team`, `/contact`, `/status`, `/rulebook`, and `/terms`. The About page links to the official Rulebook and Terms & Conditions. Both document pages include on-demand branded PDF downloads. `/admin/login` and `/admin/dashboard` are not linked in public navigation; `/admin` redirects to login. Unknown routes show a branded 404 page.

- `POST /api/registrations/hackathon` — accept validated JSON registration data, including the required UTR, and save it using the backend Firebase Admin SDK.
- `POST /api/registrations/hackathon/:registrationId/status` — return only payment status and registration date after verifying leader email and transaction reference.
- Firebase Realtime Database — stores registration data and duplicate-protection indexes; client reads and updates require an authorized admin UID.
- Firebase Authentication — organizer Email/Password sign-in; participants do not authenticate.
- `POST /api/contact` — submit a contact message.
- `POST /api/chat` — local FAQ response.
- `GET /api/health` — fast API liveness check; does not access MongoDB.
- `GET /api/health/firebase` — Firebase Admin readiness; checks a small Realtime Database read and reports database state and missing/invalid variable names only, never credential values.
- `GET /api/health/db` — optional contact-message MongoDB readiness check; not the registration database health check.

The registration endpoint writes validated JSON records directly to Firebase Realtime Database. The organizer dashboard reads and updates records through the Firebase client SDK after Firebase Authentication and the `admins/<uid>` allowlist check. Database rules enforce the same authorization. Registration drafts are saved locally and removed after successful submission.

## Event settings

Event values live in `src/config/event.js`: TechAlfa 2.0, 3rd Edition, Reveal Soon venue, ₹1,00,000 prize pool, teams of 2–4, two evaluation rounds, five official domains, and ₹1,000 per team. Official document content is maintained in `src/data/officialDocuments.js`.

## Deployment

The Vercel deployment serves the Vite client from `dist` and the existing Express API through the catch-all Node.js function at `api/[...path].js`. Vercel routes `/api/*` to that function; no rewrite is needed. The function exports `server/src/app.js`, so the same validation, Firebase registration service, payment verification, and contact handler are used in development and production. `server/src/server.js` remains the long-running entry point for local development and non-serverless Node.js hosts.

1. Deploy the repository root as the Vercel project root with the Vite build (`npm run build`) and `dist` output directory. Vercel must include the root `api/` function directory in the deployment.
2. Set `CLIENT_ORIGIN=https://techalfa20.vercel.app` in Vercel's private environment settings. Add any intended preview origins explicitly if preview deployments need browser access.
3. Set `FIREBASE_DATABASE_URL` and `FIREBASE_SERVICE_ACCOUNT_JSON` as private Vercel environment variables (or use an available service-account file with `GOOGLE_APPLICATION_CREDENTIALS`). Preserve the existing Firebase project and Realtime Database; do not put Admin credentials in any `VITE_*` variable. `MONGODB_URI` is also required if contact messages are to be persisted.
4. Set the public `VITE_FIREBASE_*` values needed by the client build. Leave `VITE_API_URL` empty/unset for this same-origin Vercel deployment; the frontend calls `/api`, and local Vite proxy settings do not apply to production. If using a separate API host instead, configure that actual host explicitly rather than guessing a URL.
5. Deploy `database.rules.json` and `storage.rules` as before. After deployment, verify `GET /api/health`, `GET /api/health/firebase`, and safe invalid-body responses from both POST endpoints. The Firebase readiness check reads metadata only; do not test registration by submitting a valid registration.

## Assets and credits

The TechAlfa logo is supplied with the project. Google Fonts (Allura, Bebas Neue, Montserrat, Sometype Mono) are loaded using their public stylesheet. Existing event gallery assets are used where applicable.

## Manual test checklist

- Submit JSON hackathon registrations without signing in with teams of two and four; try invalid inputs and duplicate team name / UTR.
- Submit contact form; test chatbot response and offline fallback.
- Look up a TechAlfa registration at `/status` with its ID, leader email and transaction reference; verify only payment status and registration date are returned.
- In `/admin/login`, test authorized and unauthorized Firebase accounts; in `/admin/dashboard`, test live registration updates, search/status filters, details drawer, payment verification, CSV export and logout.
- Stop the API and confirm Home loads without a toast; a failed registration, contact, chat, or status action retries and then shows a dismissible toast.
- Check layout at 360, 768, 1280 and 1920px; disable WebGL and enable reduced motion to confirm fallbacks.
#   T e c h a l f a 2 . 0  
 #   T e c h a l f a 2 . 0  
 #   T e c h a l f a 2 . 0  
 #   T e c h a l f a 2 . 0  
 