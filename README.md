# SpendWise — Personal Expense & Budget Tracker (INR)

A clean, full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application for tracking personal income and expenses in **Indian Rupees (₹)**, categorizing spending, setting monthly budgets with automatic warning alerts, and reviewing monthly financial summaries.

![SpendWise Dashboard](docs/screenshots/dashboard.png)

---

## Problem Statement & Features

People frequently track everyday spending across scattered notes or memory, making it difficult to understand where money goes each month or notice when spending approaches a limit. **SpendWise** solves this with a focused, classic ledger interface.

### Core Features
- **Full Transaction CRUD:** Add, view, edit, and delete income or expense entries (`title`, `amount`, `type`, `category`, `date`, `notes`) with delete confirmation.
- **INR Formatting:** All monetary values formatted with the Indian numbering system (`en-IN`, e.g., `₹1,00,000`, `₹37,759`).
- **Search & Multi-Filter Ledger:** Debounced search (title/notes, regex-escaped on the server), type toggle (`All` / `Income` / `Expense`), category dropdown, and month switcher (`< December 2026 >`).
- **Monthly Budget & Alerts:** Set or edit a monthly spending limit in INR with automatic progress bar states:
  - **On Track** (`< 80%`)
  - **Near Limit** (`80% – 99%`)
  - **Exceeded** (`≥ 100%`)
- **Monthly Summary & Category Breakdown:** Real-time MongoDB aggregation for **Total Income**, **Total Expenses**, **Net Balance**, and expense share by category.
- **Validation & Error Handling:** Matching client-side and server-side (Zod + Mongoose) validation, centralized Express error middleware, plus explicit loading, error, empty, and toast success states in the UI.

---

## Tech Stack & Architecture

- **Frontend:** React 18, Vite 6, Lucide Icons, custom CSS design system (`Playfair Display` + `Inter`, subtle animations with `prefers-reduced-motion` support)
- **Backend:** Node.js, Express 4, Zod (request validation), CORS, dotenv
- **Database:** MongoDB with Mongoose 8 (indexes on `{ date: -1 }` and `{ type: 1, category: 1 }`)
- **Testing:** Vitest, Supertest, `mongodb-memory-server`

```mermaid
flowchart LR
    UI["React + Vite Frontend (client/)"] -->|"/api/* (Vite proxy / VITE_API_URL)"| API["Express.js REST API (server/)"]
    API --> MW["Validation (Zod) & Error Middleware"]
    MW --> CTRL["Controllers (Transactions & Budgets)"]
    CTRL --> DB["MongoDB (Mongoose Models)"]
```

### Project Structure

```text
spendwise-expense-tracker/
├── client/
│   ├── src/
│   │   ├── api/client.js          # Centralized fetch wrapper
│   │   ├── components/            # Navbar, SummaryCards, BudgetCard, CategoryBreakdown,
│   │   │                          # TransactionFilters, TransactionList, Modals, Toast
│   │   ├── utils/format.js        # INR formatting, date/month helpers, category colors
│   │   ├── App.jsx                # Dashboard state & data coordination
│   │   ├── index.css              # Classic design tokens, layout & animations
│   │   └── main.jsx
│   ├── .env.example
│   ├── vite.config.js             # /api proxy to http://127.0.0.1:5000
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/db.js           # Mongoose connect/disconnect helpers
│   │   ├── models/                # Transaction.js, Budget.js
│   │   ├── controllers/           # transactionController.js, budgetController.js
│   │   ├── routes/                # transactionRoutes.js, budgetRoutes.js
│   │   ├── middleware/            # validate.js (Zod), errorHandler.js (404 + global)
│   │   ├── utils/helpers.js       # Constants, UTC month range, escapeRegex, budget math
│   │   ├── app.js                 # Express app factory (exported for Supertest)
│   │   └── server.js              # Entry point with graceful shutdown
│   ├── tests/api.test.js          # 12 integration tests (Vitest + Supertest)
│   ├── .env.example
│   └── package.json
├── docs/screenshots/dashboard.png
└── README.md
```

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check (`status`, `currency: INR`) |
| `GET` | `/api/meta` | Returns supported currency symbol and categories |
| `GET` | `/api/transactions` | List entries (`?month=YYYY-MM&type=&category=&search=`) |
| `POST` | `/api/transactions` | Create a new transaction |
| `GET` | `/api/transactions/:id` | Fetch a single transaction by ObjectId |
| `PUT` | `/api/transactions/:id` | Update one or more fields of a transaction |
| `DELETE` | `/api/transactions/:id` | Delete a transaction |
| `GET` | `/api/transactions/summary?month=YYYY-MM` | Aggregated income, expense, net balance & category breakdown |
| `GET` | `/api/budgets/:month` | Get budget limit, spent total, remaining, `%` used & alert status |
| `PUT` | `/api/budgets/:month` | Create or update the monthly budget limit |

