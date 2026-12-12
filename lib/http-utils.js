

// чтение тела по чанкам и его валидация
async function readBody(req, maxBytes = 10 * 1024) {
    const chunks = []
    let totalBytes = 0

    for await (const chunk of req) {
        totalBytes += chunk.length
        if (totalBytes > maxBytes) {
            const error = new Error('Request body is too large.')
            error.statusCode = 413
            throw error
        }
        chunks.push(chunk)
    }

    return Buffer.concat(chunks).toString('utf8')
}


// сделать готовый ответ html
function sendHtml(res, html, statusCode = 200) {
    res.statusCode = statusCode
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    return res.end(html)
}


// сделать готовый ответ json
function sendJson(res, data, statusCode = 200) {
    res.statusCode = statusCode
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    return res.end(JSON.stringify(data))
}


// защита от XSS
function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
}


// берем параметры с пути
function parseQuery(req) {
    const url = new URL(req.url, 'http://localhost')
    return url.searchParams
}

module.exports = { readBody, sendHtml, sendJson, escapeHtml, parseQuery }
