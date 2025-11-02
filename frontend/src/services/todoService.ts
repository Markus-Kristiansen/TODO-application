import { Todo, CreateTodoDto, UpdateTodoDto, SearchTodosParams, SearchTodosResponse } from '../types/todo';

const API_BASE_URL = '/api';

/**
 * API Service for TODO CRUD operations
 * All requests go through the Vite proxy to the backend
 */
class TodoService {
  /**
   * Get all todos
   */
  async getAllTodos(): Promise<Todo[]> {
    const response = await fetch(`${API_BASE_URL}/todos`);
    if (!response.ok) {
      throw new Error(`Failed to fetch todos: ${response.statusText}`);
    }
    const data = await response.json();
    // Convert date strings to Date objects
    return data.map(this.parseTodoDates);
  }

  /**
   * Search todos with filters, sorting, and pagination
   */
  async searchTodos(params: SearchTodosParams = {}): Promise<SearchTodosResponse> {
    const queryParams = new URLSearchParams();

    // Add filter parameters
    if (params.searchText) {
      queryParams.append('searchText', params.searchText);
    }
    if (params.completed !== undefined) {
      queryParams.append('completed', String(params.completed));
    }
    if (params.tags && params.tags.length > 0) {
      queryParams.append('tags', params.tags.join(','));
    }

    // Add sort parameters
    if (params.sortBy) {
      queryParams.append('sortBy', params.sortBy);
    }
    if (params.sortOrder) {
      queryParams.append('sortOrder', params.sortOrder);
    }

    // Add pagination parameters
    if (params.page !== undefined) {
      queryParams.append('page', String(params.page));
    }
    if (params.limit !== undefined) {
      queryParams.append('limit', String(params.limit));
    }

    const url = `${API_BASE_URL}/todos/search?${queryParams.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Failed to search todos: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      todos: data.todos.map(this.parseTodoDates),
      total: data.total,
    };
  }

  /**
   * Get a single todo by ID
   */
  async getTodoById(id: string): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch todo: ${response.statusText}`);
    }
    const data = await response.json();
    return this.parseTodoDates(data);
  }

  /**
   * Create a new todo
   */
  async createTodo(dto: CreateTodoDto): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dto),
    });
    if (!response.ok) {
      throw new Error(`Failed to create todo: ${response.statusText}`);
    }
    const data = await response.json();
    return this.parseTodoDates(data);
  }

  /**
   * Update an existing todo
   */
  async updateTodo(id: string, dto: UpdateTodoDto): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dto),
    });
    if (!response.ok) {
      throw new Error(`Failed to update todo: ${response.statusText}`);
    }
    const data = await response.json();
    return this.parseTodoDates(data);
  }

  /**
   * Mark a todo as completed
   */
  async markAsCompleted(id: string): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/todos/${id}/complete`, {
      method: 'PATCH',
    });
    if (!response.ok) {
      throw new Error(`Failed to mark todo as completed: ${response.statusText}`);
    }
    const data = await response.json();
    return this.parseTodoDates(data);
  }

  /**
   * Mark a todo as incomplete
   */
  async markAsIncomplete(id: string): Promise<Todo> {
    const response = await fetch(`${API_BASE_URL}/todos/${id}/incomplete`, {
      method: 'PATCH',
    });
    if (!response.ok) {
      throw new Error(`Failed to mark todo as incomplete: ${response.statusText}`);
    }
    const data = await response.json();
    return this.parseTodoDates(data);
  }

  /**
   * Delete a todo
   */
  async deleteTodo(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(`Failed to delete todo: ${response.statusText}`);
    }
  }

  /**
   * Helper: Parse date strings from JSON to Date objects
   */
  private parseTodoDates(todo: any): Todo {
    return {
      ...todo,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : null,
      createdAt: new Date(todo.createdAt),
      updatedAt: todo.updatedAt ? new Date(todo.updatedAt) : null,
    };
  }
}

// Export singleton instance
export const todoService = new TodoService();
