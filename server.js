require('dotenv').config()
const app = require('./app')
const { closePool } = require('./db/pool')

const PORT = process.env.PORT || 3000
const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})

async function shutdown() {
    server.close(async () => {
        await closePool()
        process.exit(0)
    })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
