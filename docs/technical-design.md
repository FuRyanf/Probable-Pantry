# Pantry App MVP — Technical Design

## 1. Recommendation first

Build a chat-first pantry app as a single Next.js product with:

- structured inventory screens
- conversational inventory updates
- recommendation outputs based on pantry state
- photo ingestion with explicit review before commit

Do **not** overbuild normalization, recipe intelligence, or autonomous writes in v1.

---

## 2. Chosen stack

### Frontend
- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Server Components for read-heavy pages
- Client Components where interaction matters (chat composer, candidate review, forms)

### Backend
- Next.js route handlers under `app/api/*`
- Domain services in `lib/*`
- Zod for request validation

### Data
- PostgreSQL
- Prisma ORM

### Auth
- Auth.js / NextAuth
- MVP local mode can use a stubbed dev household session if auth setup is not ready yet

### AI / chat
- Provider-agnostic interface for intent extraction and response generation
- Start with deterministic parsing + simple LLM classification fallback
- Keep inventory mutation logic in application code, not in prompt strings

### Photo intake
- Upload image
- Store upload metadata
- Run parse pipeline into candidate items
- Present candidate review UI
- User confirms selected candidates
- Only then write inventory changes

---

## 3. Product model

The core product loop is:

1. household has pantry state
2. user adds/updates/removes inventory through UI or chat
3. app derives actionable outputs:
   - use soon
   - low stock
   - simple meal ideas
   - shopping suggestions
4. user can ingest photos to accelerate capture
5. all inputs converge on one inventory model

This must feel like one app, not separate demos.

---

## 4. Data schema

## Core entities

### User
- `id`
- `email`
- `name`
- timestamps

### Household
- `id`
- `name`
- timestamps

### HouseholdMember
- `id`
- `householdId`
- `userId`
- `role` (`owner`, `member`)

### PantryItem
- `id`
- `householdId`
- `canonicalName` — normalized display grouping key, e.g. `milk`
- `displayName` — user-facing, e.g. `oat milk`
- `category` — e.g. dairy-alt, produce, canned, spice
- `quantityValue` — numeric nullable
- `quantityUnit` — nullable string, e.g. `count`, `oz`, `lb`, `bottle`
- `packCount` — nullable integer
- `location` — pantry, fridge, freezer
- `status` — active, consumed, discarded
- `lowStockThreshold` — nullable numeric
- `expiresAt` — nullable datetime
- `notes` — nullable text
- `source` — manual, chat, photo
- timestamps

### PantryItemEvent
Append-only history for UX and debugging.
- `id`
- `householdId`
- `pantryItemId`
- `eventType` — created, updated, consumed, removed, photo_confirmed
- `deltaJson`
- `source` — ui, chat, photo
- `actorUserId`
- timestamps

### ChatMessage
- `id`
- `householdId`
- `userId`
- `role` — user, assistant, system
- `content`
- `intent` — nullable
- `parsedActionJson` — nullable
- timestamps

### PhotoUpload
- `id`
- `householdId`
- `uploadedByUserId`
- `storageKey`
- `originalFilename`
- `status` — uploaded, parsed, review_ready, confirmed, failed
- timestamps

### PhotoCandidate
- `id`
- `photoUploadId`
- `householdId`
- `candidateName`
- `canonicalName`
- `quantityValue`
- `quantityUnit`
- `location`
- `confidence`
- `rawJson`
- `reviewStatus` — pending, accepted, rejected, edited
- timestamps

### SuggestionSnapshot
Optional cache table for later. Not required in first pass.

---

## 5. Normalization strategy

v1 normalization should be practical, not academic.

Rules:
- lowercase for matching
- trim punctuation/plurals where obvious
- lightweight alias table (`garbanzo beans` -> `chickpeas`)
- preserve user-facing display name separately
- do not force a global unit system in v1
- support editable quantities and notes

Dedupe strategy:
- same household
- same canonical name
- same location
- similar unit shape
- merge only when confidence is high or user explicitly confirms

---

## 6. Routes and screens

## App routes

### `/`
Dashboard overview:
- low stock
- expiring soon
- quick suggestions
- recent activity

### `/inventory`
Inventory browser:
- search
- filters by location/category
- add item
- edit item
- consume/remove item

### `/chat`
Chat-first interface:
- message thread
- quick examples
- assistant responses
- action confirmations when needed

### `/photos`
Photo intake:
- upload area
- list of recent uploads and statuses
- review queue

### `/photos/[id]/review`
Candidate review screen:
- image preview
- parsed candidate rows
- edit/accept/reject
- confirm into inventory

## API routes

### Inventory
- `GET /api/inventory`
- `POST /api/inventory`
- `PATCH /api/inventory/:id`
- `DELETE /api/inventory/:id`
- `POST /api/inventory/:id/consume`

### Chat
- `POST /api/chat`
- `GET /api/chat/messages`

### Recommendations
- `GET /api/recommendations`

