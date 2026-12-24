import { Router } from 'express';
import {
  createTransaction,
  deleteTransaction,
  getMonthlySummary,
  getTransactionById,
  getTransactions,
  updateTransaction,
} from '../controllers/transactionController.js';
import {
  transactionBodySchema,
  transactionUpdateSchema,
  validateBody,
  validateObjectId,
} from '../middleware/validate.js';

const router = Router();

// Note: keep /summary before /:id so "summary" is not parsed as an ObjectId
router.get('/summary', getMonthlySummary);
router.get('/', getTransactions);
router.post('/', validateBody(transactionBodySchema), createTransaction);
router.get('/:id', validateObjectId, getTransactionById);
router.put('/:id', validateObjectId, validateBody(transactionUpdateSchema), updateTransaction);
router.delete('/:id', validateObjectId, deleteTransaction);

export default router;
