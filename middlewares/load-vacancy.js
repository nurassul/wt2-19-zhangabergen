const service = require('../services/vacancies.service')

async function loadVacancy(req, res, next) {
    const vacancy = await service.getVacancyById(req.params.id)
    req.vacancy = vacancy
    res.locals.vacancy = vacancy
    next()
}

module.exports = loadVacancy