import { config } from './config';
import { MongoConnection } from './adapters/outbound/MongoConnection';
import { MongoTodoRepository } from './adapters/outbound/MongoTodoRepository';
import { TodoService } from './application/services/TodoService';
import { TodoController } from './adapters/inbound/http/TodoController';
import { createApp } from './adapters/inbound/http/app';
import { createRoutes } from './adapters/inbound/http/routes';
import { errorHandler } from './adapters/inbound/http/middleware';
import { logger } from './common/logger';

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error: Error) => {
  logger.fatal({ err: error }, 'Uncaught Exception');
  process.exit(1);
});

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason: unknown) => {
  logger.fatal({ reason }, 'Unhandled Promise Rejection');
  process.exit(1);
});

/**
 * Application bootstrap and dependency injection
 */
async function main() {
  try {
    logger.info('Starting TODO Application...');

    // 1. Connect to MongoDB
    logger.info('Connecting to MongoDB...');
    const mongoClient = await MongoConnection.connect(config.mongodb.uri);
    logger.info('MongoDB connected successfully');

    // 2. Create repository (outbound adapter)
    const todoRepository = new MongoTodoRepository(
      mongoClient,
      config.mongodb.dbName
    );

    // 3. Create service (business logic)
    const todoService = new TodoService(todoRepository);

    // 4. Create controller (inbound adapter)
    const todoController = new TodoController(todoService);

    // 5. Create Express app and routes
    const app = createApp();
    const routes = createRoutes(todoController);
    app.use('/api', routes);

    // 6. Add error handler middleware (must be after routes)
    app.use(errorHandler);

    // 7. Start server
    const PORT = config.port;
    app.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          apiUrl: `http://localhost:${PORT}/api`,
          healthUrl: `http://localhost:${PORT}/health`,
        },
        'Server started successfully'
      );
    });

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Shutting down gracefully...');
      await MongoConnection.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received, shutting down gracefully...');
      await MongoConnection.disconnect();
      process.exit(0);
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start application');
    process.exit(1);
  }
}

// Start the application
main();