---

## Installation & Execution

### Prerequisites
- Node.js 18+ (tested on Node 22)
- MongoDB running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI

### 1. Clone the repository
```bash
git clone https://github.com/MeAyushSingh/spendwise-expense-tracker.git
cd spendwise-expense-tracker
```

### 2. Configure & start the backend
```bash
cd server
npm install
cp .env.example .env
# Edit .env and set MONGO_URI to your MongoDB Atlas or local MongoDB URI
npm run dev
```
The API starts at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 3. Configure & start the frontend
Open a second terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` to `http://127.0.0.1:5000` in development and preview modes (or set `VITE_API_URL` in `client/.env` for separated deployments).

---

## Testing & Verification

### Automated Backend Tests
The test suite uses **Vitest**, **Supertest**, and **`mongodb-memory-server`** so no external database is required to run tests:
```bash
cd server
npm test
```

**Verified result:** `12 passed (12)` across `server/tests/api.test.js`:
- Health check (`/api/health`) and `404` JSON fallback for unknown routes
- Full transaction CRUD lifecycle (`POST` → `GET` → `PUT` → `DELETE` → `404` after delete)
- `400` validation errors for bad payloads, malformed `ObjectId`, and empty update bodies
- Query filtering by `month`, `type`, `category`, and regex-escaped `search` (e.g., `(Indiranagar)`)
- Accurate monthly aggregation summary (`/api/transactions/summary`) and invalid month rejection (`2026-13`)
- Budget `unset`, `safe` (`60%`), `warning` (`90%`), and `exceeded` (`120%`) alert thresholds

### Frontend Build & Browser Check
- `npm run build` in `client/` completed cleanly with Vite 6.
- Browser inspection caught a missing favicon (`404 /favicon.ico`) and cross-origin preflight behavior during preview; fixed by adding an inline SVG `₹` favicon in `client/index.html` and a same-origin `/api` proxy in `client/vite.config.js`.
- Verified **0 console errors** and no layout overlap/clipping on the populated December 2026 dashboard screenshot above.

### Known Limitations
- **Single-user / no authentication:** Designed as a focused MVP without login/signup or per-user data isolation.
- **Single currency:** Supports **INR (`₹`)** only (no multi-currency conversion).
- **No recurring entries or CSV export:** Transactions are added manually one at a time.
- **No rate limiting:** Not yet hardened with `express-rate-limit` for public production traffic.

---

## Code0 VS Code Extension Usage Experience

> **Before submitting:** Open this repository in VS Code with the [Code0 (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) extension installed, sign in, index the repository, perform **3–5 real activities** below, and replace each placeholder with your actual observations and verified outcomes.

*(Note: Code0 was not executed inside the remote cloud build environment, so no Code0 usage claims have been fabricated here.)*

### Activity 1 — Repository Indexing & Architecture Walkthrough
- **How Code0 helped:** _[Describe using Code0's Graph / Functions view to map `client/src/api/client.js` → `server/src/routes/` → `server/src/controllers/` → `server/src/models/`.]_
- **What I independently verified:** _[e.g., Confirmed `/summary` route is mounted before `/:id` in `server/src/routes/transactionRoutes.js`.]_
- **Final outcome:** _[Record your takeaway or change made.]_

### Activity 2 — Validation & Error-Handling Review
- **How Code0 helped:** _[Describe asking Code0 Chat to review edge cases in `server/src/middleware/validate.js` and `server/src/middleware/errorHandler.js`.]_
- **What I independently verified:** _[e.g., Tested invalid ObjectIds, negative amounts, and malformed JSON via `npm test`.]_
- **Final outcome:** _[Record any improvement or confirmation.]_

### Activity 3 — Monthly Summary & Budget Alert Verification
- **How Code0 helped:** _[Describe tracing `getMonthlySummary` and `upsertBudget` in `server/src/controllers/` using Code0.]_
- **What I independently verified:** _[e.g., Checked 80% warning and 100% exceeded threshold calculations in `server/src/utils/helpers.js` against test assertions.]_
- **Final outcome:** _[Record your verified result.]_

### Activity 4 — Frontend Modal & Filter State Review
- **How Code0 helped:** _[Describe asking Code0 to inspect `client/src/App.jsx` and `client/src/components/TransactionModal.jsx` for state reset and validation edge cases.]_
- **What I independently verified:** _[e.g., Verified create/edit/delete flows and debounced search in the browser Network tab.]_
- **Final outcome:** _[Record any fix or confirmation.]_

### Activity 5 — Setup & README Cross-Check
- **How Code0 helped:** _[Describe using Code0 to verify README commands, ports, and env variable names against `client/package.json`, `server/package.json`, and `.env.example` files.]_
- **What I independently verified:** _[e.g., Ran `npm run dev` / `npm test` locally from a fresh shell following the README steps.]_
- **Final outcome:** _[Record the final check result.]_
