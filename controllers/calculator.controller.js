const crypto = require('node:crypto')
const { calculateSalary } = require('../lib/calculator')
const { validateSalary } = require('../lib/validate')
const storage = require('../lib/storage')

async function showCalculator(req, res) {
    const raw = req.method === 'POST' ? req.body?.grossSalary : req.query.grossSalary

    if (raw === undefined) {
        return res.render('calculator', {
            title: 'Net Salary Calculator',
            values: { grossSalary: '' },
            result: null,
            errors: {}
        })
    }

    const validation = validateSalary(raw)
    if (!validation.ok) {
        return res.status(400).render('calculator', {
            title: 'Net Salary Calculator',
            values: validation.values,
            result: null,
            errors: validation.errors
        })
    }

    const input = { grossSalary: validation.values.grossSalary }
    const result = calculateSalary(input)
    await storage.appendHistory({
        id: crypto.randomUUID(),
        input,
        result,
        createdAt: new Date().toISOString()
    })

    return res.render('calculator', {
        title: 'Net Salary Calculator',
        values: { grossSalary: String(input.grossSalary) },
        result,
        errors: {}
    })
}

async function apiCalculate(req, res) {
    const validation = validateSalary(req.query.grossSalary)
    if (!validation.ok) {
        return res.status(400).json({
            error: 'ValidationError',
            details: validation.errors
        })
    }

    const input = { grossSalary: validation.values.grossSalary }
    const result = calculateSalary(input)
    const createdAt = new Date().toISOString()
    await storage.appendHistory({ id: crypto.randomUUID(), input, result, createdAt })

    return res.json({ input, result, calculatedAt: createdAt })
}

module.exports = { showCalculator, apiCalculate }