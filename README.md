# Messaging App

A full-stack direct messaging application with a React client and an Express REST API. Users can register, find other users, create conversations, exchange and manage messages, maintain contacts, and track notifications.

> **Real-time status:** Messaging currently uses HTTP REST requests. Live message delivery and online presence are not implemented yet.

## Features

### Available now

- Register and sign in with a username and password; authenticated API requests use bearer JWTs.
- Search and browse users, view and update your profile, change your password, and delete your account.
- Create or reopen one-to-one conversations and browse message history with limit/offset pagination.
- Send, edit, and delete messages; mark individual messages or conversations as read.
- Add and remove contacts.
- List, filter, read, and delete notifications. The client periodically refreshes the unread notification count.
- Use a protected React interface with login and registration pages, plus screens for conversations, contacts, notifications, and profile management.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, React Router, Vite, Tailwind CSS, Axios |
| Backend | Node.js (ES modules), Express 5, Passport, JWT |
| Data | PostgreSQL, Prisma ORM, `pg` and Prisma PostgreSQL adapter |
| Validation and credentials | express-validator, bcryptjs, RS256 PEM keys |

## Requirements

- Node.js 20.19+ or 22.12+ and npm
- PostgreSQL
- Git

The backend and frontend are installed separately. Run the commands below from the project root unless noted otherwise.

## Clone and install

```bash
git clone https://github.com/Nishant-cmd/messaging-app.git
cd messaging-app
npm install
npm --prefix frontend install
```

## Configure the database and environment

Create a PostgreSQL database (for example, `messaging_app`) and note its connection URL. A typical local URL is:

```text
postgresql://postgres:your_password@localhost:5432/messaging_app?schema=public
```

Create a `.env` file in the project root:

```dotenv
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/messaging_app?schema=public"
PORT=3000
FRONTEND_URL="http://localhost:5173"
CLIENT_URL="http://localhost:5173"
```

Replace the example database credentials with your local PostgreSQL values. The Prisma CLI and backend Prisma client must both use this `DATABASE_URL`.

The backend loads the RSA private/public key pair from `src/secrets/private_key.pem` and `src/secrets/public_key.pem`. These files must be present for the server to start and issue or verify JWTs.

## Apply migrations and generate the Prisma client

Run these commands from the project root:

```bash
npx prisma migrate deploy --config prisma7.config.js
npx prisma generate --config prisma7.config.js
```

The migration files in `prisma/migrations/` create the user, message, conversation, contact, and notification tables. The generated client is written to `generated/prisma/`.

## Run the application

Open two terminals in the project root.

**Terminal 1 — backend API**

```bash
npm run dev
```

The Express API listens on `http://localhost:3000` by default. Change `PORT` in `.env` to use another port.

**Terminal 2 — frontend**

```bash
npm --prefix frontend run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`), register an account, and sign in.

The frontend defaults to `http://localhost:3000` for its API. To use a different backend URL, create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:3000
```

`FRONTEND_URL` and `CLIENT_URL` configure backend CORS for the frontend origin. For a different Vite port or hosted frontend, update both values to the frontend's origin.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the backend with nodemon |
| `npm --prefix frontend run dev` | Start the Vite development server |
| `npm --prefix frontend run build` | Create the production frontend build |
| `npm --prefix frontend run lint` | Run ESLint on the frontend |
| `npm --prefix frontend run preview` | Preview the production frontend build |

The root `npm test` script is currently a placeholder; there is no configured automated test suite.

## API overview

All API paths are relative to the backend origin (`http://localhost:3000` by default). Except for registration and login, the routes below require a bearer token in the `Authorization` header.

| Resource | Routes |
| --- | --- |
| Authentication and users | `POST /users/register`, `POST /users/login`, `GET /users/me`, `GET /users/search`, `GET /users/listUser`, `GET /users/:userId`, `PATCH /users/username`, `PATCH /users/profile`, `PATCH /users/password`, `DELETE /users/me` |
| Conversations | `GET /conversations`, `POST /conversations`, `GET /conversations/:conversationId`, `DELETE /conversations/:conversationId` |
| Messages | `POST /messages`, `GET /messages/conversation/:userId`, `GET /messages/conversations/:conversationId`, `PATCH /messages/conversations/:conversationId/read`, `PATCH /messages/:messageId/read`, `PATCH /messages/:messageId`, `DELETE /messages/:messageId` |
| Contacts | `GET /contacts`, `POST /contacts`, `DELETE /contacts/:contactUserId` |
| Notifications | `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:notificationId/read`, `DELETE /notifications/:notificationId` |

Message history endpoints accept `limit` and `offset` query parameters. The server defaults the limit to 50 and caps it at 100.

## Project layout

```text
.
├── frontend/                 # React client, routes, screens, API services, styles
├── prisma/                   # Prisma schema and SQL migrations
├── src/
│   ├── config/               # Passport/JWT configuration
│   ├── controllers/           # HTTP request handlers
│   ├── lib/                   # Prisma client
│   ├── middlewares/            # Authentication, validation, and error handling
│   ├── models/                 # Database access
│   ├── routes/                 # REST endpoints
│   └── services/               # Application logic
├── generated/prisma/         # Generated Prisma client (created during setup)
├── prisma7.config.js         # Prisma CLI configuration
└── server.js                 # Backend entry point
```

## Troubleshooting

- **Prisma cannot connect:** Verify PostgreSQL is running and `DATABASE_URL` in the root `.env` points to an existing database.
- **Prisma CLI reports a missing database URL:** Ensure the root `.env` exists and use `--config prisma7.config.js` with Prisma CLI commands.
- **Server cannot read JWT keys:** Check that both PEM key files exist under `src/secrets/`.
- **Browser reports a CORS error:** Set `FRONTEND_URL` and `CLIENT_URL` to the exact origin shown in the browser, including scheme and port.
- **Frontend calls the wrong API host:** Set `VITE_API_URL` in `frontend/.env.local`, then restart the Vite server.