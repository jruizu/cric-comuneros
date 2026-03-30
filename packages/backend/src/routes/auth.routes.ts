import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginSchema } from '../validators/auth.validator';
import * as authService from '../services/auth.service';

const router = Router();

router.post('/login', validate(loginSchema), async (req, res: Response, next) => {
  try {
    const result = await authService.login(req.body.email, req.body.password);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = await authService.findUserById(req.user!.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
