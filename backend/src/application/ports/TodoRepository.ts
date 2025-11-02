import { Todo, TodoEntity } from '../../domain/entities/Todo';

/**
 * Filter options for searching TODOs
 */
export interface TodoFilters {
  completed?: boolean;
  searchText?: string; // Search in title and description
  tags?: string[]; // Filter by tags (todos must have at least one of these tags)
}

/**
 * Pagination options
 */
export interface PaginationOptions {
  page: number;
  limit: number;
}

/**
 * Sort options
 */
export interface SortOptions {
  field: 'createdAt' | 'title' | 'completed';
  order: 'asc' | 'desc';
}

/**
 * Port/Contract for TODO repository operations
 * This interface defines the contract that any adapter must implement
 * (MongoDB, PostgreSQL, In-Memory, etc.)
 *
 * Note: Repository works with rich domain entities (TodoEntity) following DDD principles
 */
export interface TodoRepository {
  /**
   * Create a new TODO
   * @param todo - The TODO data to create
   * @returns The created TodoEntity with generated ID
   */
  create(todo: Omit<Todo, 'id'>): Promise<TodoEntity>;

  /**
   * Find a TODO by ID
   * @param id - The TODO ID
   * @returns The TodoEntity if found, null otherwise
   */
  findById(id: string): Promise<TodoEntity | null>;

  /**
   * Find all TODOs
   * @returns Array of all TodoEntities
   */
  findAll(): Promise<TodoEntity[]>;

  /**
   * Update an existing TODO
   * @param id - The TODO ID
   * @param todo - Partial TODO data to update
   * @returns The updated TodoEntity
   */
  update(id: string, todo: Partial<Omit<Todo, 'id'>>): Promise<TodoEntity>;

  /**
   * Delete a TODO by ID
   * @param id - The TODO ID
   * @returns void
   */
  delete(id: string): Promise<void>;

  /**
   * Search TODOs with flexible filters
   * @param filters - Filter criteria (completed, searchText)
   * @param sort - Optional sorting
   * @param pagination - Optional pagination
   * @returns Array of filtered TodoEntities
   */
  search(
    filters: TodoFilters,
    sort?: SortOptions,
    pagination?: PaginationOptions
  ): Promise<TodoEntity[]>;

  /**
   * Get total count of TODOs matching filters (useful for pagination)
   * @param filters - Filter criteria
   * @returns Total count
   */
  count(filters?: TodoFilters): Promise<number>;
}
