/**
 * Todo interface matching backend entity
 * Used for type safety across the frontend application
 */
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  dueDate: Date | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date | null;
}

/**
 * DTO for creating a new Todo
 * Only includes fields that the user can set
 */
export interface CreateTodoDto {
  title: string;
  dueDate?: Date | null;
  tags?: string[];
}

/**
 * DTO for updating an existing Todo
 * All fields are optional
 */
export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
  dueDate?: Date | null;
  tags?: string[];
}

/**
 * Search/Filter parameters for querying todos
 */
export interface SearchTodosParams {
  searchText?: string;
  completed?: boolean;
  tags?: string[];
  sortBy?: 'title' | 'createdAt' | 'completed';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

/**
 * Response from search endpoint
 */
export interface SearchTodosResponse {
  todos: Todo[];
  total: number;
}
