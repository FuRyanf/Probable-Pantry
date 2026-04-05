# Probable Pantry

Chat-first pantry app MVP.

## Scope

- Inventory CRUD
- Chat-first inventory updates
- Basic recommendations (use soon, low stock, simple meal/shopping suggestions)
- Photo intake pipeline with review-before-commit

## Stack

- Frontend: Next.js 15 + React + TypeScript + Tailwind CSS
- Backend: Next.js App Router route handlers
- Database: PostgreSQL via Prisma
- Auth: NextAuth/Auth.js email magic link or dev stub for local MVP
- AI/chat: server-side intent parsing with pluggable LLM provider interface
- Photo parsing: staged pipeline with OCR/CV adapter + human review gate

## Project layout

- `docs/technical-design.md` — implementation plan
- `app/` — Next.js app routes and API handlers
- `components/` — reusable UI
- `lib/` — domain logic, chat pipeline, recommendation engine, photo pipeline
- `prisma/` — schema and seed
- `types/` — shared TS types

## MVP phases

1. Technical design
2. Project scaffold
3. Inventory CRUD + browser
4. Chat pipeline for core intents
5. Recommendations
6. Photo intake review flow

## Notes

This scaffold optimizes for a real product loop, not fake AI wizardry.
Photo-derived updates always go through review before inventory writes.
