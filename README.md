# Full Stack Wallet Application

A simple full-stack wallet application built as part of the Drip Capital Software Development Engineer assessment.

The application allows users to credit and debit a wallet, view the current balance, and track transaction history while ensuring that the wallet never has a negative balance.

**Live Demo:** [https://fullstack-wallet-application-ma12.vercel.app/](https://fullstack-wallet-application-ma12.vercel.app/)

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend/API:** Next.js App Router Route Handlers
- **Database:** SQLite
- **ORM:** Drizzle ORM
- **Validation:** Zod
- **Testing:** Vitest

## Features

- Credit a wallet with a specified amount.
- Debit a wallet while preventing insufficient-balance transactions.
- View the current wallet balance.
- View transaction history.
- View total credited and debited amounts.
- Validate transaction amounts.
- Maintain balance and transaction records consistently.

## Project Structure

```text
app/
  api/
    wallet/
      balance/route.ts
      transactions/route.ts
      operations/route.ts
  page.tsx

db/
  index.ts
  schema.ts

lib/
  wallet-service.ts
  wallet-service.test.ts

drizzle/
  # Database migration files

drizzle.config.ts
vitest.config.ts
```

## Database Design

The application uses two relational tables.

### wallets

| Column | Description |
|---|---|
| id | Primary key |
| balance | Current wallet balance in paise |
| created_at | Wallet creation timestamp |

### transactions

| Column | Description |
|---|---|
| id | Primary key |
| wallet_id | Foreign key referencing wallets |
| type | Credit or debit |
| amount | Transaction amount in paise |
| created_at | Transaction timestamp |

All monetary values are stored as integer paise to avoid floating-point precision issues.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/wallet/balance` | Retrieve wallet balance |
| GET | `/api/wallet/transactions` | Retrieve transaction history |
| POST | `/api/wallet/operations` | Credit or debit the wallet |

### Create a transaction

**Request:**

```json
{
  "type": "credit",
  "amount": 10000
}
```

The amount is specified in paise. For example, `10000` represents ₹100.

Supported transaction types are `credit` and `debit`.

## Business Logic and Data Integrity

- Transaction amounts must be positive integers.
- Debit operations are conditional on the wallet having sufficient funds.
- The balance update and transaction record insertion happen inside a single database transaction.
- If a debit fails, the balance remains unchanged and no transaction record is created.
- Conditional database updates help prevent concurrent debit operations from spending the same available balance.

## Running Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Generate and apply database migrations

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Running Tests

Run the automated wallet service tests:

```bash
npm test
```

The test suite currently covers:

- Successful wallet credit.
- Successful wallet debit.
- Insufficient-balance rejection without modifying the balance or transaction history.

## Design Decisions

- **SQLite:** Chosen for a lightweight relational database with minimal setup.
- **Integer monetary values:** Amounts are stored in paise to avoid floating-point arithmetic errors.
- **Service layer:** Business logic is separated from API route handlers.
- **Database transactions:** Balance changes and transaction records are committed or rolled back together.
- **Zod validation:** Incoming transaction requests are validated before processing.

## Scope and Limitations

This assessment implementation uses a single default wallet and does not include authentication or multi-user account management. It is intended as a demonstration of full-stack development, API design, relational data modeling, and transaction integrity.
