const { ZodError } = require('zod');

/**
 * Zod request validation middleware for body, query, and params.
 * @param {{ body?: import('zod').ZodSchema, query?: import('zod').ZodSchema, params?: import('zod').ZodSchema }} schemas
 */
function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((issue) => ({
          field: issue.path.join('.') || 'request',
          message: issue.message
        }));
        return res.status(400).json({
          error: details[0]?.message || 'Validation failed',
          details
        });
      }
      return next(err);
    }
  };
}

module.exports = { validate };
