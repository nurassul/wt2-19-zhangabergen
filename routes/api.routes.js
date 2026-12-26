const express = require('express')
const router = express.Router()
const vacanciesController = require('../controllers/vacancies.controller')
const calculatorController = require('../controllers/calculator.controller')
const service = require('../services/vacancies.service')
const validate = require('../middlewares/validate')
const loadVacancy = require('../middlewares/load-vacancy')

const apiVacancySchema = {
    companyId: { type: 'string', min: 1, max: 60 },
    company: { type: 'string', min: 2, max: 120 },
    title: { type: 'string', required: true, min: 2, max: 120 },
    city: { type: 'string', required: true, min: 2, max: 80 },
    employment: { type: 'enum', required: true, values: service.ALLOWED_EMPLOYMENT },
    salaryFrom: { type: 'integer', required: true, min: 0, max: 100000000 },
    salaryTo: { type: 'integer', required: true, min: 0, max: 100000000 },
    remote: { type: 'boolean' },
    deadline: { type: 'date', required: true }
}

const applicationSchema = {
    candidateName: { type: 'string', required: true, min: 2, max: 120 },
    candidateEmail: { type: 'email', required: true },
    status: { type: 'enum', values: service.ALLOWED_APP_STATUS }
}

router.get('/vacancies', vacanciesController.list)
router.get('/vacancies/:id', loadVacancy, vacanciesController.show)
router.post('/vacancies', validate(apiVacancySchema), vacanciesController.create)
router.put('/vacancies/:id', loadVacancy, validate(apiVacancySchema), vacanciesController.update)
router.delete('/vacancies/:id', loadVacancy, vacanciesController.remove)

router.get('/vacancies/:id/applications', loadVacancy, vacanciesController.listApplications)
router.post('/vacancies/:id/applications', loadVacancy, validate(applicationSchema), vacanciesController.createApplication)

router.get('/reports/companies', vacanciesController.companyReport)
router.get('/external/jobs', vacanciesController.externalJobs)
router.get('/calculate', calculatorController.apiCalculate)

module.exports = router
