# DegreePilot — course backend

## Scope

This is a local-development backend for managing academic courses belonging to individual accounts. The existing dashboard and its browser storage remain unchanged. The API is not yet connected to the dashboard.

Requires Node.js 24 and the existing Next.js project. The backend itself uses Node's built-in SQLite, crypto, Request/Response and test runner. Existing UI dependencies are unchanged.

## Design

- **Users:** normalized unique email; passwords are salted and hashed with scrypt (N=131072, r=8, p=1).
- **Sessions:** login returns a random 256-bit opaque bearer token. Only its SHA-256 hash and expiry are stored. Logout revokes that session immediately. Sessions expire after seven days.
- **Authorization:** protected operations derive the account ID from a valid session, never from client-supplied ownership fields. Every course lookup, list, update and deletion is scoped to that account. Requests for another user's course return the same 404 as a nonexistent course.
- **Integrity:** validated course fields, parameterized statements, foreign keys, enum and credit checks, and uniqueness of course code + semester per user. Different users can take the same course; repeat attempts in different semesters are allowed.
- **Privacy:** private API responses use Cache-Control: no-store. Local SQLite files are ignored by Git. No credentials or record details are returned in errors.

## Endpoints

Authenticate with the Authorization header: `Bearer <token>`. JSON requests must have Content-Type: application/json.

| Method | Endpoint | Body or behavior |
| --- | --- | --- |
| POST | /api/auth/register | email, password (12–128 UTF-8 bytes); creates account |
| POST | /api/auth/login | email, password; returns token, expiry, user |
| POST | /api/auth/logout | revokes current session |
| GET | /api/courses | lists only authenticated user's courses |
| POST | /api/courses | code, name, credits, semester, grade, status |
| GET | /api/courses/:id | gets owned course |
| PATCH | /api/courses/:id | one or more editable course fields |
| DELETE | /api/courses/:id | deletes owned course |

The server generates course IDs and does not accept ownership fields. Invalid input returns 400, missing or invalid sessions 401, unavailable records 404, duplicate course/semester pairs 409. JSON response shapes are {user}, {token, expiresAt, user}, {courses}, {course}, {ok}, or {error}.

Example course body:

```json
{
  "code": "01:198:211",
  "name": "Computer Architecture",
  "credits": 4,
  "semester": "Spring 2027",
  "grade": "IP",
  "status": "planned"
}
```

## Run and test

```bash
npm install
npm run test:backend
npm run test:backend:http
npx tsc --noEmit
npm run build
```

Stop existing Next dev servers before running the HTTP tests. The first test command calls the backend request handlers with real SQLite. It tests two-account access isolation, invalid inputs, duplicates, authorized CRUD, logout, token expiry, stored password/session hashes, database constraints, and persistence across database reopening. The HTTP test starts a temporary local Next dev server and repeats the account/permission and integrity contract through the actual route handlers, using a disposable database. No real student records are needed.

To run the API manually, use `npm run dev -- --hostname 127.0.0.1`. Default storage is `data/degreepilot.sqlite`; an isolated database path can be specified using `DEGREEPILOT_DB_PATH`. Do not upload the database, tokens, passwords, or real student data to GitHub.

## Limitations and next steps

This is an API-only local prototype, not a production authentication or healthcare platform. The bearer token must be kept private; do not persist it in browser localStorage. Before browser integration or public deployment, implement a hardened authentication solution (such as appropriately configured HttpOnly, Secure, SameSite cookies with CSRF protection, or a managed identity service), TLS, distributed rate limits, email verification, password recovery, secret and log management, database backups and migration strategy, and security review. SQLite is intended for persistent local disk and cannot be assumed to persist on ephemeral serverless hosting. The existing browser-only dashboard and profile storage are not covered by backend account isolation yet.

Reference: [Next.js route handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route), [Node SQLite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html), [OWASP password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
