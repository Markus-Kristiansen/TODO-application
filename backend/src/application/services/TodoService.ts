import { TodoRepository, TodoFilters, SortOptions, PaginationOptions } from '../ports/TodoRepository';
import { Todo, TodoEntity } from '../../domain/entities/Todo';
import { CreateTodoDTO, UpdateTodoDTO, SearchTodosDTO } from '../dtos';
import { NotFoundError } from '../../common/errors';
import { createLogger } from '../../common/logger';

export class TodoService {
  private logger = createLogger({ component: 'TodoService' });

  constructor(private todoRepository: TodoRepository) {}

  async createTodo(dto: CreateTodoDTO): Promise<Todo> {
    const dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    const todoEntity = TodoEntity.create(dto.title, dueDate, dto.tags || []);

    return await this.todoRepository.create(todoEntity.toJSON());
  }

  async getTodoById(id: string): Promise<Todo> {
    const todo = await this.todoRepository.findById(id);

    if (!todo) {
      this.logger.warn({ id }, 'Todo not found');
      throw new NotFoundError('Todo', id);
    }

    return todo;
  }

  async getAllTodos(): Promise<Todo[]> {
    return await this.todoRepository.findAll();
  }

  async updateTodo(id: string, dto: UpdateTodoDTO): Promise<Todo> {
    const todoEntity = await this.todoRepository.findById(id);
    if (!todoEntity) {
      this.logger.warn({ id }, 'Todo not found');
      throw new NotFoundError('Todo', id);
    }

    const dueDate = dto.dueDate !== undefined
      ? (dto.dueDate ? new Date(dto.dueDate) : null)
      : undefined;

    todoEntity.update({
      ...(dto.title !== undefined && { title: dto.title }),
      ...(dto.completed !== undefined && { completed: dto.completed }),
      ...(dueDate !== undefined && { dueDate }),
      ...(dto.tags !== undefined && { tags: dto.tags }),
    });

    return await this.todoRepository.update(id, todoEntity.toJSON());
  }

  async deleteTodo(id: string): Promise<void> {
    const existingTodo = await this.todoRepository.findById(id);
    if (!existingTodo) {
      this.logger.warn({ id }, 'Todo not found');
      throw new NotFoundError('Todo', id);
    }

    await this.todoRepository.delete(id);
  }

  async searchTodos(dto: SearchTodosDTO): Promise<{ todos: Todo[]; total: number }> {
    const filters: TodoFilters = {
      ...(dto.searchText && { searchText: dto.searchText }),
      ...(dto.completed !== undefined && { completed: dto.completed }),
      ...(dto.tags && dto.tags.length > 0 && { tags: dto.tags }),
    };

    const sort: SortOptions | undefined = dto.sortBy
      ? {
          field: dto.sortBy,
          order: dto.sortOrder || 'desc',
        }
      : undefined;

    const pagination: PaginationOptions | undefined = dto.page && dto.limit
      ? {
          page: dto.page,
          limit: dto.limit,
        }
      : undefined;

    const [todos, total] = await Promise.all([
      this.todoRepository.search(filters, sort, pagination),
      this.todoRepository.count(filters)
    ]);

    return { todos, total };
  }

  async getTodoCount(filters?: TodoFilters): Promise<number> {
    return await this.todoRepository.count(filters);
  }

  async markAsCompleted(id: string): Promise<Todo> {
    const todoEntity = await this.todoRepository.findById(id);
    if (!todoEntity) {
      this.logger.warn({ id }, 'Todo not found');
      throw new NotFoundError('Todo', id);
    }

    todoEntity.markAsCompleted();

    return await this.todoRepository.update(id, {
      completed: todoEntity.completed,
    });
  }

  async markAsIncomplete(id: string): Promise<Todo> {
    const todoEntity = await this.todoRepository.findById(id);
    if (!todoEntity) {
      this.logger.warn({ id }, 'Todo not found');
      throw new NotFoundError('Todo', id);
    }

    todoEntity.markAsIncomplete();

    return await this.todoRepository.update(id, {
      completed: todoEntity.completed,
    });
  }
}