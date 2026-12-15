# Job Board & Internships (Assignment 2 — Express 5 & MVC)

* **Variant:** 19 — Job Board and Internships
* **Main Resource:** Vacancy (`/vacancies`, stored in `data/vacancies.json`)
* **Student:** Zhangabergen Nurassyl (`SE-2521`)
* **Student ID:** `254758`

An Express 5 + EJS web application organized with MVC and layered architecture (routes, controllers, services, repository, custom middlewares). It provides server-rendered CRUD pages and read-only JSON endpoints for vacancies, while keeping the Assignment 1 Net Salary Calculator (`lib/calculator.js` and its unit tests).

## How to Run

Dependencies: `express` (5.x) and `ejs`.

```bash
# Install dependencies
npm install

# Start the server (default port 3000, or set PORT)
npm start

# Start in watch mode
npm run dev

# Run unit tests (A1 calculator tests)
npm test
```

Open `http://localhost:3000` in your browser.

## Project Structure

```text
.
├── app.js                          # Express app setup and middleware order
├── server.js                       # Entry point (calls app.listen)
├── config.js                       # Tax rates and standard deduction (A1)
├── routes/
│   ├── pages.routes.js             # Home and About pages
│   ├── vacancies.routes.js         # CRUD routes and shared validation schema
│   ├── calculator.routes.js        # Net salary calculator page routes
│   └── api.routes.js               # Read-only JSON API routes
├── controllers/
│   ├── vacancies.controller.js     # Shared HTML & JSON controller for vacancies
│   └── calculator.controller.js    # Calculator page & API controller
├── services/
│   └── vacancies.service.js        # Domain business rules, search, filter, sort
├── models/
│   └── vacancies.repository.js     # Async JSON storage (fs/promises + write queue)
├── middlewares/
│   ├── logger.js                   # Custom request logger (res.on('finish'))
│   ├── validate.js                 # Reusable validate(schema) middleware factory
│   ├── load-vacancy.js             # Loads :id vacancy into req.vacancy
│   ├── not-found.js                # 404 handler (HTML / JSON)
│   └── error-handler.js            # Central 4-argument error handler (HTML / JSON)
├── views/
│   ├── partials/                   # header.ejs and footer.ejs
│   ├── vacancies/                  # list.ejs, show.ejs, form.ejs
│   ├── home.ejs, about.ejs, calculator.ejs, error.ejs
├── public/
│   └── style.css                   # Responsive stylesheet
├── lib/                            # A1 calculator, storage, validation helpers
├── data/
│   ├── vacancies.json              # Seed data (8 vacancies)
│   └── history.json                # Salary calculation history
└── tests/
    └── calculator.test.js          # A1 unit tests (node:test)
```

Middleware order in `app.js`:
`express.urlencoded` / `express.json` / `express.static` → `logger` → routes → `notFound` → `errorHandler`.

## Business Rules (R8)

Enforced in `services/vacancies.service.js` on both create and update (independent of Express `req`/`res`):

1. **Salary range consistency:** `salaryTo` must be greater than or equal to `salaryFrom` (`salaryTo >= salaryFrom`). Otherwise, the service throws a `ValidationError` (`400` response, re-rendering the form with the field error and preserved inputs).
2. **Future deadline:** `deadline` (`YYYY-MM-DD`) must be strictly in the future (`deadline > today`). Past or current dates fail with `ValidationError` (`400`).

## Server-Rendered Pages (EJS)

| Method | Path | Purpose | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Home page with domain overview and links | `200` | — |
| `GET` | `/vacancies` | Vacancy list with search (`?q=`), filter (`?employment=`), sort (`?sort=&order=`) | `200` | `400` for invalid query params |
| `GET` | `/vacancies/new` | Empty create form | `200` | — |
| `POST` | `/vacancies` | Create vacancy | `303` redirect to `/vacancies/:id?msg=created` | `400` form with errors & kept values |
| `GET` | `/vacancies/:id` | Vacancy details page | `200` | `404` page |
| `GET` | `/vacancies/:id/edit` | Pre-filled edit form | `200` | `404` page |
| `POST` | `/vacancies/:id` | Update vacancy | `303` redirect to `/vacancies/:id?msg=updated` | `400` form, `404` page |
| `POST` | `/vacancies/:id/delete` | Delete vacancy (with browser confirmation) | `303` redirect to `/vacancies?msg=deleted` | `404` page |
| `GET` / `POST` | `/calculator` | A1 Net Salary Calculator (EJS) | `200` | `400` |
| `GET` | `/about` | Author name, student ID, variant and domain | `200` | — |

## Read-Only JSON API

| Method | Path | Query Parameters | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/vacancies` | `q`, `employment` (`full-time` / `part-time` / `internship`), `sort` (`salaryFrom` / `salaryTo` / `deadline` / `createdAt` / `title`), `order` (`asc` / `desc`) | `200` JSON array | `400` JSON `{ error: "ValidationError", details }` |
| `GET` | `/api/vacancies/:id` | — | `200` JSON object | `404` JSON `{ error: "NotFound", message }` |
| `GET` | `/api/calculate` | `grossSalary` | `200` JSON `{ input, result, calculatedAt }` | `400` JSON `{ error: "ValidationError", details }` |

### Example API Request

```bash
curl "http://localhost:3000/api/vacancies?employment=internship&sort=salaryFrom&order=asc"
```

## Screenshots

### Vacancy list with filters (`GET /vacancies?employment=internship&sort=salaryFrom&order=asc`)
![List with filters](./screenshots/a2-list.png)

### Form with validation & business-rule errors (`400`)
![Form with errors](./screenshots/a2-form-errors.png)

### Vacancy details (`GET /vacancies/:id`)
![Vacancy details](./screenshots/a2-details.png)

### Not found page (`404`)
![404 page](./screenshots/a2-404.png)

### XSS escaping test (`<script>alert(1)</script>`)
![XSS test](./screenshots/a2-xss.png)
