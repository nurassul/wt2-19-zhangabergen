const CACHE_TTL = 10 * 60 * 1000
const cache = new Map()


// Берем вакансии от стороннего сервиса.
async function searchExternalJobs(rawQuery) {

    // проверяем query параметры
    const q = String(rawQuery || '').trim()
    if (!q || q.length > 100) {
        const err = new Error('Query parameter q is required')
        err.statusCode = 400
        err.details = {q: 'Query parameter q is required (1-100 chars).'}
        throw err
    }

    // поставляем их
    const url = process.env.ARBEITNOW_API_URL || 'https://www.arbeitnow.com/api/job-board-api'
    const key = `${url}:${q.toLowerCase()}`
    const hit = cache.get(key)
    if (hit && Date.now() - hit.time < CACHE_TTL) {
        return {...hit.data, cached: true}
    }

    // отправляем запросы
    let res
    try {
        res = await fetch(url, {signal: AbortSignal.timeout(5000)})
    } catch (e) {
        const err = new Error(e.name === 'TimeoutError' ? 'External job API timed out' : 'External job API unavailable')
        err.statusCode = e.name === 'TimeoutError' ? 504 : 502
        err.name = e.name === 'TimeoutError' ? 'GatewayTimeout' : 'BadGateway'
        throw err
    }

    // проверка сырого результата. если API не работает - 502
    if (!res.ok) {
        const err = new Error('External job API error')
        err.statusCode = 502
        err.name = 'BadGateway'
        throw err
    }


    // парсим сырой результат от API
    let body
    try {
        body = await res.json()
    } catch {
        const err = new Error('Invalid JSON from external job API')
        err.statusCode = 502
        err.name = 'BadGateway'
        throw err
    }


    if (!Array.isArray(body?.data)) {
        const err = new Error('Unexpected response from external job API')
        err.statusCode = 502
        err.name = 'BadGateway'
        throw err
    }

    const lower = q.toLowerCase()
    const matched = body.data.filter((job) =>
        `${job.title} ${job.company_name} ${job.location} ${(job.tags || []).join(' ')}`.toLowerCase().includes(lower)
    )

    if (matched.length === 0) {
        const err = new Error(`No external jobs found for "${q}"`)
        err.statusCode = 404
        err.name = 'NotFound'
        throw err
    }

    const nowSec = Math.floor(Date.now() / 1000)
    const jobs = matched.slice(0, 10).map((job) => ({
        title: job.title,
        company: job.company_name,
        location: job.location,
        remote: Boolean(job.remote),
        tags: (job.tags || []).slice(0, 3),
        url: job.url,
        daysAgo: job.created_at ? Math.max(0, Math.floor((nowSec - job.created_at) / 86400)) : null
    }))

    const data = {
        source: 'Arbeitnow',
        query: q,
        count: jobs.length,
        jobs
    }
    cache.set(
        key,
        {
            time: Date.now(),
            data
        }
    )
    return {...data, cached: false}
}

module.exports = {searchExternalJobs}
