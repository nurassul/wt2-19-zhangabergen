function errorHandler(err, req, res, next) {
    let status = err.statusCode || 500

    switch (err.name) {
        case 'ValidationError':
            status = 400
            break
        case 'NotFoundError':
            status = 404
            break
        case 'ConflictError':
            status = 409
            break
    }

    if (status === 500) {
        console.error(err.stack || err)
    }

    const message = status === 500 ? 'Internal server error' : err.message

    if (req.path.startsWith('/api/')) {
        if (err.details) {
            return res.status(status).json({ error: 'ValidationError', details: err.details })
        }
        const errorName = status === 404 ? 'NotFound' : (err.name || 'Error')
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