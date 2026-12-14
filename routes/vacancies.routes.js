const express = require('express')
const router = express.Router()
const controller = require('../controllers/vacancies.controller')
const service = require('../services/vacancies.service')
const validate = require('../middlewares/validate')
const loadVacancy = require('../middlewares/load-vacancy')

const vacancySchema = {
    title: { type: 'string', required: true, min: 2, max: 120 },
    company: { type: 'string', required: true, min: 2, max: 120 },
    city: { type: 'string', required: true, min: 2, max: 80 },
    employment: { type: 'enum', required: true, values: service.ALLOWED_EMPLOYMENT },
    salaryFrom: { type: 'integer', required: true, min: 0, max: 100000000 },
    salaryTo: { type: 'integer', required: true, min: 0, max: 100000000 },
    remote: { type: 'boolean' },
    deadline: { type: 'date', required: true }
}

function setCreateForm(req, res, next) {
    res.locals.form = {
        title: 'New Vacancy',
        action: '/vacancies',
        submitLabel: 'Create Vacancy',
        employmentOptions: service.ALLOWED_EMPLOYMENT
    }
    next()
}

function setEditForm(req, res, next) {
    res.locals.form = {
        title: 'Edit Vacancy',
        action: `/vacancies/${req.vacancy.id}`,
        submitLabel: 'Save Changes',
        employmentOptions: service.ALLOWED_EMPLOYMENT
    }
    next()
}

router.get('/', controller.list)
router.get('/new', controller.newForm)
router.post('/', setCreateForm, validate(vacancySchema), controller.create)

router.get('/:id', loadVacancy, controller.show)
router.get('/:id/edit', loadVacancy, controller.editForm)
router.post('/:id', loadVacancy, setEditForm, validate(vacancySchema), controller.update)
router.post('/:id/delete', loadVacancy, controller.remove)

module.exports = router