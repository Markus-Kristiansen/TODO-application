import { MongoClient, ServerApiVersion } from 'mongodb';
import { logger } from '../../common/logger';

/**
 * Handles connection to MongoDB database
 */
export class MongoConnection {
  private static client: MongoClient | null = null;

  static async connect(uri: string): Promise<MongoClient> {
    if (this.client) {
      return this.client;
    }

    try {
      // Create a MongoClient with Stable API version
      this.client = new MongoClient(uri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true,
        },
      });

      // Connect the client to the server
      await this.client.connect();

      // Send a ping to check for successful connection
      await this.client.db('admin').command({ ping: 1 });
      logger.info('Successfully connected to MongoDB');

      return this.client;
    } catch (error) {
      logger.error({ err: error }, 'Failed to connect to MongoDB');
      throw error;
    }
  }

  /**
   * Get existing MongoDB client
   * @returns MongoClient instance or null
   */
  static getClient(): MongoClient | null {
    return this.client;
  }

  /**
   * Close MongoDB connection
   */
  static async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      logger.info('Disconnected from MongoDB');
    }
  }
}
