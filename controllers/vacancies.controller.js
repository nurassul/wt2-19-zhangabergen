const service = require('../services/vacancies.service')

function isApi(req) {
    return req.originalUrl.startsWith('/api/')
}

async function list(req, res) {
    const vacancies = await service.listVacancies(req.query)

    if(isApi(req)) {
        return res.json(vacancies)
    }

    return res.render('vacancies/list', {
        title: 'Vacancies',
        vacancies,
        query: req.query,
        msg: req.query.msg || '',
        employmentOptions: service.ALLOWED_EMPLOYMENT,
        sortOptions: service.ALLOWED_SORT
    })

}

function show(req, res) {
    if (isApi(req)) {
        return res.json(req.vacancy)
    }

    return res.render('vacancies/show', {
        title: req.vacancy.title,
        vacancy: req.vacancy,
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
    return res.redirect(303, `/vacancies/${created.id}?msg=created`)
}

async function update(req, res) {
    const updated = await service.updateVacancy(req.vacancy.id, req.validated)
    return res.redirect(303, `/vacancies/${updated.id}?msg=updated`)
}

async function remove(req, res) {
    await service.deleteVacancy(req.vacancy.id)
    return res.redirect(303, '/vacancies?msg=deleted')
}

module.exports = { list, show, newForm, editForm, create, update, remove }