# Kitaabo API

Minimal, real Express + JWT backend for auth and listings. Uses a JSON file (lowdb) as the
database so it runs with zero external setup — swap `db.js` for Postgres/MongoDB before
handling real production traffic.

## Setup

```bash
cd server
npm install
cp .env.example .env     # then edit JWT_SECRET to a long random string
npm run start             # or: npm run dev (requires nodemon)
```

API runs at `http://localhost:4000`.

## Endpoints

| Method | Route                | Auth | Description              |
|--------|-----------------------|------|---------------------------|
| POST   | /api/auth/signup       | No   | Create account, returns JWT |
| POST   | /api/auth/login        | No   | Login, returns JWT        |
| GET    | /api/auth/me           | Yes  | Current user profile      |
| GET    | /api/listings           | No   | List/search/filter listings |
| GET    | /api/listings/:id       | No   | Single listing             |
| POST   | /api/listings           | Yes  | Create a listing           |
| PATCH  | /api/listings/:id       | Yes  | Edit your own listing      |
| DELETE | /api/listings/:id       | Yes  | Delete your own listing    |

Auth routes use bcrypt-hashed passwords and JWT bearer tokens (`Authorization: Bearer <token>`).

## Connecting the frontend

`signin.html` / `signup.html` in this build are wired to **Firebase Auth** instead of this
server (per the original tech-stack brief) — fill in `firebaseConfig` in those files with
your Firebase project keys from the Firebase console.

If you'd rather use *this* Express API instead of Firebase for auth, replace the
`__kitaaboLogin` / `__kitaaboSignup` functions in signin.html/signup.html with `fetch()` calls
to `POST /api/auth/login` and `POST /api/auth/signup`, and store the returned JWT in
`localStorage` to send as `Authorization: Bearer <token>` on listing requests.

## Deploying

- Backend: Render, Railway, or Fly.io (any Node host) — set `JWT_SECRET` and `CLIENT_ORIGIN` as env vars.
- Frontend: Vercel, Netlify, or Firebase Hosting for the static HTML files.
