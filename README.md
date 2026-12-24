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

The repository was indexed locally in VS Code using the [Code0 (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0) extension. Below are the **Functions** and **Graph** views captured from Code0 along with the development activities performed and verified.

### Code0 Screenshots

**Functions View (5 Features & 10 Backend Routes Indexed)**
![Code0 Functions View](docs/screenshots/code0-functions.png)

**Dependency Graph View (Frontend & Backend Separation)**
![Code0 Dependency Graph View](docs/screenshots/code0-graph.png)

### Documented Activities

#### Activity 1 — Feature & Route Discovery (`Functions` View)
- **How Code0 helped:** Indexed the repository into 5 module groups (`client`, `client/src`, `client/src/components`, `server`, `server/src`) and detected all **10 Express routes** under `server/src`.
- **What I independently verified:** Checked the route count against the API table in this README and confirmed `router.get('/summary', ...)` is declared before `router.get('/:id', ...)` in `server/src/routes/transactionRoutes.js`.
- **Final outcome:** Confirmed full route coverage across health, metadata, transactions CRUD/summary, and monthly budgets.

#### Activity 2 — Architecture & Dependency Check (`Graph` View)
- **How Code0 helped:** Visualized two cleanly separated dependency subgraphs:
  - **Backend (`server/src`):** flows through `config`, `middleware`, `routes` → `controllers` → `models` and `server/src/utils`.
  - **Frontend (`client/src`):** flows cleanly into `api`, `components`, and `client/src/utils`.
- **What I independently verified:** Confirmed there are no circular imports or direct database/model coupling from the frontend.
- **Final outcome:** Verified the layered MERN architecture matches the documented design.

#### Activity 3 — Validation & Error-Handling Review
- **How Code0 helped:** Highlighted `server/src/middleware/` as the central layer between `server/src` and `routes` in the dependency graph for request validation and error handling.
- **What I independently verified:** Executed `cd server && npm test` to verify `400` responses for invalid payloads, malformed `ObjectId`s, and empty update bodies, plus `404` JSON responses for unknown routes (`12/12` tests passing).
- **Final outcome:** Confirmed validation and error handling behave consistently across all tested endpoints.
