import { Router } from 'express';
import * as reports from '../../controllers/reportsController.js';
import { authRequired } from '../../middleware/auth.js';

const router = Router();

router.post('/', authRequired, reports.createReport);
router.get('/', authRequired, reports.getReports);
router.get('/:id', authRequired, reports.getReportById);
router.put('/:id', authRequired, reports.updateReport);
router.delete('/:id', authRequired, reports.deleteReport);

export default router;
