import { z } from 'zod';

export const UpdateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title must be at least 1 character long')
    .max(140, 'Title must not exceed 140 characters')
    .trim()
    .optional(),
  completed: z
    .boolean({
      invalid_type_error: 'Completed must be a boolean value',
    })
    .optional(),
  dueDate: z
    .string()
    .datetime('Due date must be a valid ISO 8601 date-time')
    .nullable()
    .optional(),
  tags: z
    .array(
      z
        .string()
        .min(1, 'Tag cannot be empty')
        .max(50, 'Tag cannot exceed 50 characters')
    )
    .optional(),
});


export type UpdateTodoDTO = z.infer<typeof UpdateTodoSchema>;
