function notFound(req, res) {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({error: 'NotFound', message: 'Route not found'})
    }

    return res.status(404).render('error', {
        title: '404 Not Found',
        statusCode: 404,
        message: 'Page not found'
    })
}

module.exports = notFound