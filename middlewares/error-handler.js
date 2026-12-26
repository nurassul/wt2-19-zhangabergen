function errorHandler(err, req, res, next) {
    let status = err.statusCode || 500
    let errorName = err.name || 'Error'
    let message = err.message

    if (err.code === '23505') {
        status = 409
        errorName = 'Conflict'
        message = 'Record already exists'
    } else if (err.code === '23503') {
        status = req.method === 'DELETE' ? 409 : 400
        errorName = status === 409 ? 'Conflict' : 'ValidationError'
        message = status === 409 ? 'Cannot delete record with related records' : 'Referenced record does not exist'
    } else if (err.code === '23514' || err.code === '22P02') {
        status = 400
        errorName = 'ValidationError'
        message = 'Invalid input or constraint violation'
    } else if (err.name === 'ValidationError') {
        status = 400
    } else if (err.name === 'NotFoundError' || err.name === 'NotFound') {
        status = 404
        errorName = 'NotFound'
    } else if (err.name === 'ConflictError') {
        status = 409
        errorName = 'Conflict'
    }

    if (err.code || status === 500) {
        console.error(err.stack || err)
    }

    if (status === 500) {
        message = 'Internal server error'
    }

    if (req.originalUrl.startsWith('/api/')) {
        if (err.details) {
            return res.status(status).json({ error: 'ValidationError', details: err.details })
        }
        return res.status(status).json({ error: errorName, message })
    }

    if (status === 400 && err.details && res.locals.form) {
        return res.status(400).render('vacancies/form', {
            ...res.locals.form,
            values: req.body || {},
            errors: err.details
        })
    }

    return res.status(status).render('error', {
        title: `${status} Error`,
        statusCode: status,
        message
    })
}

module.exports = errorHandler
