const crypto = require('node:crypto')
const repo = require('../models/vacancies.repository')


const ALLOWED_EMPLOYMENT = ['full-time', 'part-time', 'internship']
const ALLOWED_SORT = ['salaryFrom', 'salaryTo', 'deadline', 'createdAt', 'title']
const ALLOWED_ORDER = ['asc', 'desc']

function createServiceError(name, message, details) {
    const error = new Error(message)
    error.name = name
    if (details) {
        error.details = details
    }
    return error
}

function assertRules(data) {
    const errors = {}

    if (data.salaryTo < data.salaryFrom) {
        errors.salaryTo = 'Maximum salary must be greater than or equal to minimum salary.'
    }

    const today = new Date().toISOString().slice(0, 10)
    if (data.deadline <= today) {
        errors.deadline = 'Deadline must be a future time'
    }

    if (Object.keys(errors).length > 0) {
        throw createServiceError('ValidationError', 'Business rule validation', errors)
    }
}


async function listVacancies(query = {}) {
    const q = (query.q || '').trim()
    const employment = (query.employment || '').trim()
    const sort = (query.sort || 'createdAt').trim()
    const order = (query.order || 'desc').trim()

    const errors = {}
    if (employment && !ALLOWED_EMPLOYMENT.includes(employment)) {
        errors.employment = 'Invalid employment filter.'
    }

    if (!ALLOWED_SORT.includes(sort)) {
        errors.sort = 'Invalid sort field.'
    }

    if (!ALLOWED_ORDER.includes(order)) {
        errors.order = 'Order must be asc or desc.'
    }

    if (Object.keys(errors).length > 0) {
        throw createServiceError('ValidationError', 'Invalid query parameters', errors)
    }


    let items = await repo.findAll()

    if (q) {
        const lower = q.toLowerCase()
        items = items.filter((item) =>
            item.title.toLowerCase().includes(lower) ||
            item.company.toLowerCase().includes(lower) ||
            item.city.toLowerCase().includes(lower)
        )
    }

    if (employment) {
        items = items.filter((item) => item.employment === employment)
    }

    const dir = order === 'asc' ? 1 : -1
    items = items.slice().sort((a, b) => {
        if (sort === 'salaryFrom' || sort === 'salaryTo') {
            return (a[sort] - b[sort]) * dir
        }

        return String(a[sort]).localeCompare(String(b[sort])) * dir
    })

    return items
}

async function getVacancyById(id) {
    const vacancy = await repo.findById(id)
    if (!vacancy) {
        throw createServiceError('NotFoundError', 'Vacancy not found')
    }
    return vacancy
}

async function createVacancy(data) {
    assertRules(data)
    const now = new Date().toISOString()
    return repo.create(
        {
            id: crypto.randomUUID(),
            ...data,
            createdAt: now,
            updatedAt: now
        }
    )
}

async function updateVacancy(id, data) {
    const existing = await getVacancyById(id)
    assertRules(data)
    return repo.update(id, {
        id: existing.id,
        ...data,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString()
    })
}

async function deleteVacancy(id) {
    const removed = await repo.remove(id)
    if (!removed) {
        throw createServiceError('NotFoundError', 'Vacancy not found')
    }
}

module.exports = {
    ALLOWED_EMPLOYMENT,
    ALLOWED_SORT,
    ALLOWED_ORDER,
    listVacancies,
    getVacancyById,
    createVacancy,
    updateVacancy,
    deleteVacancy
}










