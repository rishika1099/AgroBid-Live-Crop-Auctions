import { z } from 'zod';

// Errors carry a code. The client shows it in the user's language.
export class ApiError extends Error {
  constructor(status, code, extra = {}) {
    super(code);
    Object.assign(this, { status, code, extra });
  }
}

export const text = (max) => z.string().trim().min(1).max(max);

export const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    throw new ApiError(400, 'invalid', { field: parsed.error.issues[0].path[0] });
  }
  req.data = parsed.data;
  next();
};
