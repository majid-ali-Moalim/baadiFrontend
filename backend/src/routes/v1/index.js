import { Router } from 'express';
import authRouter from './auth.js';
import postsRouter from './posts.js';
import actionsRouter from './actions.js';
import reportsRouter from './reports.js';
import userRouter from './user.js';

const router = Router();

router.use('/Auth', authRouter);
router.use('/posts', postsRouter);
router.use('/actions', actionsRouter);
router.use('/reports', reportsRouter);
router.use('/User', userRouter);

export { router };
