
// валидируем сырую зарплату
function validateSalary(rawSalary) {
    const errors = {}

    if (rawSalary === null || rawSalary === undefined || String(rawSalary).trim() === '') {
        errors.grossSalary = 'Enter salary!'
        return { ok: false, values: { grossSalary: rawSalary ?? '' }, errors }
    }

    const grossSalary = Number(rawSalary)
    if (!Number.isFinite(grossSalary) || grossSalary < 0) {
        errors.grossSalary = 'Salary must be a finite, non-negative number.'
        return { ok: false, values: { grossSalary: String(rawSalary) }, errors }
    }

    return { ok: true, values: { grossSalary }, errors }
}


// валидируем пагинацию лимита от 1 до 100
function validateLimit(rawLimit) {
    if (rawLimit === null || rawLimit === undefined || String(rawLimit).trim() === '') {
        return { ok: true, value: 20, errors: {} }
    }

    const limit = Number(rawLimit)
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return {
            ok: false,
            value: null,
            errors: { limit: 'Limit must be an integer from 1 to 100.' }
        }
    }

    return { ok: true, value: limit, errors: {} }
}

module.exports = { validateSalary, validateLimit }
