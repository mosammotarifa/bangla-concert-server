# Bangla Concert Server

Backend REST API for the **Bangla Concert** application built with Express 5, MongoDB, and JWT authentication via `jose` (JWKS). Configured for both local development and serverless deployment on Vercel.

## Tech Stack

- **Runtime:** Node.js (CommonJS)
- **Framework:** Express (`^5.3.0`)
- **Database:** MongoDB (`^7.8.0`) — database `bangla-concert` (`concert` & `booking` collections)
- **Auth:** `jose` (`^6.2.17`) remote JWKS verification
- **Middleware:** `cors`, `express.json()`, `dotenv`
- **Deployment:** Vercel (`@vercel/node`)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
PORT=5000
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `CLIENT_URL` | Yes (for protected routes) | Frontend base URL used to verify JWTs via `${CLIENT_URL}/api/auth/jwks` |
| `PORT` | No | Local server port (defaults to `5000`) |

### 3. Run Locally

```bash
npm start
```

The server will start on `http://localhost:5000` (or the port set in `PORT`).

## API Endpoints

Protected routes require an `Authorization: Bearer <token>` header verified against `${CLIENT_URL}/api/auth/jwks`.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Health check (`{ "message": "server is ready" }`) |

### Concerts

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/concert` | Public | Get all concerts |
| `POST` | `/concert` | Bearer JWT | Create a new concert |
| `GET` | `/concert/:id` | Bearer JWT | Get a single concert by ID |
| `PATCH` | `/concert/:id` | Public | Update a concert by ID |
| `DELETE` | `/concert/:id` | Public | Delete a concert by ID |

### Bookings

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/booking` | Public | Create a new booking |
| `GET` | `/booking/:email` | Public | Get bookings by `userEmail` |

## Deploying to Vercel

This repository includes a `vercel.json` routing all requests to `index.js`.

1. Push your repository to GitHub or deploy via the Vercel CLI.
2. In your Vercel project **Settings → Environment Variables**, add:
   - `MONGODB_URI`
   - `CLIENT_URL` (set to your deployed frontend URL, not `http://localhost:3000`)
3. Ensure your MongoDB Atlas **Network Access** allows connections from Vercel.
