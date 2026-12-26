const repo = require('../models/vacancies.repository')
const companiesRepo = require('../models/companies.repository')
const applicationsRepo = require('../models/applications.repository')

const ALLOWED_EMPLOYMENT = ['full-time', 'part-time', 'internship']
const ALLOWED_SORT = ['salaryFrom', 'salaryTo', 'deadline', 'createdAt', 'title']
const ALLOWED_ORDER = ['asc', 'desc']
const ALLOWED_APP_STATUS = ['applied', 'reviewed', 'interview', 'accepted', 'rejected']

function validationError(message, details) {
    const err = new Error(message)
    err.name = 'ValidationError'
    err.details = details
    return err
}

function assertRules(data) {
    const errors = {}

    if (data.salaryTo < data.salaryFrom) {
        errors.salaryTo = 'Maximum salary must be greater than or equal to minimum salary.'
    }

    const today = new Date().toISOString().slice(0, 10)
    if (data.deadline <= today) {
        errors.deadline = 'Deadline must be a future date.'
    }

    if (Object.keys(errors).length > 0) {
        throw validationError('Business rule validation', errors)
    }
}

async function listVacancies(query = {}, paginate = false) {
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

    let page
    let limit
    if (paginate) {
        page = Number(query.page || 1)
        limit = Number(query.limit || 10)
        if (!Number.isInteger(page) || page < 1) errors.page = 'Page must be an integer >= 1.'
        if (!Number.isInteger(limit) || limit < 1 || limit > 50) errors.limit = 'Limit must be 1 to 50.'
    }

    if (Object.keys(errors).length > 0) {
        throw validationError('Invalid query parameters', errors)
    }

    const result = await repo.findAll({ q, employment, sort, order, page, limit })
    if (paginate) {
        return { data: result.data, meta: { page, limit, total: result.total } }
    }
    return result.data
}

async function getVacancyById(id) {
    const vacancy = await repo.findById(id)
    if (!vacancy) {
        const err = new Error('Vacancy not found')
        err.name = 'NotFoundError'
        throw err
    }
    return vacancy
}

async function createVacancy(data) {
    assertRules(data)

    let companyId = data.companyId
    if (!companyId) {
        if (!data.company) {
            throw validationError('Company is required', { companyId: 'Provide companyId or company name.' })
        }
        const company = await companiesRepo.findOrCreateByName(data.company, data.city)
        companyId = company.id
    }

    return repo.create({ ...data, companyId })
}

async function updateVacancy(id, data) {
    const existing = await getVacancyById(id)
    assertRules(data)

    let companyId = data.companyId || existing.companyId
    if (!data.companyId && data.company) {
        const company = await companiesRepo.findOrCreateByName(data.company, data.city)
        companyId = company.id
    }

    return repo.update(id, { ...data, companyId })
}

async function deleteVacancy(id) {
    const removed = await repo.remove(id)
    if (!removed) {
        const err = new Error('Vacancy not found')
        err.name = 'NotFoundError'
        throw err
    }
}

async function listApplications(vacancyId, query = {}) {
    const status = (query.status || '').trim()
    if (status && !ALLOWED_APP_STATUS.includes(status)) {
        throw validationError('Invalid status', { status: `Allowed: ${ALLOWED_APP_STATUS.join(', ')}` })
    }
    return applicationsRepo.findByVacancyId(vacancyId, status)
}

async function createApplication(vacancyId, data) {
    return applicationsRepo.createWithTransaction(vacancyId, data)
}

async function getCompaniesReport(query = {}) {
    const from = (query.from || '').trim() || null
    const to = (query.to || '').trim() || null
    const errors = {}
    const dateRe = /^\d{4}-\d{2}-\d{2}$/

    if (from && (!dateRe.test(from) || Number.isNaN(Date.parse(from)))) errors.from = 'Invalid from date.'
    if (to && (!dateRe.test(to) || Number.isNaN(Date.parse(to)))) errors.to = 'Invalid to date.'
    if (from && to && to < from) errors.to = 'End date must be on or after start date.'

    if (Object.keys(errors).length > 0) {
        throw validationError('Invalid report dates', errors)
    }

    return companiesRepo.getCompanyReport(from, to)
}

module.exports = {
    ALLOWED_EMPLOYMENT,
    ALLOWED_SORT,
    ALLOWED_ORDER,
    ALLOWED_APP_STATUS,
    listVacancies,
    getVacancyById,
    createVacancy,
    updateVacancy,
    deleteVacancy,
    listApplications,
    createApplication,
    getCompaniesReport
}
