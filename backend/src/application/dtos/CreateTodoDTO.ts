import { z } from 'zod';

export const CreateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Title must be at least 1 character long')
    .max(140, 'Title must not exceed 140 characters')
    .trim(),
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
    .optional()
    .default([]),
});

export type CreateTodoDTO = z.infer<typeof CreateTodoSchema>;
