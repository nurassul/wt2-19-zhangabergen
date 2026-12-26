function checkField(str, rules) {
    if (rules.type === 'string') {
        if (rules.min && str.length < rules.min) {
            return `Min length is ${rules.min}`
        }

        if (rules.max && str.length > rules.max) {
            return `Max length is ${rules.max}`
        }

        return {
            value: str
        }
    }

    if (rules.type === 'number' || rules.type === 'integer') {
        const num = Number(str)
        if (!Number.isFinite(num)) {
            return 'Must be a number.'
        }

        if (rules.type === 'integer' && !Number.isInteger(num)) {
            return 'Must be an integer'
        }

        if (rules.min !== undefined && num < rules.min) {
            return `Min value is ${rules.min}`
        }

        if (rules.max !== undefined && num > rules.max) {
            return `Max value is ${rules.max}`
        }

        return {value: num}
    }

    if (rules.type === 'enum') {
        if (!rules.values.includes(str)) {
            return `Allowed: ${rules.values.join(', ')}`
        }

        return {value: str}
    }

    if (rules.type === 'date') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(str) || Number.isNaN(Date.parse(str))) return 'Invalid date.'
        return { value: str }
    }

    if (rules.type === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) return 'Invalid email address.'
        return { value: str.toLowerCase() }
    }

    return { value: str }
}


function validate(schema) {
    return (req, res, next) => {
        const values = {}
        const errors = {}

        for (const [field, rules] of Object.entries(schema)) {
            const raw = req.body?.[field]

            if (rules.type === 'boolean') {
                values[field] = Boolean(raw) && raw !== 'false'
                continue
            }

            const str = raw == null ? '' : String(raw).trim()
            if (!str) {
                if (rules.required) errors[field] = 'Required.'
                continue
            }

            const result = checkField(str, rules)
            if (typeof result === 'string') {
                errors[field] = result
            } else {
                values[field] = result.value
            }
        }

        if (Object.keys(errors).length > 0) {
            const err = new Error('Validation failed')
            err.statusCode = 400
            err.details = errors
            return next(err)
        }

        req.validated = values
        next()
    }
}

module.exports = validate