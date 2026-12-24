import { Router } from 'express';
import { getBudgetByMonth, upsertBudget } from '../controllers/budgetController.js';
import { budgetBodySchema, validateBody, validateMonthParam } from '../middleware/validate.js';

const router = Router();

router.get('/:month', validateMonthParam, getBudgetByMonth);
router.put('/:month', validateMonthParam, validateBody(budgetBodySchema), upsertBudget);

export default router;
