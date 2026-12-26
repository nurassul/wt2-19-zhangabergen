const service = require('../services/vacancies.service')
const { searchExternalJobs } = require('../services/arbeitnow.client')
const { convertSalaryToEur } = require('../services/exchange-rate.client')

function isApi(req) {
    return req.originalUrl.startsWith('/api/')
}

async function list(req, res) {
    if (isApi(req)) {
        const result = await service.listVacancies(req.query, true)
        return res.json(result)
    }

    const vacancies = await service.listVacancies(req.query)
    return res.render('vacancies/list', {
        title: 'Vacancies',
        vacancies,
        query: req.query,
        msg: req.query.msg || '',
        employmentOptions: service.ALLOWED_EMPLOYMENT,
        sortOptions: service.ALLOWED_SORT
    })
}

async function show(req, res) {
    const vacancy = { ...req.vacancy }

    if (req.query.include === 'external') {
        vacancy.external = await convertSalaryToEur(vacancy.salaryFrom, vacancy.salaryTo)
    }

    if (isApi(req)) {
        return res.json(vacancy)
    }

    return res.render('vacancies/show', {
        title: vacancy.title,
        vacancy,
        msg: req.query.msg || ''
    })
}

function newForm(req, res) {
    return res.render('vacancies/form', {
        title: 'New Vacancy',
        action: '/vacancies',
        submitLabel: 'Create Vacancy',
        values: {},
        errors: {},
        employmentOptions: service.ALLOWED_EMPLOYMENT
    })
}

function editForm(req, res) {
    return res.render('vacancies/form', {
        title: 'Edit Vacancy',
        action: `/vacancies/${req.vacancy.id}`,
        submitLabel: 'Save Changes',
        values: req.vacancy,
        errors: {},
        employmentOptions: service.ALLOWED_EMPLOYMENT
    })
}

async function create(req, res) {
    const created = await service.createVacancy(req.validated)

    if (isApi(req)) {
        return res.status(201).location(`/api/vacancies/${created.id}`).json(created)
    }

    return res.redirect(303, `/vacancies/${created.id}?msg=created`)
}

async function update(req, res) {
    const updated = await service.updateVacancy(req.vacancy.id, req.validated)

    if (isApi(req)) {
        return res.json(updated)
    }

    return res.redirect(303, `/vacancies/${updated.id}?msg=updated`)
}

async function remove(req, res) {
    await service.deleteVacancy(req.vacancy.id)

    if (isApi(req)) {
        return res.status(204).end()
    }

    return res.redirect(303, '/vacancies?msg=deleted')
}

async function listApplications(req, res) {
    const apps = await service.listApplications(req.vacancy.id, req.query)
    return res.json(apps)
}

async function createApplication(req, res) {
    const created = await service.createApplication(req.vacancy.id, req.validated)
    return res.status(201).json(created)
}

async function companyReport(req, res) {
    const rows = await service.getCompaniesReport(req.query)
    return res.json(rows)
}

async function externalJobs(req, res) {
    const data = await searchExternalJobs(req.query.q)
    return res.json(data)
}

module.exports = {
    list,
    show,
    newForm,
    editForm,
    create,
    update,
    remove,
    listApplications,
    createApplication,
    companyReport,
    externalJobs
}
