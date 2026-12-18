# Request Desk

A small Next.js App Router application for creating and reviewing requests. It uses TypeScript, Zod validation, API routes, and an in-memory store.

See [PRD.md](PRD.md) for the full product requirements and acceptance criteria.

## Run locally

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` (no values are needed).
3. Run `npm install`, then `npm run dev`.
4. Open [http://localhost:3000](http://localhost:3000).

## Use the demo

The top-right identity controls select a demo user ID and role. Start as Creator `alex`, create a draft, and submit it. Switch to Reviewer to approve or reject it, then switch back to cancel eligible requests. Reviewer sees all requests; a Creator sees only their own.

## Project walkthrough

- `src/app/page.tsx` is the interactive dashboard. It loads requests from the API, submits the create form, filters the list, and displays only actions that fit the selected role and status. API errors and loading states are shown in the page.
- `src/app/api/requests/route.ts` implements list and create. Zod checks the request body; the API also checks the identity headers and Creator role.
- `src/app/api/requests/[id]/route.ts` handles status changes. It validates the action, finds the request, and returns structured HTTP errors for missing identity, role mismatch, missing request, or invalid transition.
- `src/lib/requests.ts` contains the request types, in-memory store, ownership filtering, and the centralized transition map. Role, ownership, and current status are checked here before a status changes.
- `src/app/globals.css` provides responsive dashboard styling; the app does not depend on a remote font or other external service.
- `src/app/layout.tsx` sets the shared HTML shell and page metadata.

## Design limits

This is a local assignment demo. The selected role is sent in request headers, so it demonstrates server-side permission checks but does not prove identity. Add real authentication before deployment. In-memory data is lost when the server restarts and is not shared across multiple server processes.

## API

- `GET /api/requests` — list requests visible to the supplied identity.
- `POST /api/requests` — create a draft with `{ "title": "...", "description": "..." }`.
- `PATCH /api/requests/:id` — transition with `{ "action": "submit|approve|reject|cancel" }`.

Send `x-user-id` and `x-user-role` (`Creator` or `Reviewer`) headers. API routes validate headers, payloads, role permissions, ownership, and transitions. Validation errors use HTTP 400, missing identity 401, forbidden actions 403, invalid transitions 409, and missing requests 404. Responses include a readable `error` and validation `details` when relevant.

## Workflow and assumptions

Draft → Submitted → Approved or Rejected. Creator can cancel Draft, Submitted, or Rejected requests; approved requests cannot be cancelled. Terminal states cannot be changed. Titles are 1–120 characters, descriptions 1–5,000 characters. Records are held in server memory and reset when the process restarts; use a database and real authentication before production. The role selector is a local demo identity mechanism, not production authentication. No environment keys or external services are required.
