function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, _req, res, _next) {
  // Never log passwords, tokens, OTPs, or full phone numbers
  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error] ${err.name || 'Error'}: ${err.message}`);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      error: messages[0] || 'Validation error',
      details: messages
    });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    const field = fields[0] || 'record';
    return res.status(409).json({
      error: `A record with this ${field} already exists.`
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource identifier.' });
  }

  const status = err.statusCode || err.status || 500;
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  return res.status(status).json({ error: message });
}

module.exports = {
  asyncHandler,
  notFoundHandler,
  errorHandler
};
