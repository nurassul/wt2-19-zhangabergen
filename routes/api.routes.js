const express = require('express')
const router = express.Router()
const vacanciesController = require('../controllers/vacancies.controller')
const calculatorController = require('../controllers/calculator.controller')
const loadVacancy = require('../middlewares/load-vacancy')

// привязка путей с контроллером
router.get('/vacancies', vacanciesController.list)
router.get('/vacancies/:id', loadVacancy, vacanciesController.show)
router.get('/calculate', calculatorController.apiCalculate)

module.exports = router