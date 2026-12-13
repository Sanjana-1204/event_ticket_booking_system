import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { Env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import apiRouter from './modules';

/**
 * Configures the Express application without managing database connections or network binding.
 */
export class App {
  public readonly app: Express;
  private readonly env: Env;

  constructor(env: Env) {
    this.env = env;
    this.app = express();

    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddleware(): void {
    this.app.use(helmet());
    this.app.use(
      cors({
        origin: this.env.CORS_ORIGIN,
        credentials: true,
      }),
    );
    this.app.use(cookieParser());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private initializeRoutes(): void {
    this.app.use('/api', apiRouter);
  }

  private initializeErrorHandling(): void {
    this.app.use(errorHandler);
  }
}

export default App;
