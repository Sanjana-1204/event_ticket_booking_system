import { App } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { validateEnv } from './config/env';

async function startServer(): Promise<void> {
  const env = validateEnv();

  await connectDatabase();

  const application = new App(env);

  const server = application.app.listen(env.PORT, () => {
    console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch(async (error: unknown) => {
  console.error('Failed to start server:', error);
  await disconnectDatabase();
  process.exit(1);
});
