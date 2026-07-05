import { Router } from 'express';
import * as auth from '../../controllers/authController.js';
import { authRequired } from '../../middleware/auth.js';

const router = Router();

router.post('/login', auth.login);
router.post('/register', auth.register);
router.post('/logout', authRequired, auth.logout);
router.post('/refresh-token', auth.refreshToken);
router.post('/verify-email', auth.verifyEmail);
router.get('/verify-email', auth.verifyEmail);
router.post('/verify-code', auth.verifyCode);
router.post('/resend-verification', auth.resendVerification);
router.post('/forgot-password', auth.forgotPassword);
router.post('/reset-password', auth.resetPassword);
router.get('/me', authRequired, auth.me);

export default router;
