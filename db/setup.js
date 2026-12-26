const fs = require('node:fs/promises')
const path = require('node:path')
const { pool, closePool } = require('./pool')

async function setup() {
    const schemaSql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8')
    const seedSql = await fs.readFile(path.join(__dirname, 'seed.sql'), 'utf8')

    await pool.query(schemaSql)
    await pool.query(seedSql)
    console.log('Database schema and seed data applied successfully.')
}

setup()
    .catch((err) => {
        console.error('Database setup failed:', err.message)
        process.exitCode = 1
    })
    .finally(() => closePool())
