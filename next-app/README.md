# Learnova

Learnova is a learning community where students can post academic questions and students or teachers can share answers.

## Technology
- Next.js App Router and TypeScript
- React
- MySQL hosted database
- bcryptjs password hashing
- Signed, HTTP-only session cookie

## Run locally
1. Install Node.js 20 or later.
2. Open a terminal in the `next-app` directory.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local` and fill in your database settings.
5. Run `npm run dev` and open http://localhost:3000.

## Environment variables
See `.env.example`. Never commit real credentials or `.env.local`.

## Main routes
- `/` landing page
- `/register` and `/login` authentication
- `/dashboard` protected dashboard and notifications
- `/questions` question and answer community
- `/ask-doubt` student question form

## Deployment
For Vercel, import this repository and set the project Root Directory to `next-app`. Add the same environment variables in the Vercel project settings. Use a reachable hosted MySQL database and configure its TLS requirements. Deploy only after running `npm run build` locally and testing registration, login, logout, question CRUD, answer CRUD, and notifications.

The migration branch is a safe development branch. Merge it into `main` only after review and successful deployment.
