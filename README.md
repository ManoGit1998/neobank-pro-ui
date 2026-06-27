# NeoBank Pro — Frontend

A React 18 + Vite frontend for the NeoBank Pro banking microservices platform. Talks exclusively to the **API Gateway on port 8080** — the frontend never speaks to an individual microservice directly, mirroring how a real banking client would be deployed.

## Quick Start

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Copy and configure env (defaults point to the gateway at localhost:8080)
cp .env.example .env

# 3. Start the backend stack first (from the repo root)
#    docker compose up --build
#    (wait until all services report healthy — takes ~3 min on first boot)

# 4. Run the frontend
npm run dev
```

App runs at **http://localhost:3000**.

## Pages & Features

| Page | Route | Role | What it demos |
|---|---|---|---|
| Login | `/login` | Public | JWT login, access + refresh token storage |
| Register | `/register` | Public | Account creation, client-side password validation |
| Dashboard | `/dashboard` | All | Account list + balances, create new account modal |
| Account Detail | `/accounts/:id` | Owner, Manager, Admin | Single account view |
| Transfer | `/transfer` | Customer | Fund transfer with **client-side idempotency key generation** |
| Transaction History | `/transactions` | Customer | Paginated history |
| Loans | `/loans` | Customer | Apply (live EMI preview), track applications, disburse approved loans |
| Review Loans | `/admin/loans` | Manager, Admin | Approve / reject with reason, state-machine enforcement |
| All Accounts | `/admin/accounts` | Manager, Admin | Browse all accounts, freeze / activate |

## Key Frontend Patterns

**Idempotency key:** generated with `crypto.randomUUID()` the moment the Transfer form is opened, NOT inside the submit handler. This means re-clicking "Send" or an automatic browser retry after a network timeout sends the same key both times — exactly the protection Transaction Service's README describes. A new key is only generated when the form is reset for a genuinely new transfer.

**Transparent token refresh:** the Axios interceptor in `api/client.js` catches any `401` response (access token expired — 15-min lifetime), silently calls `/auth/refresh`, and replays the original failed request with the new token. The user never sees a "session expired" error mid-flow. Concurrent requests queued while a refresh is in flight get replayed too (see the `pendingQueue` pattern in the client).

**Role-based routing:** `RoleGuard` wraps manager/admin routes — a `CUSTOMER` role navigates to `/dashboard` instead. This is a UX convenience; the real enforcement is always server-side: every API call carries the JWT and gets re-verified by the gateway.

**EMI preview:** `Loans.jsx` re-implements the reducing-balance EMI formula client-side for instant `0-latency` feedback as the user types amounts and tenures. The number shown is clearly labelled "Estimated" — the authoritative EMI baked into the submitted loan application comes from `EmiCalculator.java` on the backend.

**No Redux:** state is kept intentionally simple — `AuthContext` for auth state, local `useState` per page for data. A real production app would add React Query (or TanStack Query) for data fetching with caching, but avoiding it here keeps the code easier to read during an interview walkthrough without sacrificing any of the architectural points.

## Tech Stack

- React 18 (hooks-only, no class components)
- Vite 5 (dev server + build)
- React Router v6 (nested routes, outlet pattern)
- Axios (interceptors for auth + auto-refresh)
- Zero CSS frameworks — single handwritten `styles.css` with CSS custom properties, `Inter` + `Source Serif 4`

## Build for Production

```bash
npm run build
# Outputs to dist/ — can be served from nginx or any static host.
# Point VITE_API_BASE_URL at your deployed API Gateway.
```

## Adding Tablar Icons (Optional)

The sidebar and a few icons use [Tabler Icons](https://tabler.io/icons) class names (`ti ti-*`). The icon font isn't included in `package.json` to keep the bundle light in this project. To enable them:

```bash
npm install @tabler/icons-webfont
```

Then add to `main.jsx`:

```js
import '@tabler/icons-webfont/tabler-icons.min.css';
```

Or you can swap the `<i className="ti ti-*">` elements for any icon library you prefer (Heroicons, Lucide, etc.) — no logic depends on them, they're purely decorative.
