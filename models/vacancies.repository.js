const { pool } = require('../db/pool')

const SORT_COLUMNS = {
    salaryFrom: 'v.salary_from',
    salaryTo: 'v.salary_to',
    deadline: 'v.deadline',
    createdAt: 'v.created_at',
    title: 'v.title'
}

async function findAll({ q = '', employment = '', sort = 'createdAt', order = 'desc', page, limit } = {}) {
    const where = []
    const params = []

    if (q) {
        params.push(`%${q}%`)
        const i = params.length
        where.push(`(v.title ILIKE $${i} OR c.name ILIKE $${i} OR v.city ILIKE $${i})`)
    }

    if (employment) {
        params.push(employment)
        where.push(`v.employment = $${params.length}`)
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const sortCol = SORT_COLUMNS[sort] || 'v.created_at'
    const dir = order === 'asc' ? 'ASC' : 'DESC'

    const countRes = await pool.query(
        `SELECT COUNT(*)::int AS total FROM vacancies v JOIN companies c ON c.id = v.company_id ${whereSql}`,
        params
    )
    const total = countRes.rows[0].total

    const dataParams = [...params]
    let limitSql = ''
    if (page !== undefined && limit !== undefined) {
        dataParams.push(limit, (page - 1) * limit)
        limitSql = `LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`
    }

    const sql = `
        SELECT
            v.id,
            v.company_id AS "companyId",
            c.name AS company,
            v.title,
            v.city,
            v.employment,
            v.salary_from AS "salaryFrom",
            v.salary_to AS "salaryTo",
            v.remote,
            to_char(v.deadline, 'YYYY-MM-DD') AS deadline,
            v.applications_count AS "applicationsCount",
            v.created_at AS "createdAt",
            v.updated_at AS "updatedAt"
        FROM vacancies v
        JOIN companies c ON c.id = v.company_id
        ${whereSql}
        ORDER BY ${sortCol} ${dir}, v.id ASC
        ${limitSql}
    `

    const { rows } = await pool.query(sql, dataParams)
    return { data: rows, total }
}

async function findById(id) {
    const sql = `
        SELECT
            v.id,
            v.company_id AS "companyId",
            c.name AS company,
            c.city AS "companyCity",
            c.website AS "companyWebsite",
            v.title,
            v.city,
            v.employment,
            v.salary_from AS "salaryFrom",
            v.salary_to AS "salaryTo",
            v.remote,
            to_char(v.deadline, 'YYYY-MM-DD') AS deadline,
            v.applications_count AS "applicationsCount",
            v.created_at AS "createdAt",
            v.updated_at AS "updatedAt",
            a.id AS "appId",
            a.candidate_name AS "candidateName",
            a.candidate_email AS "candidateEmail",
            a.status AS "appStatus",
            a.created_at AS "appCreatedAt"
        FROM vacancies v
        JOIN companies c ON c.id = v.company_id
        LEFT JOIN applications a ON a.vacancy_id = v.id
        WHERE v.id = $1
        ORDER BY a.created_at DESC
    `

    const { rows } = await pool.query(sql, [id])
    if (rows.length === 0) return null

    const r = rows[0]
    return {
        id: r.id,
        companyId: r.companyId,
        company: r.company,
        title: r.title,
        city: r.city,
        employment: r.employment,
        salaryFrom: r.salaryFrom,
        salaryTo: r.salaryTo,
        remote: r.remote,
        deadline: r.deadline,
        applicationsCount: r.applicationsCount,
        createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
        updatedAt: r.updatedAt instanceof Date ? r.updatedAt.toISOString() : r.updatedAt,
        companyInfo: {
            id: r.companyId,
            name: r.company,
            city: r.companyCity,
            website: r.companyWebsite
        },
        applications: rows
            .filter((row) => row.appId !== null)
            .map((row) => ({
                id: row.appId,
                candidateName: row.candidateName,
                candidateEmail: row.candidateEmail,
                status: row.appStatus,
                createdAt: row.appCreatedAt
            }))
    }
}

async function create(data) {
    const { rows } = await pool.query(
        `INSERT INTO vacancies (company_id, title, city, employment, salary_from, salary_to, remote, deadline)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [data.companyId, data.title, data.city, data.employment, data.salaryFrom, data.salaryTo, data.remote, data.deadline]
    )
    return findById(rows[0].id)
}

async function update(id, data) {
    const { rows } = await pool.query(
        `UPDATE vacancies
         SET company_id = $1, title = $2, city = $3, employment = $4,
             salary_from = $5, salary_to = $6, remote = $7, deadline = $8, updated_at = now()
         WHERE id = $9
         RETURNING id`,
        [data.companyId, data.title, data.city, data.employment, data.salaryFrom, data.salaryTo, data.remote, data.deadline, id]
    )
    if (rows.length === 0) return null
    return findById(id)
}

async function remove(id) {
    const { rowCount } = await pool.query('DELETE FROM vacancies WHERE id = $1', [id])
    return rowCount > 0
}

module.exports = { findAll, findById, create, update, remove }
