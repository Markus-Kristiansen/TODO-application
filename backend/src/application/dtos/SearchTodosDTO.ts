import { z } from 'zod';

export const SearchTodosSchema = z.object({
  searchText: z.string().optional(),
  completed: z
    .string()
    .transform((val) => val === 'true')
    .pipe(z.boolean())
    .optional(),
  tags: z
    .union([z.string(), z.array(z.string())])
    .transform((val) => (typeof val === 'string' ? val.split(',') : val))
    .optional(),

  sortBy: z
    .enum(['title', 'createdAt', 'completed'])
    .optional()
    .default('createdAt'),
  sortOrder: z
    .enum(['asc', 'desc'])
    .optional()
    .default('desc'),

  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a positive integer')
    .transform(Number)
    .pipe(z.number().int().positive())
    .optional()
    .default('1'),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a positive integer')
    .transform(Number)
    .pipe(z.number().int().positive().max(100, 'Limit cannot exceed 100'))
    .optional()
    .default('10'),
});


export type SearchTodosDTO = z.infer<typeof SearchTodosSchema>;
