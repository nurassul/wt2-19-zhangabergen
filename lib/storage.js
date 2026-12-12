const promises = require('node:fs/promises')
const path = require('node:path')
let writeQueue = Promise.resolve()

const filePath = path.join(__dirname, '..', 'data', 'history.json')


// читаем историю запросов калькуляций
async function readHistory() {
    try {
        const text = await promises.readFile(filePath, "utf8")
        const parsed = JSON.parse(text)
        if (!Array.isArray(parsed)) {
            throw new Error('History file must contain a JSON array')
        }
        return parsed
    } catch (e) {
        if (e.code === "ENOENT") {
            return []
        }
        throw e
    }
}


// добавляем в историю новый запрос
async function appendHistory(record) {
    const operation = writeQueue.then(() => {
        return writeRecord(record)
    })

    writeQueue = operation.catch((error) => undefined)

    return operation
}


async function writeRecord(record) {
    let history = await readHistory()

    history.push(record)

    await promises.mkdir(path.dirname(filePath), {recursive: true})

    const text = JSON.stringify(history, null, 2)

    await promises.writeFile(filePath, text, "utf8")
}

// очистка историй
async function clearHistory() {
    const text = JSON.stringify([], null, 2)

    const operation = writeQueue.then(async () => {
        await promises.mkdir(path.dirname(filePath), {recursive: true})
        return promises.writeFile(filePath, text, "utf8")
    })

    writeQueue = operation.catch((error) => undefined)

    return operation
}


module.exports = {readHistory, appendHistory, clearHistory}
