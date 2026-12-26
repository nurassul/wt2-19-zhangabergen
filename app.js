require('dotenv').config()
const express = require('express')
const path = require('node:path')
const logger = require('./middlewares/logger')
const notFound = require('./middlewares/not-found')
const errorHandler = require('./middlewares/error-handler')
const pagesRoutes = require('./routes/pages.routes')
const vacanciesRoutes = require('./routes/vacancies.routes')
const calculatorRoutes = require('./routes/calculator.routes')
const apiRoutes = require('./routes/api.routes')

const app = express()

// ejs engine
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.urlencoded({ extended: false }))
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public'), { index: false }))

// логгер мидлвария
app.use(logger)

// пути и привязка к ним
app.use('/', pagesRoutes)
app.use('/vacancies', vacanciesRoutes)
app.use('/calculator', calculatorRoutes)
app.use('/api', apiRoutes)

// мидлвария ошибок и неправильной пути
app.use(notFound)
app.use(errorHandler)

module.exports = app
