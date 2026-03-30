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
import * as territoryService from '../src/services/territory.service';

const mockFindOne = vi.fn();
const mockFindAndCount = vi.fn();
const mockCreate = vi.fn();
const mockSave = vi.fn();
const mockRemove = vi.fn();
const mockCount = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  (AppDataSource.getRepository as ReturnType<typeof vi.fn>).mockReturnValue({
    findOne: mockFindOne,
    findAndCount: mockFindAndCount,
    create: mockCreate,
    save: mockSave,
    remove: mockRemove,
    count: mockCount,
  });
});

describe('TerritoryService', () => {
  describe('findAll', () => {
    it('should return paginated territories', async () => {
      const territories = [{ id: '1', name: 'JAMBALO' }];
      mockFindAndCount.mockResolvedValue([territories, 1]);

      const result = await territoryService.findAll(1, 10);

      expect(result.data).toEqual(territories);
      expect(result.total).toBe(1);
      expect(result.totalPages).toBe(1);
    });

    it('should apply search filter', async () => {
      mockFindAndCount.mockResolvedValue([[], 0]);

      await territoryService.findAll(1, 10, 'JAMBALO');

      expect(mockFindAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ name: expect.anything() }),
        }),
      );
    });
  });

  describe('findById', () => {
    it('should return territory when found', async () => {
      const territory = { id: '1', name: 'JAMBALO' };
      mockFindOne.mockResolvedValue(territory);

      const result = await territoryService.findById('1');
      expect(result).toEqual(territory);
    });

    it('should throw 404 when not found', async () => {
      mockFindOne.mockResolvedValue(null);

      await expect(territoryService.findById('999')).rejects.toThrow('Territorio no encontrado');
    });
  });

  describe('create', () => {
    it('should create territory', async () => {
      mockFindOne.mockResolvedValue(null);
      const territory = { id: '1', name: 'NUEVO' };
      mockCreate.mockReturnValue(territory);
      mockSave.mockResolvedValue(territory);

      const result = await territoryService.create({ name: 'NUEVO' });
      expect(result.name).toBe('NUEVO');
    });

    it('should throw 409 for duplicate name', async () => {
      mockFindOne.mockResolvedValue({ id: '1', name: 'EXISTENTE' });

      await expect(
        territoryService.create({ name: 'EXISTENTE' }),
      ).rejects.toThrow('Ya existe un territorio con ese nombre');
    });
  });

  describe('remove', () => {
    it('should throw 409 if territory has comuneros', async () => {
      mockFindOne.mockResolvedValue({ id: '1', name: 'CON COMUNEROS' });
      mockCount.mockResolvedValue(5);

      await expect(territoryService.remove('1')).rejects.toThrow('comunero(s) asociado(s)');
    });
  });
});
