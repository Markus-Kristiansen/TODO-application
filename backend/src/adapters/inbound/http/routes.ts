import { Router } from 'express';
import { TodoController } from './TodoController';
import { validateBody, validateQuery } from './middleware';
import {
  CreateTodoSchema,
  UpdateTodoSchema,
  SearchTodosSchema,
} from '../../../application/dtos';

/**
 * Create and configure API routes with Zod validation middleware
 */
export function createRoutes(todoController: TodoController): Router {
  const router = Router();

  // CRUD operations
  router.post('/todos', validateBody(CreateTodoSchema), todoController.createTodo);
  router.get('/todos', todoController.getAllTodos);
  router.get('/todos/search', validateQuery(SearchTodosSchema), todoController.searchTodos);
  router.get('/todos/:id', todoController.getTodoById);
  router.patch('/todos/:id', validateBody(UpdateTodoSchema), todoController.updateTodo);
  router.delete('/todos/:id', todoController.deleteTodo);

  // Business actions
  router.patch('/todos/:id/complete', todoController.markAsCompleted);
  router.patch('/todos/:id/incomplete', todoController.markAsIncomplete);

  return router;
}
