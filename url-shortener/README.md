# URL Shortener (MERN + JWT)

Node.js, Express, MongoDB, React (Vite), JWT auth.

## Features
- Register / login with JWT authentication (bcrypt-hashed passwords)
- Create short links from long URLs (unique 7-char keys)
- URL format validation on client and server
- HTTP 302 redirect from `/:code` to the original URL
- Click tracker: total visits stored in MongoDB (atomic `$inc`)
- Dashboard to view, copy and delete your links

## Setup
Requires Node 18+ and a running MongoDB (local or Atlas).

### Server
```bash
cd server
npm install
cp .env.example .env     # edit MONGO_URI and JWT_SECRET
npm run dev              # http://localhost:5000
```

### Client
```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

## API
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | no | `{ name, email, password }` -> `{ token, user }` |
| POST | /api/auth/login | no | `{ email, password }` -> `{ token, user }` |
| POST | /api/urls | yes | `{ originalUrl }` -> created link |
| GET | /api/urls | yes | list your links |
| DELETE | /api/urls/:id | yes | delete one of your links |
| GET | /:code | no | redirect + increment click count |

Send the token as `Authorization: Bearer <token>`.
