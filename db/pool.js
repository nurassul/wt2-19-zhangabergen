require('dotenv').config()
const { Pool } = require('pg')

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

async function closePool() {
    await pool.end()
}

module.exports = { pool, closePool }
