import { Collection, MongoClient, ObjectId } from 'mongodb';
import { Todo, TodoEntity } from '../../domain/entities/Todo';
import {
  TodoRepository,
  TodoFilters,
  SortOptions,
  PaginationOptions,
} from '../../application/ports/TodoRepository';
import { NotFoundError, DatabaseError } from '../../common/errors';
import { createLogger } from '../../common/logger';

export class MongoTodoRepository implements TodoRepository {
  private collection: Collection;
  private logger = createLogger({ component: 'MongoTodoRepository' });

  constructor(client: MongoClient, dbName: string) {
    this.collection = client.db(dbName).collection('todos');
  }

  async create(todo: Omit<Todo, 'id'>): Promise<TodoEntity> {
    try {
      const result = await this.collection.insertOne({
        title: todo.title,
        completed: todo.completed,
        dueDate: todo.dueDate,
        tags: todo.tags,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt,
      });

      return TodoEntity.reconstitute(
        result.insertedId.toString(),
        todo.title,
        todo.completed,
        todo.dueDate,
        todo.tags,
        todo.createdAt,
        todo.updatedAt
      );
    } catch (error) {
      this.logger.error({ err: error, title: todo.title }, 'Failed to create todo');
      throw new DatabaseError('create', 'Failed to create todo');
    }
  }

  async findById(id: string): Promise<TodoEntity | null> {
    try {
      const doc = await this.collection.findOne({ _id: new ObjectId(id) });
      return doc ? this.mapToTodo(doc) : null;
    } catch (error) {
      this.logger.error({ err: error, id }, 'Failed to find todo');
      throw new DatabaseError('findById', 'Failed to find todo');
    }
  }

  async findAll(): Promise<TodoEntity[]> {
    const docs = await this.collection.find().toArray();
    return docs.map((doc) => this.mapToTodo(doc));
  }

  async update(id: string, todo: Partial<Omit<Todo, 'id'>>): Promise<TodoEntity> {
    try {
      const result = await this.collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: todo },
        { returnDocument: 'after' }
      );

      if (!result) {
        this.logger.warn({ id }, 'Todo not found');
        throw new NotFoundError('Todo', id);
      }

      return this.mapToTodo(result);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      this.logger.error({ err: error, id }, 'Failed to update todo');
      throw new DatabaseError('update', 'Failed to update todo');
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.collection.deleteOne({ _id: new ObjectId(id) });

      if (result.deletedCount === 0) {
        this.logger.warn({ id }, 'Todo not found');
        throw new NotFoundError('Todo', id);
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      this.logger.error({ err: error, id }, 'Failed to delete todo');
      throw new DatabaseError('delete', 'Failed to delete todo');
    }
  }

  async search(
    filters: TodoFilters,
    sort?: SortOptions,
    pagination?: PaginationOptions
  ): Promise<TodoEntity[]> {
    try {
      const query = this.buildQuery(filters);
      let cursor = this.collection.find(query);

      if (sort) {
        const sortOrder = sort.order === 'asc' ? 1 : -1;
        cursor = cursor.sort({ [sort.field]: sortOrder });
      }

      if (pagination) {
        const skip = (pagination.page - 1) * pagination.limit;
        cursor = cursor.skip(skip).limit(pagination.limit);
      }

      const docs = await cursor.toArray();
      return docs.map((doc) => this.mapToTodo(doc));
    } catch (error) {
      this.logger.error({ err: error, filters }, 'Search failed');
      throw new DatabaseError('search', 'Failed to search todos');
    }
  }

  async count(filters?: TodoFilters): Promise<number> {
    const query = filters ? this.buildQuery(filters) : {};
    return await this.collection.countDocuments(query);
  }

  private buildQuery(filters: TodoFilters): Record<string, unknown> {
    const query: Record<string, unknown> = {};

    if (filters.completed !== undefined) {
      query.completed = filters.completed;
    }

    if (filters.searchText) {
      query.$or = [
        { title: { $regex: filters.searchText, $options: 'i' } },
        { tags: { $elemMatch: { $regex: filters.searchText, $options: 'i' } } },
      ];
    }

    // MongoDB $in operator matches any tag in the array
    if (filters.tags && filters.tags.length > 0) {
      query.tags = { $in: filters.tags };
    }

    return query;
  }

  private mapToTodo(doc: unknown): TodoEntity {
    const d = doc as {
      _id: ObjectId;
      title: string;
      completed: boolean;
      dueDate: Date | null;
      tags: string[];
      createdAt: Date;
      updatedAt: Date | null;
    };

    return TodoEntity.reconstitute(
      d._id.toString(),
      d.title,
      d.completed,
      d.dueDate,
      d.tags || [],
      d.createdAt,
      d.updatedAt
    );
  }
}
