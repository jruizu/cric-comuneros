import { ILike } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Territory } from '../entities/Territory';
import { Comunero } from '../entities/Comunero';
import { AppError } from '../middleware/errorHandler';
import { CreateTerritoryInput, UpdateTerritoryInput } from '../validators/territory.validator';

const territoryRepository = () => AppDataSource.getRepository(Territory);

export async function findAll(page = 1, limit = 10, search?: string) {
  const where = search ? { name: ILike(`%${search}%`) } : {};

  const [data, total] = await territoryRepository().findAndCount({
    where,
    order: { name: 'ASC' },
    skip: (page - 1) * limit,
    take: limit,
  });

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function findById(id: string) {
  const territory = await territoryRepository().findOne({ where: { id } });

  if (!territory) {
    throw new AppError(404, 'Territorio no encontrado');
  }

  return territory;
}

export async function create(input: CreateTerritoryInput) {
  const existing = await territoryRepository().findOne({ where: { name: input.name } });

  if (existing) {
    throw new AppError(409, 'Ya existe un territorio con ese nombre');
  }

  const territory = territoryRepository().create(input);
  return territoryRepository().save(territory);
}

export async function update(id: string, input: UpdateTerritoryInput) {
  const territory = await findById(id);

  if (input.name && input.name !== territory.name) {
    const existing = await territoryRepository().findOne({ where: { name: input.name } });
    if (existing) {
      throw new AppError(409, 'Ya existe un territorio con ese nombre');
    }
  }

  Object.assign(territory, input);
  return territoryRepository().save(territory);
}

export async function remove(id: string) {
  const territory = await findById(id);

  const comuneroCount = await AppDataSource.getRepository(Comunero).count({
    where: { territoryId: id },
  });

  if (comuneroCount > 0) {
    throw new AppError(409, `No se puede eliminar: tiene ${comuneroCount} comunero(s) asociado(s)`);
  }

  await territoryRepository().remove(territory);
}
