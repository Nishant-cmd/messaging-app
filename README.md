# Messaging App

**Try the app:** https://messaging-app-omega-one.vercel.app/

A full-stack messaging application built with React, Express, Prisma, and PostgreSQL.

## Features

- JWT authentication (`RS256`) with registration and login
- User search, profile/username/password updates, and account deletion
- Direct 1-to-1 conversations and message history
- Send, edit, delete, and mark messages/conversations as read
- Contacts management and unread notifications

## Tech Stack

- **Frontend:** React 19, React Router, Vite, Tailwind CSS, Axios
- **Backend:** Node.js, Express 5, Passport (`passport-jwt`), `express-validator`
- **Database:** PostgreSQL, Prisma ORM

## Local Setup

1. **Clone and install dependencies:**
   ```bash
   git clone https://github.com/Nishant-cmd/messaging-app.git
   cd messaging-app
   npm install
   npm --prefix frontend install
   ```

2. **Configure `.env` in the project root:**
   ```dotenv
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/messaging_app?schema=public"
   PORT=3000
   FRONTEND_URL="http://localhost:5173"
   JWT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
   JWT_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"
   ```
   *(Locally, `loadJWTKeys()` also falls back to `src/secrets/private_key.pem` and `src/secrets/public_key.pem` if the env vars are omitted.)*

3. **Run database migrations and generate the Prisma client:**
   ```bash
   npx prisma migrate deploy
   npm run build
   ```

4. **Start the backend and frontend:**
   ```bash
   # Terminal 1 (backend)
   npm run dev

   # Terminal 2 (frontend)
   npm --prefix frontend run dev
   ```
   Set `VITE_API_URL=http://localhost:3000` in `frontend/.env` if connecting to a custom backend URL.
