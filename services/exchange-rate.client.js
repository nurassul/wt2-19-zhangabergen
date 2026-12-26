const CACHE_TTL = 10 * 60 * 1000
const cache = new Map()


// конвертация зарплаты через external API
async function convertSalaryToEur(salaryFrom, salaryTo) {

    // подставляем url и чекаем кэш на наличие данных
    const url = process.env.EXCHANGE_RATE_API_URL || 'https://open.er-api.com/v6/latest/EUR'
    const hit = cache.get(url)
    let rate
    let cached = false


    // чекаем данные из кэши на TTL. если нету отправляем запрос на API
    if (hit && Date.now() - hit.time < CACHE_TTL) {
        rate = hit.rate
        cached = true
    } else {
        let res
        try {
            res = await fetch(url, { signal: AbortSignal.timeout(5000) })
        } catch (e) {
            const err = new Error(e.name === 'TimeoutError' ? 'Exchange rate API timed out' : 'Exchange rate API unavailable')
            err.statusCode = e.name === 'TimeoutError' ? 504 : 502
            err.name = e.name === 'TimeoutError' ? 'GatewayTimeout' : 'BadGateway'
            throw err
        }

        if (!res.ok) {
            const err = new Error('Exchange rate API error')
            err.statusCode = 502
            err.name = 'BadGateway'
            throw err
        }

        let body
        try {
            body = await res.json()
        } catch {
            const err = new Error('Invalid JSON from exchange rate API')
            err.statusCode = 502
            err.name = 'BadGateway'
            throw err
        }

        rate = body?.rates?.KZT
        if (typeof rate !== 'number' || rate <= 0) {
            const err = new Error('KZT rate missing in exchange rate API')
            err.statusCode = 502
            err.name = 'BadGateway'
            throw err
        }

        cache.set(url, { time: Date.now(), rate })
    }

    return {
        source: 'ExchangeRate-API',
        currency: 'EUR',
        eurToKztRate: Number(rate.toFixed(2)),
        salaryFromEur: Math.round(salaryFrom / rate),
        salaryToEur: Math.round(salaryTo / rate),
        cached
    }
}

module.exports = { convertSalaryToEur }
