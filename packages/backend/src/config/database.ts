import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import env from './env';
import { User } from '../entities/User';
import { Territory } from '../entities/Territory';
import { Comunero } from '../entities/Comunero';

const entities = [User, Territory, Comunero];

const baseOptions: Partial<DataSourceOptions> = {
  type: 'postgres',
  synchronize: true,
  logging: false,
  entities,
};

const connectionOptions: DataSourceOptions = env.DATABASE_URL
  ? {
      ...baseOptions,
      type: 'postgres',
      url: env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    }
  : {
      ...baseOptions,
      type: 'postgres',
      host: env.DB_HOST,
      port: env.DB_PORT,
      username: env.DB_USERNAME,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
    };

export const AppDataSource = new DataSource(connectionOptions);
