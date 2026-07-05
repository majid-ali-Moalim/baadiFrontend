import { Router } from 'express';
import * as user from '../../controllers/userController.js';
import { authRequired } from '../../middleware/auth.js';

const router = Router();

router.get('/:id', authRequired, user.getUserProfile);
router.put('/update/:id', authRequired, user.updateProfile);
router.put('/change-password/:id', authRequired, user.changePassword);

export default router;
