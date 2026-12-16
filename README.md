# SecondServe

SecondServe is an AI-assisted food rescue platform that helps food donors share surplus meals with nearby people and community organizations. A donor can describe a donation in plain language, review an editable draft, then explicitly confirm publication. Claimers reserve available portions and receive a one-time pickup code for a verified handoff.

## Features

- Responsive landing page, donor workspace, claimer food feed, reservations, pickup verification, and community impact dashboard.
- JWT authentication, bcrypt password hashing, donor/claimer role authorization, input checks, rate limiting, and centralized API errors.
- Gemini structured extraction through Google's `@google/genai` SDK, with a rule-based fallback when Gemini is missing or unavailable.
- Food listings searchable by food/location, filterable by dietary type and excluded allergens, and sorted by expiry or recency. Expired and depleted listings are excluded from the feed.
- Donor-reviewed editable listing draft and explicit confirmation before publishing.
- Atomic stock reservation using MongoDB conditional update inside a transaction. Competing reservations cannot oversell stock.
- One-time, cryptographically generated pickup codes and donor-owned, duplicate-safe collection verification.
- MongoDB seed data (5 donors, 5 claimers, 15 listings, sample reservations) and a concurrent reservation invariant test.

## Technology

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Lucide, Recharts, React Hot Toast.
- Backend: Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs.
- AI: Google Gemini via `@google/genai`.

## Prerequisites

- Node.js 20.19+ (Node 22 LTS recommended) and npm.
- MongoDB Atlas, or a local MongoDB replica set. **Reservation creation uses transactions**, which require a replica set; a standalone local MongoDB server is not sufficient. Atlas free tier works.
- Gemini API key is optional. Without it, AI-assisted listing uses the built-in rule-based extractor.

## Setup

Open two terminals in the project root.

### Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Set these values in `backend/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port (default `5000`) |
| `MONGODB_URI` | Yes | MongoDB Atlas URI or local replica-set connection string |
| `JWT_SECRET` | Yes | Long, random secret; do not reuse a demo value in production |
| `JWT_EXPIRES_IN` | No | JWT lifetime (default `7d`) |
| `CLIENT_URL` | No | Allowed frontend origin(s), comma-separated (default `http://localhost:5173`) |
| `GEMINI_API_KEY` | No | Google AI Studio API key; kept on the backend only |
| `GEMINI_MODEL` | No | Gemini model name (default `gemini-2.5-flash`) |

Seed demo accounts and listings:

```powershell
npm run seed
```

Start the API:

```powershell
npm run dev
```

The health endpoint is `http://localhost:5000/api/health`.

### Frontend

In another terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` if the backend is not at `http://localhost:5000/api`. Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## Demo accounts

Seed passwords are for local hackathon demonstrations only. Do not use these accounts or credentials in a deployed environment.

Password for all demo users: `RescueFood123!`

- Donors: `donor1@secondserve.demo` through `donor5@secondserve.demo`
- Claimers: `claimer1@secondserve.demo` through `claimer5@secondserve.demo`

## API

All responses use `{ "success": boolean, "data": ..., "message"?: string }`. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create donor or claimer account |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Signed in | Read current account |
| POST | `/api/listings/parse` | Donor | Extract food details from `{ "text": "..." }` |
| POST | `/api/listings` | Donor | Publish reviewed listing |
| GET | `/api/listings` | Public | Active food feed; query: `foodType`, `location`, `allergen`, `sort=expiry|newest` |
| GET | `/api/listings/my-listings` | Donor | Own listings |
| GET | `/api/listings/:id` | Public | Listing detail |
| PUT | `/api/listings/:id` | Listing owner | Edit an unreserved listing |
| DELETE | `/api/listings/:id` | Listing owner | Close listing (not with active reservations) |
| POST | `/api/claims` | Claimer | Reserve `{ "listingId": "...", "quantity": 1 }` |
| GET | `/api/claims/my-claims` | Claimer | Reservation history and pickup codes |
| GET | `/api/claims/donor-claims` | Donor | Reservations for owned listings |
| POST | `/api/claims/verify` | Donor | Verify `{ "pickupCode": "123456" }` and mark collected |
| GET | `/api/dashboard/donor` | Donor | Donor metrics and recent listings |
| GET | `/api/dashboard/claimer` | Claimer | Claimer summary |
| GET | `/api/dashboard/impact` | Public | Community meals, pickups, donors, and activity |

### Reservation consistency

`POST /api/claims` uses `findOneAndUpdate` with `availableQuantity >= quantity` as the update condition and creates the claim in the same MongoDB transaction. If the stock condition fails, the transaction is aborted with HTTP 409. If transaction support is unavailable, the operation fails safely; configure a MongoDB replica set rather than using a non-transactional read/update fallback.

Run the concurrent-stock invariant check against a **test database** (the script creates temporary test records):

```powershell
cd backend
npm run test:concurrency
```

The test starts two simultaneous reservations for all 10 portions and asserts exactly one succeeds, remaining stock is zero, and only one claim was created.

## Deployment

### Backend (Render)

Create a Node web service rooted at `backend`, build command `npm install`, start command `npm start`. Configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and optionally `GEMINI_API_KEY` and `GEMINI_MODEL` in Render environment settings. Use a MongoDB Atlas replica set URI and restrict its network access appropriately.

### Frontend (Vercel)

Import the repository, set the project root to `frontend`, and use the Vite defaults (`npm run build`, output `dist`). Set `VITE_API_URL` to the deployed backend API URL ending in `/api`. Configure SPA rewrites to serve `index.html` for client-side routes if needed.

Never put backend secrets in `VITE_*` variables or commit `.env` files.

## Project structure

```text
backend/
  config/          MongoDB connection helper
  controllers/     Auth, listing, claim, dashboard handlers
  middleware/      JWT role checks and centralized API errors
  models/          User, Listing, Claim Mongoose models
  routes/          REST route declarations
  seed/            Local demonstration data
  services/        Gemini extraction and rule-based fallback
  tests/           Concurrent reservation invariant check
  server.js
frontend/
  src/
    components/    Reusable UI, listing card, and route guards
    context/       Authentication state
    layouts/       Responsive authenticated dashboard shell
    pages/         Landing, auth, donor, claimer, and impact screens
    services/      Axios API client
    styles.css
```
