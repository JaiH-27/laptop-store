# Laptop Product Manager

Next.js + PocketBase product management app with a Redis-cached homepage, two delivery optimisations, Jest tests and an admin stats page with two chart libraries.

## Pages
| Route | Page |
|---|---|
| `/` | Home - text loaded from Redis |
| `/products` | List all products (with delete) |
| `/products/add` | Add product form |
| `/products/[id]` | Single product |
| `/products/[id]/edit` | Update product |
| `/admin` | Stock by brand - bar chart (Chart.js) + line chart (Recharts) |

API routes are in `app/api/` (`getAll`, `getProduct`, `addProduct`, `updateProduct`, `deleteProduct`).

## Setup

1. Install packages
   ```bash
   npm install
   ```
2. Download PocketBase from https://pocketbase.io/docs/ and put the `pocketbase` file in the project root, then:
   ```bash
   ./pocketbase superuser upsert you@example.com YourPassword123
   ./pocketbase serve
   ```
3. Create a free Redis database at https://redis.io (Redis Cloud) and copy its connection URL.
4. Copy `.env.example` to `.env.local` and fill in the PocketBase superuser login and `REDIS_URL`.
5. Create the `products` collection and add the 10 laptops:
   ```bash
   npm run seed
   ```
6. Run the app
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Tests
```bash
npm test
npm run test:coverage
npm run test:integration   # needs PocketBase running + .env.local
```
Test plan: `tests/TEST_PLAN.md`
