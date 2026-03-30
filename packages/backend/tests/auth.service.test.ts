import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

vi.mock('../src/config/database', () => ({
  AppDataSource: {
    getRepository: vi.fn(),
  },
}));

vi.mock('../src/config/env', () => ({
  default: {
    JWT_SECRET: 'test-secret',
    JWT_EXPIRATION: '1h',
  },
}));

import { AppDataSource } from '../src/config/database';
import * as authService from '../src/services/auth.service';

const mockFindOne = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  (AppDataSource.getRepository as ReturnType<typeof vi.fn>).mockReturnValue({
    findOne: mockFindOne,
  });
});

describe('AuthService', () => {
  describe('login', () => {
    it('should return token and user data for valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('Admin123!', 10);
      mockFindOne.mockResolvedValue({
        id: '1',
        email: 'admin@cric.org',
        password: hashedPassword,
        fullName: 'Admin CRIC',
        role: 'admin',
      });

      const result = await authService.login('admin@cric.org', 'Admin123!');

      expect(result.token).toBeDefined();
      expect(result.user.email).toBe('admin@cric.org');
      expect(result.user.role).toBe('admin');

      const decoded = jwt.verify(result.token, 'test-secret') as Record<string, string>;
      expect(decoded.email).toBe('admin@cric.org');
    });

    it('should throw for invalid email', async () => {
      mockFindOne.mockResolvedValue(null);

      await expect(authService.login('bad@email.com', 'password')).rejects.toThrow(
        'Credenciales invalidas',
      );
    });

    it('should throw for invalid password', async () => {
      const hashedPassword = await bcrypt.hash('correct', 10);
      mockFindOne.mockResolvedValue({
        id: '1',
        email: 'admin@cric.org',
        password: hashedPassword,
        fullName: 'Admin',
        role: 'admin',
      });

      await expect(authService.login('admin@cric.org', 'wrong')).rejects.toThrow(
        'Credenciales invalidas',
      );
    });
  });

  describe('findUserById', () => {
    it('should return user without password', async () => {
      mockFindOne.mockResolvedValue({
        id: '1',
        email: 'admin@cric.org',
        password: 'hashed',
        fullName: 'Admin',
        role: 'admin',
      });

      const result = await authService.findUserById('1');

      expect(result.email).toBe('admin@cric.org');
      expect(result).not.toHaveProperty('password');
    });

    it('should throw 404 for non-existent user', async () => {
      mockFindOne.mockResolvedValue(null);

      await expect(authService.findUserById('999')).rejects.toThrow('Usuario no encontrado');
    });
  });
});
