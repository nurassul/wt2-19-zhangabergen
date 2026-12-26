const { pool } = require('../db/pool')

async function findByVacancyId(vacancyId, status = '') {
    const params = [vacancyId]
    let sql = `
        SELECT
            id,
            vacancy_id AS "vacancyId",
            candidate_name AS "candidateName",
            candidate_email AS "candidateEmail",
            status,
            created_at AS "createdAt"
        FROM applications
        WHERE vacancy_id = $1
    `

    if (status) {
        params.push(status)
        sql += ' AND status = $2'
    }

    sql += ' ORDER BY created_at DESC'
    const { rows } = await pool.query(sql, params)
    return rows
}

async function createWithTransaction(vacancyId, data) {
    const client = await pool.connect()

    try {
        await client.query('BEGIN')

        const vac = await client.query(
            "SELECT id, to_char(deadline, 'YYYY-MM-DD') AS deadline FROM vacancies WHERE id = $1 FOR UPDATE",
            [vacancyId]
        )
        if (!vac.rows[0]) {
            const err = new Error('Vacancy not found')
            err.statusCode = 404
            err.name = 'NotFound'
            throw err
        }

        const today = new Date().toISOString().slice(0, 10)
        if (vac.rows[0].deadline < today) {
            const err = new Error('Application deadline has passed')
            err.statusCode = 409
            err.name = 'Conflict'
            throw err
        }

        const inserted = await client.query(
            `INSERT INTO applications (vacancy_id, candidate_name, candidate_email, status)
             VALUES ($1, $2, $3, $4)
             RETURNING id, vacancy_id AS "vacancyId", candidate_name AS "candidateName",
                       candidate_email AS "candidateEmail", status, created_at AS "createdAt"`,
            [vacancyId, data.candidateName, data.candidateEmail, data.status || 'applied']
        )

        await client.query(
            'UPDATE vacancies SET applications_count = applications_count + 1, updated_at = now() WHERE id = $1',
            [vacancyId]
        )

        await client.query('COMMIT')
        return inserted.rows[0]
    } catch (err) {
        await client.query('ROLLBACK')
        throw err
    } finally {
        client.release()
    }
}

module.exports = { findByVacancyId, createWithTransaction }
