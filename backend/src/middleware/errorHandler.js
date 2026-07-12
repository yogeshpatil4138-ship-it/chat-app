// Centralized error handler. Keeps controllers free of try/catch boilerplate
// duplication and guarantees a consistent JSON error shape for the frontend.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[error]', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'Internal server error',
  });
}

function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route ${req.originalUrl} not found` });
}

module.exports = { errorHandler, notFound };
