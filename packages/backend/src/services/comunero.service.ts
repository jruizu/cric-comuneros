import { AppDataSource } from '../config/database';
import { Comunero } from '../entities/Comunero';
import { AppError } from '../middleware/errorHandler';
import { CreateComuneroInput, UpdateComuneroInput, ComuneroQuery } from '../validators/comunero.validator';

const comuneroRepository = () => AppDataSource.getRepository(Comunero);

function buildFullName(c: Comunero): string {
  return [c.firstName, c.secondName, c.firstLastName, c.secondLastName]
    .filter(Boolean)
    .join(' ');
}

function calculateAge(birthDate: Date): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function enrichComunero(comunero: Comunero) {
  return {
    ...comunero,
    fullName: buildFullName(comunero),
    age: calculateAge(comunero.birthDate),
  };
}

export async function findAll(query: ComuneroQuery) {
  const { page, limit, search, territoryId, isActive, sex } = query;

  const qb = comuneroRepository()
    .createQueryBuilder('comunero')
    .leftJoinAndSelect('comunero.territory', 'territory');

  if (search) {
    qb.andWhere(
      '(comunero.firstName ILIKE :search OR comunero.firstLastName ILIKE :search OR comunero.documentNumber ILIKE :search)',
      { search: `%${search}%` },
    );
  }

  if (territoryId) {
    qb.andWhere('comunero.territoryId = :territoryId', { territoryId });
  }

  if (isActive !== undefined) {
    qb.andWhere('comunero.isActive = :isActive', { isActive });
  }

  if (sex) {
    qb.andWhere('comunero.sex = :sex', { sex });
  }

  qb.orderBy('comunero.firstLastName', 'ASC')
    .addOrderBy('comunero.firstName', 'ASC')
    .skip((page - 1) * limit)
    .take(limit);

  const [data, total] = await qb.getManyAndCount();

  return {
    data: data.map(enrichComunero),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function findById(id: string) {
  const comunero = await comuneroRepository().findOne({
    where: { id },
    relations: ['territory'],
  });

  if (!comunero) {
    throw new AppError(404, 'Comunero no encontrado');
  }

  return enrichComunero(comunero);
}

export async function create(input: CreateComuneroInput) {
  const existing = await comuneroRepository().findOne({
    where: { documentNumber: input.documentNumber },
  });

  if (existing) {
    throw new AppError(409, 'Ya existe un comunero con ese numero de documento');
  }

  const comunero = comuneroRepository().create(input as unknown as Comunero);
  const saved = await comuneroRepository().save(comunero);
  return findById(saved.id);
}

export async function update(id: string, input: UpdateComuneroInput) {
  const comunero = await comuneroRepository().findOne({ where: { id } });

  if (!comunero) {
    throw new AppError(404, 'Comunero no encontrado');
  }

  if (input.documentNumber && input.documentNumber !== comunero.documentNumber) {
    const existing = await comuneroRepository().findOne({
      where: { documentNumber: input.documentNumber },
    });
    if (existing) {
      throw new AppError(409, 'Ya existe un comunero con ese numero de documento');
    }
  }

  Object.assign(comunero, input);
  await comuneroRepository().save(comunero);
  return findById(id);
}

export async function remove(id: string) {
  const comunero = await comuneroRepository().findOne({ where: { id } });

  if (!comunero) {
    throw new AppError(404, 'Comunero no encontrado');
  }

  await comuneroRepository().remove(comunero);
}

export async function getStats(territoryId?: string) {
  const qb = comuneroRepository().createQueryBuilder('comunero');

  if (territoryId) {
    qb.andWhere('comunero.territoryId = :territoryId', { territoryId });
  }

  const totalComuneros = await qb.getCount();

  const activeComuneros = await comuneroRepository()
    .createQueryBuilder('c')
    .where(territoryId ? 'c.territoryId = :territoryId' : '1=1', { territoryId })
    .andWhere('c.isActive = :isActive', { isActive: true })
    .getCount();

  const inactiveComuneros = totalComuneros - activeComuneros;

  const genderStats = await comuneroRepository()
    .createQueryBuilder('c')
    .select('c.sex', 'sex')
    .addSelect('COUNT(*)', 'count')
    .where(territoryId ? 'c.territoryId = :territoryId' : '1=1', { territoryId })
    .groupBy('c.sex')
    .getRawMany();

  const byGender: Record<string, number> = { MASCULINO: 0, FEMENINO: 0 };
  genderStats.forEach((row) => {
    byGender[row.sex] = parseInt(row.count, 10);
  });

  const territoryStats = await comuneroRepository()
    .createQueryBuilder('c')
    .leftJoin('c.territory', 't')
    .select('c.territoryId', 'territoryId')
    .addSelect('t.name', 'territoryName')
    .addSelect('COUNT(*)', 'count')
    .where(territoryId ? 'c.territoryId = :territoryId' : '1=1', { territoryId })
    .groupBy('c.territoryId')
    .addGroupBy('t.name')
    .getRawMany();

  const byTerritory = territoryStats.map((row) => ({
    territoryId: row.territoryId,
    territoryName: row.territoryName,
    count: parseInt(row.count, 10),
  }));

  return { totalComuneros, activeComuneros, inactiveComuneros, byGender, byTerritory };
}
