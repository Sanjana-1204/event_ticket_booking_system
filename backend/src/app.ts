import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { Env } from './config/env';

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
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
  }

  private initializeRoutes(): void {
    const apiRouter = express.Router();

    apiRouter.get('/health', (_req, res) => {
      res.status(200).json({ status: 'ok' });
    });

    this.app.use('/api', apiRouter);
  }

  private initializeErrorHandling(): void {
    // Error-handling middleware will be registered here incrementally via TDD.
  }
}

export default App;
