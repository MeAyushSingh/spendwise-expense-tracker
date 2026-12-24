import mongoose from 'mongoose';
import { z } from 'zod';
import { CATEGORIES, MONTH_REGEX, TRANSACTION_TYPES } from '../utils/helpers.js';

export const transactionBodySchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(2, 'Title must be at least 2 characters')
    .max(80, 'Title must be at most 80 characters'),
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a valid number' })
    .finite('Amount must be finite')
    .positive('Amount must be greater than 0')
    .max(100000000, 'Amount exceeds the allowed maximum'),
  type: z.enum(TRANSACTION_TYPES, {
    errorMap: () => ({ message: 'Type must be either income or expense' }),
  }),
  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: 'Invalid category selected' }),
  }),
  date: z
    .string({ required_error: 'Date is required' })
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: 'Please provide a valid date',
    }),
  notes: z
    .string()
    .trim()
    .max(250, 'Notes must be at most 250 characters')
    .optional()
    .default(''),
});

export const transactionUpdateSchema = transactionBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const budgetBodySchema = z.object({
  limit: z.coerce
    .number({ invalid_type_error: 'Budget limit must be a valid number' })
    .finite('Budget limit must be finite')
    .min(1, 'Budget limit must be at least ₹1')
    .max(100000000, 'Budget limit exceeds the allowed maximum'),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return res.status(400).json({
        success: false,
        message: errors[0]?.message || 'Validation failed',
        errors,
      });
    }
    req.validatedBody = result.data;
    return next();
  };
}

export function validateObjectId(req, res, next) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction ID format',
    });
  }
  return next();
}

export function validateMonthParam(req, res, next) {
  const { month } = req.params;
  if (!MONTH_REGEX.test(month)) {
    return res.status(400).json({
      success: false,
      message: 'Month must be in YYYY-MM format (e.g., 2026-12)',
    });
  }
  return next();
}