### Photos
- `POST /api/photos/upload`
- `POST /api/photos/:id/parse`
- `GET /api/photos/:id/candidates`
- `POST /api/photos/:id/confirm`

### Auth
- standard Auth.js routes

---

## 7. Chat architecture

The chat layer should feel flexible, but writes must remain deterministic.

## Pipeline

1. receive user message
2. save user chat message
3. parse intent using:
   - rules first for common verbs
   - optional LLM fallback for ambiguous input
4. produce a structured action plan
5. if confidence is high and action is safe, execute domain mutation
6. if ambiguous, return clarification question
7. save assistant message and structured metadata

## Core intents for phase 2
- add item
- update quantity
- mark consumed / remove
- list inventory subset
- ask low stock
- ask expiring soon
- ask for meal suggestion
- ask for shopping suggestion

## Example actions
- “add 2 cans of chickpeas”
- “we opened the oat milk”
- “remove the old spinach”
- “what am I low on?”
- “what can I make with what I have?”

## Safety rules
- never do destructive bulk actions from vague commands
- ask when multiple candidate items match
- show concise confirmation after writes
- keep event history for every mutation

---

## 8. Recommendation strategy

v1 recommendations should be useful and cheap.

## Use soon
Score based on:
- expires soon
- already opened / short shelf-life category
- stale age signal if available

## Low stock
Flag items when:
- quantity below threshold
- user explicitly marked low
- heuristic categories likely low when quantity small (`1 egg`, `0.2 lb spinach`, etc.)

## Meal suggestions
Keep this pantry-driven, not recipe-site cosplay.

Approach:
- use simple ingredient templates
- identify available staples + complements
- output a few practical ideas like:
  - chickpea salad wraps
  - pasta with tomatoes and garlic
  - fried rice with eggs and frozen veg
- mention missing optional ingredients

## Shopping suggestions
Derive from:
- low stock items
- gaps needed to unlock 1–2 meal templates
- common complements for expiring items

---

## 9. Photo ingestion architecture

v1 flow:

1. upload photo
2. create `PhotoUpload`
3. run parse pipeline
4. produce `PhotoCandidate[]`
5. route user to review UI
6. user accepts/edits/rejects candidates
7. confirm selected candidates into inventory
8. write event history linking back to photo source

## Parse pipeline stages

### Stage A: image intake
- validate file type/size
- persist image reference

### Stage B: extraction
Start simple. One of:
- OCR on labels/receipt-like text
- vision model prompt for visible grocery items
- hybrid output into normalized candidate schema

### Stage C: normalization
- canonicalize candidate names
- infer units if obvious
- assign confidence

### Stage D: review
- editable candidate table
- accept/reject each row

### Stage E: commit
- create or merge pantry items
- log `photo_confirmed` events

## Constraint
No automatic inventory writes directly from photo parse.
That would be fake-smart and annoying.

---

## 10. Risks and simplifications

## Risks
1. LLM chat parsing can hallucinate quantities or actions
2. photo extraction confidence will be noisy
3. unit normalization can explode in scope
4. dedupe can accidentally merge distinct products
5. auth/storage setup can slow down iteration

## Simplifications for MVP
1. single-household happy path first
2. local/dev auth fallback if needed
3. store images locally or via simple object storage abstraction
4. use lightweight name normalization and editable quantities
5. use template-based recommendation engine before fancy AI

---

## 11. Phase plan

## Phase 1 — Inventory
Deliver:
- pantry item schema
- CRUD APIs
- inventory screens
- history logging

Success:
- user can add/update/remove/query items reliably

## Phase 2 — Chat
Deliver:
- chat UI
- intent parser
- inventory action execution
- clarification handling

Success:
- user can add/update/remove/query items via chat reliably

## Phase 3 — Recommendations
Deliver:
- use soon
- low stock
- basic meal/shopping suggestions

Success:
- inventory state produces useful actionable outputs

## Phase 4 — Photo intake
Deliver:
- upload flow
- parse pipeline
- candidate review UI
- confirm into inventory

Success:
- user can upload a photo and convert it into reviewable inventory updates

## Phase 5 — Polish
Deliver:
- dedupe improvements
- normalization improvements
- better ambiguity handling
- event history UX
- empty states and onboarding

---

## 12. Initial implementation order

1. technical design doc
2. project skeleton
3. inventory CRUD and inventory browser
4. chat pipeline for core intents
5. recommendation endpoints + UI
6. photo intake review flow

---

## 13. Definition of done for MVP

A user can:
- create an account / access their household
- add pantry items manually
- update items through chat
- remove or consume items through chat
- browse and edit inventory in UI
- ask what is low or expiring
- get basic meal/shopping suggestions
- upload a photo and review parsed candidate items
- confirm selected photo-derived items into inventory

And it feels like one coherent product.

---

## 14. Build notes for scaffold

To move fast without making a mess:
- define domain types up front
- isolate DB access behind thin service functions
- keep chat mutation execution in typed server functions
- make recommendation logic deterministic first
- treat photo parsing as an adapter boundary
