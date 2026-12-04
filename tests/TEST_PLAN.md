# Test Plan - Laptop Product Manager

## 1. Purpose
Check that every page and API route of the app works correctly, handles bad input safely, and that product data is really saved in PocketBase and the homepage text is really stored in Redis.

## 2. Tools
- **Jest** - test runner and coverage report
- **React Testing Library + user-event** - renders pages and simulates a user typing/clicking
- **jsdom** - fake browser for page tests; API and integration tests run in the Node environment
- **AI model (Claude)** - used to generate the test cases (input types, edge cases, error cases), which were then reviewed and run

## 3. Approach
| Type | What it does | Files |
|---|---|---|
| Unit - pages | Render each page with a mocked `fetch`, check content, typing, submitting, errors | `home`, `productsList`, `addProduct`, `singleProduct`, `editProduct`, `admin`, `navbar`, `charts` |
| Unit - API routes | Call each route handler with a fake PocketBase, check status codes and responses | `api.test.ts` |
| Unit - logic | Validation rules, brand counting, Redis cache-aside logic | `validate.test.ts`, `homeText.test.ts`, `admin.test.tsx` |
| Integration | Uses the **real** PocketBase and Redis to check data actually exists in the database / cache | `integration.test.ts` |

Mocking is used in the unit tests so they're fast and don't depend on the database being up. The integration tests cover the "does the data exist in the database" part.

## 4. Input types tested
Every form field (brand, model, price, description) is tested with:

| Input | Example |
|---|---|
| Short | `A` |
| Long | 500 × `X` |
| Numbers only | `1234567890` |
| Normal string | `ThinkPad T14` |
| Wildcards | `*%?_` |
| Special characters | `!@#$%^&*()[]{};:'",.<>/?\|` ~ |
| SQL injection | `'; DROP TABLE products; --` |
| HTML / script | `<script>alert('x')</script>` |
| Emoji / unicode | `💻 Lāptop Ünïcødé 笔记本` |
| Whitespace only | `"     "` |

Server-side validation is tested with boundaries: empty, max length, max length + 1, negative price, non-numeric price, missing values, `null`.

## 5. Test cases per page

### Home page (`/`)
- Page exists and shows the title
- Shows intro and all feature lines
- Text comes from Redis, not hardcoded (custom Redis value is displayed)
- Shows cache status: hit / first load (saved to Redis) / Redis down fallback
- Links to products and add pages
- Redis logic: cache hit, cache miss stores default, connection error, corrupt JSON

### Products list (`/products`)
- Page exists, calls `/api/getAll`, shows loading message
- Displays all 10 laptops (4 Dell, 4 Lenovo, 2 Acer) with prices
- View/Edit links point to the right ids
- Empty database message, API error message
- Delete: calls API and reloads; cancel does nothing; delete failure shows error

### Add product (`/products/add`)
- Page exists, has all 4 fields + submit button, fields start empty
- Can type into all fields
- Submit sends POST with the data
- Redirects to the new product after saving
- Shows API validation errors / default error / network error
- Each input type above in each field (40 cases) is accepted by the form and sent unchanged
- Integration: product added through the API exists in PocketBase; weird strings stored exactly; invalid data not saved

### Single product (`/products/[id]`)
- Page exists, uses id from URL, shows all fields
- Edit and back links
- Empty description message
- Strange characters / script tags displayed as text (no XSS)
- Not-found message

### Update product (`/products/[id]/edit`)
- Page exists, form pre-filled with current data
- Change + submit sends PUT and redirects
- Validation / server / network errors shown
- Each input type in the model field sent unchanged
- Not-found message
- Integration: update changes the record in PocketBase; delete removes it

### Admin (`/admin`)
- Page exists, calls `/api/getAll`
- Correct count per brand and total
- Two charts rendered with the brand counts
- Error message on failure
- Bar chart (Chart.js) receives brand labels + counts; line chart (Recharts) renders SVG

### API routes
- `getAll`, `getProduct`, `addProduct`, `updateProduct`, `deleteProduct`: success, missing id (400), invalid JSON (400), invalid data (400), not found (404), database error (500)

## 6. Running the tests
```bash
npm test                    # all unit tests
npm run test:coverage       # unit tests + coverage report
npm run test:integration    # real PocketBase + Redis (start PocketBase first)
```

## 7. Pass criteria
All tests pass and line coverage of `app/`, `components/` and `lib/` is close to 100%. (`lib/database.ts` and `lib/redis.ts` are only connection setup, so they are covered by the integration tests instead.)
