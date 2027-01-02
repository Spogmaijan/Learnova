# Learnova Next.js Migration

## Safety
The existing `main` branch is the original Learnova project and is not modified by this migration. Work is being carried out on `nextjs-migration`.

## Existing application baseline
- Backend: Express.js
- Language: JavaScript
- Database: MySQL
- Authentication: bcryptjs password hashing and express-session
- Roles: student and teacher
- Existing features include registration, login, questions, answers, and notifications.
- Existing UI assets and pages are stored under `public/`.

## Required target
- Next.js App Router
- TypeScript
- Hosted MySQL database
- Secure authentication and session handling
- Ownership-protected CRUD operations
- Responsive UI, error handling, and a not-found page
- README.md and AI-USAGE.md
- Vercel deployment

## Migration rules
1. Keep the original `main` branch unchanged until the migrated application is reviewed.
2. Preserve existing database records and table data; do not drop or recreate production tables.
3. Migrate features in small, reviewable commits.
4. Do not commit credentials, database passwords, session secrets, or `.env` files.
5. Verify build and application behaviour before deployment.
6. Document any remaining manual setup, especially hosted database and Vercel environment variables.

## Current status
- [x] Create an isolated migration branch from `main`.
- [ ] Inspect all existing routes and database table usage.
- [ ] Set up Next.js App Router and TypeScript.
- [ ] Migrate authentication and sessions.
- [ ] Migrate questions, answers, and notifications.
- [ ] Migrate existing Learnova UI and assets.
- [ ] Add validation, error handling, and not-found page.
- [ ] Add final README.md and AI-USAGE.md.
- [ ] Verify hosted database configuration and Vercel deployment.
