import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createTerritorySchema, updateTerritorySchema } from '../validators/territory.validator';
import * as territoryService from '../services/territory.service';
import { Role } from '../entities/User';

const router = Router();

router.use(authenticate);

router.get('/', async (req, res: Response, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string | undefined;
    const result = await territoryService.findAll(page, limit, search);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res: Response, next) => {
  try {
    const territory = await territoryService.findById(req.params.id);
    res.json(territory);
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(createTerritorySchema), async (req, res: Response, next) => {
  try {
    const territory = await territoryService.create(req.body);
    res.status(201).json(territory);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', authorize(Role.ADMIN), validate(updateTerritorySchema), async (req, res: Response, next) => {
  try {
    const territory = await territoryService.update(req.params.id, req.body);
    res.json(territory);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authorize(Role.ADMIN), async (req, res: Response, next) => {
  try {
    await territoryService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
