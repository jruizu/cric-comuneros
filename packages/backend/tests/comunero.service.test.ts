import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/config/database', () => ({
  AppDataSource: {
    getRepository: vi.fn(),
  },
}));

vi.mock('../src/config/env', () => ({
  default: {},
}));

import { AppDataSource } from '../src/config/database';
import * as comuneroService from '../src/services/comunero.service';

const mockFindOne = vi.fn();
const mockCreate = vi.fn();
const mockSave = vi.fn();
const mockRemove = vi.fn();

const mockQb = {
  leftJoinAndSelect: vi.fn().mockReturnThis(),
  leftJoin: vi.fn().mockReturnThis(),
  andWhere: vi.fn().mockReturnThis(),
  where: vi.fn().mockReturnThis(),
  orderBy: vi.fn().mockReturnThis(),
  addOrderBy: vi.fn().mockReturnThis(),
  skip: vi.fn().mockReturnThis(),
  take: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  addSelect: vi.fn().mockReturnThis(),
  groupBy: vi.fn().mockReturnThis(),
  addGroupBy: vi.fn().mockReturnThis(),
  getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
  getCount: vi.fn().mockResolvedValue(0),
  getRawMany: vi.fn().mockResolvedValue([]),
};

beforeEach(() => {
  vi.clearAllMocks();
  (AppDataSource.getRepository as ReturnType<typeof vi.fn>).mockReturnValue({
    findOne: mockFindOne,
    create: mockCreate,
    save: mockSave,
    remove: mockRemove,
    createQueryBuilder: vi.fn().mockReturnValue(mockQb),
    count: vi.fn().mockResolvedValue(0),
  });
});

describe('ComuneroService', () => {
  describe('findAll', () => {
    it('should return paginated results', async () => {
      const result = await comuneroService.findAll({ page: 1, limit: 10 });

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
      expect(result.totalPages).toBe(0);
    });

    it('should apply search filter', async () => {
      await comuneroService.findAll({ page: 1, limit: 10, search: 'FABIAN' });

      expect(mockQb.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('ILIKE'),
        expect.objectContaining({ search: '%FABIAN%' }),
      );
    });

    it('should apply territory filter', async () => {
      const uuid = '550e8400-e29b-41d4-a716-446655440000';
      await comuneroService.findAll({ page: 1, limit: 10, territoryId: uuid });

      expect(mockQb.andWhere).toHaveBeenCalledWith(
        'comunero.territoryId = :territoryId',
        { territoryId: uuid },
      );
    });
  });

  describe('findById', () => {
    it('should throw 404 when not found', async () => {
      mockFindOne.mockResolvedValue(null);

      await expect(comuneroService.findById('999')).rejects.toThrow('Comunero no encontrado');
    });

    it('should enrich comunero with fullName and age', async () => {
      mockFindOne.mockResolvedValue({
        id: '1',
        firstName: 'JOSE',
        secondName: 'ROBERTO',
        firstLastName: 'RUIZ',
        secondLastName: 'URANGO',
        birthDate: new Date('1995-03-15'),
        territory: { id: '1', name: 'JAMBALO' },
      });

      const result = await comuneroService.findById('1');

      expect(result.fullName).toBe('JOSE ROBERTO RUIZ URANGO');
      expect(result.age).toBeGreaterThan(0);
    });
  });

  describe('create', () => {
    it('should throw 409 for duplicate document', async () => {
      mockFindOne.mockResolvedValue({ id: '1', documentNumber: '123456' });

      await expect(
        comuneroService.create({
          documentType: 'CEDULA CIUDADANIA',
          documentNumber: '123456',
          firstName: 'TEST',
          firstLastName: 'TEST',
          birthDate: '2000-01-01',
          sex: 'MASCULINO',
          territoryId: '550e8400-e29b-41d4-a716-446655440000',
        }),
      ).rejects.toThrow('Ya existe un comunero con ese numero de documento');
    });
  });

  describe('remove', () => {
    it('should throw 404 when not found', async () => {
      mockFindOne.mockResolvedValue(null);

      await expect(comuneroService.remove('999')).rejects.toThrow('Comunero no encontrado');
    });
  });

  describe('getStats', () => {
    it('should return stats object', async () => {
      const result = await comuneroService.getStats();

      expect(result).toHaveProperty('totalComuneros');
      expect(result).toHaveProperty('activeComuneros');
      expect(result).toHaveProperty('byGender');
      expect(result).toHaveProperty('byTerritory');
    });
  });
});
