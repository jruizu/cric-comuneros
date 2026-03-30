import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import env from '../config/env';
import { AppError } from '../middleware/errorHandler';

const userRepository = () => AppDataSource.getRepository(User);

export async function login(email: string, password: string) {
  const user = await userRepository().findOne({ where: { email } });

  if (!user) {
    throw new AppError(401, 'Credenciales invalidas');
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    throw new AppError(401, 'Credenciales invalidas');
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRATION } as jwt.SignOptions,
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
  };
}

export async function findUserById(id: string) {
  const user = await userRepository().findOne({ where: { id } });

  if (!user) {
    throw new AppError(404, 'Usuario no encontrado');
  }

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}
