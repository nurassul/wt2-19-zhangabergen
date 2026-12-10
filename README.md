# Net Salary Calculator (Assignment 1)

* **Variant:** 19 — Job Board and Internships
* **Student:** Zhangabergen Nurassyl (`SE-2521`)
* **Student ID:** `254758`

A plain Node.js web service (built with the built-in `node:http` module, without Express or external dependencies) that calculates monthly net salary, validates form and query inputs, and persists calculation history in `data/history.json`.

## Calculation Rules

All rates are configured in `config.js`:

* **Pension contribution:** `10%` of gross salary
* **Medical insurance:** `2%` of gross salary
* **Standard deduction:** `10 000 KZT`
* **Taxable income:** `max(0, gross - pension - medical - standardDeduction)`
* **Income tax:** `10%` of taxable income
* **Net salary:** `gross - pension - medical - incomeTax`

## How to Run

No runtime dependencies are required.

```bash
# Start the server (default port 3000, or set PORT)
npm start

# Start in watch mode
npm run dev

# Run unit tests
npm test
```

Open `http://localhost:3000` in your browser.

## Project Structure

```text
.
├── config.js               # Tax rates and standard deduction
├── server.js               # HTTP server, routing table, request logging, error handling
├── lib/
│   ├── calculator.js       # Pure salary calculation function
│   ├── validate.js         # Server-side input validation
│   ├── storage.js          # Async JSON history persistence with write queue
│   └── http-utils.js       # Body reading, query parsing, HTML/JSON helpers
├── public/
│   ├── index.html          # Salary calculator form
│   ├── result.html         # Calculation result page
│   ├── about.html          # Project & author info
│   └── style.css           # Responsive styles
├── data/
│   └── history.json        # Stored calculation records
└── tests/
    └── calculator.test.js  # Unit tests (node:test)
```

## Endpoints

| Method | Path | Input | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | — | `200` HTML form | — |
| `GET` | `/style.css` | — | `200` CSS stylesheet | — |
| `POST` | `/calculate` | Form body (`grossSalary`) | `200` HTML result page | `400` HTML form with errors and entered value; `413` if body > 10 KB |
| `GET` | `/api/calculate` | Query `?grossSalary=` | `200` JSON `{ input, result, calculatedAt }` | `400` JSON `{ error: "ValidationError", details }` |
| `GET` | `/api/history` | Query `?limit=` (`1–100`, default `20`) | `200` JSON array (newest first) | `400` JSON `{ error: "ValidationError", details }` |
| `DELETE` | `/api/history` | — | `204` empty body | — |
| `GET` | `/about` | — | `200` HTML author & variant info | — |
| Any | Unknown path | — | — | `404` HTML page (or JSON for `/api/*`) |
| Wrong method | Known path | — | — | `405` with `Allow` header |

### Example API Request

```bash
curl "http://localhost:3000/api/calculate?grossSalary=100000"
```

```json
{
  "input": { "grossSalary": 100000 },
  "result": {
    "pension": 10000,
    "medical": 2000,
    "taxBase": 78000,
    "incomeTax": 7800,
    "netSalary": 80200
  },
  "calculatedAt": "2026-12-10T13:30:00.000Z"
}
```

## Screenshots

*Add your screenshots before submission:*

* **Form page (`GET /`):** `<!-- ![Form](./screenshots/form.png) -->`
* **Result page (`POST /calculate`):** `<!-- ![Result](./screenshots/result.png) -->`
* **Validation error page (`400`):** `<!-- ![Validation Error](./screenshots/error-400.png) -->`
* **Postman (`GET /api/calculate`):** `<!-- ![Postman](./screenshots/postman.png) -->`
