import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createComuneroSchema, updateComuneroSchema, comuneroQuerySchema } from '../validators/comunero.validator';
import * as comuneroService from '../services/comunero.service';
import { Role } from '../entities/User';

const router = Router();

router.use(authenticate);

router.get('/', validate(comuneroQuerySchema, 'query'), async (req, res: Response, next) => {
  try {
    const result = await comuneroService.findAll(req.query as any);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (req, res: Response, next) => {
  try {
    const stats = await comuneroService.getStats(req.query.territoryId as string);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res: Response, next) => {
  try {
    const comunero = await comuneroService.findById(req.params.id);
    res.json(comunero);
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(createComuneroSchema), async (req, res: Response, next) => {
  try {
    const comunero = await comuneroService.create(req.body);
    res.status(201).json(comunero);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', authorize(Role.ADMIN), validate(updateComuneroSchema), async (req, res: Response, next) => {
  try {
    const comunero = await comuneroService.update(req.params.id, req.body);
    res.json(comunero);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authorize(Role.ADMIN), async (req, res: Response, next) => {
  try {
    await comuneroService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
