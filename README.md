# Full Stack Engineer Screener - Usage API

This is a mock usage-based API platform built with **Node.js**, **Express**, **TypeScript**, and **Prisma/SQLite**. It simulates deployment lifecycle, request tracking, rate limiting, and mock billing logic.

## 1. Setup & run instructions

Prerequisites: Node.js (v18+ recommended).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Set up the SQLite database and generate Prisma types:
   ```bash
   npx prisma db push
   npx prisma generate
   ```
3. Build the application (TypeScript compile):
   ```bash
   npm run build
   ```
4. Start the server (runs on port 3000):
   ```bash
   npm start
   ```

You can run the integration tests using Jest:
```bash
npm test
```

## Troubleshooting (IMPORTANT)

If tests fail due to TypeScript or Jest caching issues:

### Clear Jest cache
```bash
npx jest --clearCache
```

### Remove build artifacts
```bash
rm -rf dist
```

### Reinstall dependencies (if needed)
```bash
rm -rf node_modules package-lock.json
npm install
```

### Re-generate Prisma client
```bash
npx prisma generate
```

## 2. Data model
The application uses SQLite via Prisma ORM for simplicity and ease of portability.

**Models:**
- `Deployment`: Represents a customer deployment. State transitions (`provisioning` -> `ready` -> `terminated`) are maintained here.
- `UsageEvent`: Records every successful completion prompt. Maintains references to the API key, model type, input/output tokens, and timestamp. It includes a foreign key on the `deployment_id` for relational mapping.

I chose this schema because it separates stateful infrastructure concepts (Deployments) from high-volume immutable log/ledger concepts (Usage Events). This maps perfectly to robust multi-tenancy rules and allows fast aggregations using simple indexed columns (`api_key` and `timestamp`). 

## 3. How to scale the metering pipeline to 10,000 requests/second
If scaling to 10k req/s, SQLite and simple `INSERT` statements are not sufficient due to high lock contention and disk I/O bottlenecks. I would evolve the architecture as follows:

1. **Decouple metering from the hot path:** Instead of inserting `UsageEvent` synchronously during the API response, log the usage payload to an in-memory queue or buffer (like Redis Streams, Apache Kafka, or AWS Kinesis).
2. **Asynchronous Batching/Workers:** Background workers would consume from the queue and batch-insert raw records into a time-series database optimized for high write performance and aggregations (e.g. ClickHouse, Snowflake, or TimescaleDB).
3. **Rollup tables:** Calculate running usage aggregates every minute/hour to power the `/usage` endpoint fast without querying millions of rows.
4. **Rate Limiting:** Move the in-memory rate limiter to Redis to maintain distributed state across horizontally scaled API servers.

## 4. What you would do differently with more time
- Centralized custom error mapping to make error handling fully uniform.
- Use a robust caching layer (e.g. Redis) instead of querying DB for every rate limit or API key verification.
- Provide comprehensive E2E testing using testcontainers or isolated mock environments instead of memory cleaning in `beforeAll`.
- Improve the mock provisioning architecture. Currently, it just runs a naive `setTimeout`. In reality, it should dispatch jobs to an async worker service like Temporal or BullMQ for resilient execution.

## 5. Trade-offs made
- In-memory `Map` is used for rate limiting. This fails in a distributed cluster setup but keeps the screener submission dependencies minimal without needing Redis.
- Re-querying the database extensively in the middleware vs eager caching. Kept simplistic for time constraints, though not horizontally scalable.
- The 10-second wait on deployment provisioning is simulated directly via Node timeout natively, which won't persist across server reboots.

## 6. AI assistance
AI assistance was utilized for scaffolding the standard Express architecture (controller-service-router patterns), generating mock implementations using Zod for payload validation, configuring the Prisma setup/syntax, drafting configuration files (Jest, TypeScript), and writing test outlines securely.
