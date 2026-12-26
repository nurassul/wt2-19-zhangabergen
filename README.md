# Job Board & Internships (Assignment 3 — PostgreSQL & External API)

* **Variant:** 19 — Job Board and Internships
* **Student:** Zhangabergen Nurassyl (`SE-2521`)
* **Student ID:** `254758`

Express 5 + PostgreSQL (`pg`) application with 3 relational tables (`companies`, `vacancies`, `applications`), parameterized SQL queries, a two-table transaction, an aggregate report query, external API integrations (`Arbeitnow` and `ExchangeRate-API`) with caching, and the existing A1/A2 EJS pages and unit tests.

## ER Diagram

```mermaid
erDiagram
    companies {
        uuid id PK
        text name UK
        text city
        text website
        timestamptz created_at
    }

    vacancies {
        uuid id PK
        uuid company_id FK
        text title
        text city
        text employment
        integer salary_from
        integer salary_to
        boolean remote
        date deadline
        integer applications_count
        timestamptz created_at
        timestamptz updated_at
    }

    applications {
        uuid id PK
        uuid vacancy_id FK
        text candidate_name
        text candidate_email UK
        text status
        timestamptz created_at
    }

    companies ||--o{ vacancies : "posts (1:N)"
    vacancies ||--o{ applications : "receives (1:N / M:N link with candidate_email)"
```

### Design Decisions
* **Database driver:** `pg` (`node-postgres`) with parameterized queries (`$1, $2, ...`) instead of an ORM, so all SQL joins, transactions, constraints, and indexes are explicit and transparent.
* **`ON DELETE RESTRICT` on `vacancies.company_id`:** prevents accidentally deleting a company that still has active vacancies.
* **`ON DELETE RESTRICT` on `applications.vacancy_id`:** preserves candidate application history; attempting to delete a vacancy with applications returns `409 Conflict` (mapped from PostgreSQL `23503`).
* **Constraints & Indexes:** `CHECK` constraints validate `employment`, `salary_from >= 0`, `salary_to >= salary_from`, `applications_count >= 0`, and `applications.status`. `UNIQUE (vacancy_id, candidate_email)` prevents duplicate applications (`23505` → `409`). Indexes exist on foreign keys (`company_id`, `vacancy_id`) and search/filter columns (`title`, `employment`).

## Setup & Run (Docker PostgreSQL)

```bash
# 1. Start PostgreSQL in Docker
docker compose up -d

# 2. Install dependencies
npm install

# 3. Create .env from example
cp .env.example .env
# Set DATABASE_URL=postgres://postgres:postgres@localhost:5433/wt2_vacancies

# 4. Create tables and load seed data (6 companies, 10 vacancies, 6 applications)
npm run db:setup

# 5. Start the server
npm start

# Run A1 unit tests
npm test
```

## JSON API Endpoints

| Method | Path | Query / Body | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/vacancies` | `q`, `employment`, `sort`, `order`, `page`, `limit` (≤ 50) | `200` `{ data, meta: { page, limit, total } }` | `400` |
| `GET` | `/api/vacancies/:id` | optional `?include=external` | `200` vacancy + `companyInfo` + `applications` (1 `JOIN` query) | `400`, `404` |
| `POST` | `/api/vacancies` | JSON (`companyId` or `company`, `title`, `city`, `employment`, `salaryFrom`, `salaryTo`, `remote`, `deadline`) | `201` + `Location` header | `400`, `409` |
| `PUT` | `/api/vacancies/:id` | JSON (all editable fields) | `200` updated vacancy | `400`, `404`, `409` |
| `DELETE` | `/api/vacancies/:id` | — | `204` empty body | `400`, `404`, `409` |
| `GET` | `/api/vacancies/:id/applications` | optional `?status=` | `200` JSON array | `400`, `404` |
| `POST` | `/api/vacancies/:id/applications` | JSON (`candidateName`, `candidateEmail`, optional `status`) | `201` created application | `400`, `404`, `409` |
| `GET` | `/api/reports/companies` | optional `?from=YYYY-MM-DD&to=YYYY-MM-DD` | `200` aggregated report rows | `400` |
| `GET` | `/api/external/jobs` | `?q=` search keyword | `200` cleaned Arbeitnow jobs | `400`, `404`, `502`, `504` |
| `GET` | `/api/calculate` | `?grossSalary=` | `200` A1 salary calculation | `400` |

All Assignment 2 EJS pages (`/`, `/vacancies`, `/vacancies/new`, `/vacancies/:id`, `/vacancies/:id/edit`, `/calculator`, `/about`) continue to work on top of PostgreSQL.

## Transaction (R6)

`POST /api/vacancies/:id/applications` executes a two-table transaction in `models/applications.repository.js`:
1. `BEGIN`
2. Locks the parent vacancy row with `SELECT id, deadline FROM vacancies WHERE id = $1 FOR UPDATE` and verifies the deadline has not passed.
3. Inserts the new row into `applications`.
4. Increments `vacancies.applications_count = applications_count + 1`.
5. `COMMIT` (or `ROLLBACK` on any failure, such as a duplicate `(vacancy_id, candidate_email)` `23505`, so neither table changes).

## Report Query (R7)

`GET /api/reports/companies` returns vacancy count, total applications, and average salaries per company using `LEFT JOIN` and `GROUP BY`:

```sql
SELECT
    c.id,
    c.name,
    c.city,
    COUNT(DISTINCT v.id)::int AS vacancies_count,
    COUNT(a.id)::int AS applications_count,
    COALESCE(ROUND(AVG(v.salary_from)), 0)::int AS avg_salary_from,
    COALESCE(ROUND(AVG(v.salary_to)), 0)::int AS avg_salary_to
FROM companies c
LEFT JOIN vacancies v
    ON v.company_id = c.id
    AND ($1::date IS NULL OR v.created_at::date >= $1::date)
    AND ($2::date IS NULL OR v.created_at::date <= $2::date)
LEFT JOIN applications a ON a.vacancy_id = v.id
GROUP BY c.id, c.name, c.city
ORDER BY vacancies_count DESC, c.name ASC;
```

## External API Integration (R8)

Both external clients live in `services/`, read base URLs from `.env`, use `fetch` with `AbortSignal.timeout(5000)`, cache responses in memory (`Map`) for 10 minutes, and map failures to `400` / `404` / `502` / `504`:

1. **Arbeitnow Job Board API** (`services/arbeitnow.client.js`, `GET /api/external/jobs?q=...`): returns cleaned fields (`title`, `company`, `location`, `remote`, `tags`, `url`) plus server-computed `daysAgo`.
2. **ExchangeRate-API** (`services/exchange-rate.client.js`, used on `GET /api/vacancies/:id?include=external`): fetches the EUR→KZT rate and adds server-computed `salaryFromEur`, `salaryToEur`, and `eurToKztRate` to the vacancy response.

## Postman Collection

Import both files from `postman/`:
* `postman/variant-19.postman_collection.json`
* `postman/variant-19.postman_environment.json`

The collection covers every API endpoint, stores the created vacancy ID into `{{createdVacancyId}}` for subsequent requests, and includes negative tests for `400` (validation & bad UUID), `404`, `409` (duplicate application & delete with foreign key), and `502`/`504`.
