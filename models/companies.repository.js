const { pool } = require('../db/pool')

async function findOrCreateByName(name, city) {
    const found = await pool.query(
        'SELECT id, name, city, website FROM companies WHERE LOWER(name) = LOWER($1)',
        [name]
    )
    if (found.rows[0]) return found.rows[0]

    const created = await pool.query(
        'INSERT INTO companies (name, city) VALUES ($1, $2) RETURNING id, name, city, website',
        [name, city]
    )
    return created.rows[0]
}

async function getCompanyReport(from = null, to = null) {
    const sql = `
        SELECT
            c.id,
            c.name,
            c.city,
            COUNT(DISTINCT v.id)::int AS "vacanciesCount",
            COUNT(a.id)::int AS "applicationsCount",
            COALESCE(ROUND(AVG(v.salary_from)), 0)::int AS "avgSalaryFrom",
            COALESCE(ROUND(AVG(v.salary_to)), 0)::int AS "avgSalaryTo"
        FROM companies c
        LEFT JOIN vacancies v
            ON v.company_id = c.id
            AND ($1::date IS NULL OR v.created_at::date >= $1::date)
            AND ($2::date IS NULL OR v.created_at::date <= $2::date)
        LEFT JOIN applications a ON a.vacancy_id = v.id
        GROUP BY c.id, c.name, c.city
        ORDER BY "vacanciesCount" DESC, c.name ASC
    `
    const { rows } = await pool.query(sql, [from, to])
    return rows
}

module.exports = { findOrCreateByName, getCompanyReport }
