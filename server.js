const http = require('node:http')
const promises = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const calculate = require('./lib/calculator')
const storage = require('./lib/storage')
const { validateSalary, validateLimit } = require('./lib/validate')
const { readBody, sendHtml, sendJson, escapeHtml, parseQuery } = require('./lib/http-utils')

const publicDir = path.join(__dirname, 'public')

async function renderForm(grossSalary = '', errors = {}) {
    let html = await promises.readFile(path.join(publicDir, 'index.html'), 'utf8')
    const errorHtml = errors.grossSalary
        ? `<p class="error">${escapeHtml(errors.grossSalary)}</p>`
        : ''

    html = html.replace('{{grossSalary}}', escapeHtml(grossSalary))
    html = html.replace('{{errors}}', errorHtml)
    return html
}

function renderStatusPage(statusCode, message) {
    return `<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${statusCode} ${escapeHtml(message)}</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <main>
        <h1>${statusCode} - ${escapeHtml(message)}</h1>
        <p><a href="/">Back to salary calculator</a></p>
        <footer>Full name: Zhangabergen Nurassyl · Student ID: 254758</footer>
    </main>
</body>
</html>`
}

const routes = new Map()

routes.set('GET /', async (req, res) => {
    const html = await renderForm()
    return sendHtml(res, html)
})

routes.set('GET /style.css', async (req, res) => {
    const css = await promises.readFile(path.join(publicDir, 'style.css'), 'utf8')
    res.setHeader('Content-Type', 'text/css; charset=utf-8')
    return res.end(css)
})

routes.set('POST /calculate', async (req, res) => {
    const body = await readBody(req)
    const params = new URLSearchParams(body)
    const validation = validateSalary(params.get('grossSalary'))

    if (!validation.ok) {
        const html = await renderForm(validation.values.grossSalary, validation.errors)
        return sendHtml(res, html, 400)
    }

    const salary = validation.values.grossSalary
    const result = calculate.calculateSalary({ grossSalary: salary })
    const id = crypto.randomUUID()
    const input = { grossSalary: salary }
    const createdAt = new Date().toISOString()
    await storage.appendHistory({ id, input, result, createdAt })

    let html = await promises.readFile(path.join(publicDir, 'result.html'), 'utf8')
    html = html.replace('{{grossSalary}}', salary.toFixed(2))
    html = html.replace('{{netSalary}}', result.netSalary.toFixed(2))
    html = html.replace('{{pension}}', result.pension.toFixed(2))
    html = html.replace('{{medical}}', result.medical.toFixed(2))
    html = html.replace('{{taxBase}}', result.taxBase.toFixed(2))
    html = html.replace('{{incomeTax}}', result.incomeTax.toFixed(2))

    return sendHtml(res, html)
})

routes.set('GET /api/calculate', async (req, res) => {
    const query = parseQuery(req)
    const validation = validateSalary(query.get('grossSalary'))

    if (!validation.ok) {
        return sendJson(res, {
            error: 'ValidationError',
            details: validation.errors
        }, 400)
    }

    const salary = validation.values.grossSalary
    const result = calculate.calculateSalary({ grossSalary: salary })
    const id = crypto.randomUUID()
    const input = { grossSalary: salary }
    const createdAt = new Date().toISOString()
    await storage.appendHistory({ id, input, result, createdAt })

    return sendJson(res, { input, result, calculatedAt: createdAt })
})

routes.set('GET /api/history', async (req, res) => {
    const query = parseQuery(req)
    const validation = validateLimit(query.get('limit'))

    if (!validation.ok) {
        return sendJson(res, {
            error: 'ValidationError',
            details: validation.errors
        }, 400)
    }

    const history = await storage.readHistory()
    return sendJson(res, history.slice().reverse().slice(0, validation.value))
})

routes.set('DELETE /api/history', async (req, res) => {
    await storage.clearHistory()
    res.statusCode = 204
    return res.end()
})

routes.set('GET /about', async (req, res) => {
    const html = await promises.readFile(path.join(publicDir, 'about.html'), 'utf8')
    return sendHtml(res, html)
})

const allowedMethods = {
    '/': 'GET',
    '/style.css': 'GET',
    '/calculate': 'POST',
    '/api/calculate': 'GET',
    '/api/history': 'GET, DELETE',
    '/about': 'GET'
}

const server = http.createServer(async (req, res) => {
    const startTime = Date.now()
    let reqPath = req.url || '/'

    res.on('finish', () => {
        console.log(new Date().toISOString() + ' ' + req.method + ' ' + reqPath + ' ' + res.statusCode + ' ' + (Date.now() - startTime) + 'ms')
    })

    try {
        const url = new URL(req.url, 'http://localhost')
        reqPath = url.pathname

        const handler = routes.get(req.method + ' ' + reqPath)
        if (handler) {
            return await handler(req, res)
        }

        if (Object.hasOwn(allowedMethods, reqPath)) {
            res.setHeader('Allow', allowedMethods[reqPath])
            res.statusCode = 405
            return res.end()
        }

        if (reqPath.startsWith('/api/')) {
            return sendJson(res, { error: 'NotFound', message: 'Route not found' }, 404)
        }

        return sendHtml(res, renderStatusPage(404, 'Page not found'), 404)
    } catch (error) {
        if (error.statusCode === 413) {
            return sendHtml(res, renderStatusPage(413, 'Request body is too large'), 413)
        }

        console.error(error)
        if (res.headersSent) {
            return res.end()
        }

        if (reqPath.startsWith('/api/')) {
            return sendJson(res, { error: 'InternalServerError', message: 'Internal server error' }, 500)
        }

        return sendHtml(res, renderStatusPage(500, 'Internal server error'), 500)
    }
})

server.listen(process.env.PORT || 3000)
