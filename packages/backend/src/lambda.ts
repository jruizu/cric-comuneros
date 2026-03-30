import 'reflect-metadata';
import serverless from 'serverless-http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { AppDataSource } from './config/database';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middleware/errorHandler';
import { sanitize } from './middleware/sanitize';
import authRoutes from './routes/auth.routes';
import territoryRoutes from './routes/territory.routes';
import comuneroRoutes from './routes/comunero.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(sanitize);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/auth', authRoutes);
app.use('/api/territories', territoryRoutes);
app.use('/api/comuneros', comuneroRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

let isDbInitialized = false;

const handler = serverless(app);

export const lambdaHandler = async (event: Record<string, unknown>, context: Record<string, unknown>) => {
  if (!isDbInitialized) {
    await AppDataSource.initialize();
    isDbInitialized = true;
  }
  return handler(event, context);
};
