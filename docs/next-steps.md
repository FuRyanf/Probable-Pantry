# Immediate Next Steps

## Once exec works

Run in `/Users/ryanfu/.openclaw/workspace-ryan-coder/pantry-mvp`:

1. `npm install`
2. `cp .env.example .env`
3. provision postgres or point `DATABASE_URL` at an existing db
4. `npm run prisma:generate`
5. `npm run prisma:migrate -- --name init`
6. `npm run prisma:seed`
7. `npm run dev`

## First break/fix pass likely needed

- verify Next.js route handler param typing
- verify Prisma enum/string compatibility in TS
- verify seed upsert strategy on household id
- verify `next-auth` beta version compatibility or remove until auth is wired
- add redirect after demo photo seed POST
- make client-side inventory add refresh automatically
- add item edit UI
- add chat clarification for ambiguous consume/remove actions

## Product follow-ups

- real auth and household membership
- real photo upload/storage
- better recommendation scoring
- item merge suggestions instead of blind duplicate creation
- event history screen
