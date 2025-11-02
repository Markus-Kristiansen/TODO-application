import { Request, Response, NextFunction } from 'express';
import { TodoService } from '../../../application/services/TodoService';

const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export class TodoController {
  constructor(private todoService: TodoService) {}

  createTodo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const todo = await this.todoService.createTodo(req.body);
    res.status(201).json(todo);
  });

  getTodoById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const todo = await this.todoService.getTodoById(id);
    res.status(200).json(todo);
  });

  getAllTodos = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
    const todos = await this.todoService.getAllTodos();
    res.status(200).json(todos);
  });

  updateTodo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const todo = await this.todoService.updateTodo(id, req.body);
    res.status(200).json(todo);
  });

  deleteTodo = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    await this.todoService.deleteTodo(id);
    res.status(204).send();
  });

  searchTodos = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const result = await this.todoService.searchTodos(req.query as any);
    res.status(200).json(result);
  });

  markAsCompleted = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const todo = await this.todoService.markAsCompleted(id);
    res.status(200).json(todo);
  });

  markAsIncomplete = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const todo = await this.todoService.markAsIncomplete(id);
    res.status(200).json(todo);
  });
}
