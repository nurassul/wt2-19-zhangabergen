const fs = require('node:fs/promises')
const path = require('node:path')
const filePath = path.join(__dirname, '..', 'data', 'vacancies.json')
let writeQueue = Promise.resolve()


async function readAll() {
    try {
        const text = await fs.readFile(filePath, 'utf8')
        const parsed = JSON.parse(text)
        if (!Array.isArray(parsed)) {
            throw new Error('Vacancies file must contain a JSON array')
        }

        return parsed
    } catch (e) {
        if (e.code === 'ENOENT') {
            return []
        }

        throw e
    }
}

async function writeAll(items) {
    await fs.mkdir(path.dirname(filePath), {recursive: true})
    const text = JSON.stringify(items, null, 2)
    await fs.writeFile(filePath, text, 'utf8')
}

function enqueueWrite(fn) {
    const operation = writeQueue.then(fn)
    writeQueue = operation.catch(() => undefined)
    return operation
}

async function findAll() {
    return readAll()
}

async function findById(id) {
    const items = await readAll()
    return items.find((item) => item.id === id) || null
}

async function create(vacancy) {
    return enqueueWrite(async () => {
        const items = await readAll()
        items.push(vacancy)
        await writeAll(items)
        return vacancy
    })
}

async function update(id, updatedVacancy) {
    return enqueueWrite(async () => {
        const items = await readAll()
        const index = items.findIndex((item) => item.id === id)
        if (index === -1) {
            return null
        }

        items[index] = updatedVacancy
        await writeAll(items)
        return updatedVacancy
    })
}

async function remove(id) {
    return enqueueWrite(async () => {
        const items = await readAll()
        const index = items.findIndex((item) => item.id === id)
        if (index === -1) {
            return false
        }

        items.splice(index,1)
        await writeAll(items)
        return true
    })
}


module.exports = {findAll, findById, create, update, remove}