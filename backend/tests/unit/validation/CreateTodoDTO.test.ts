import { CreateTodoSchema } from '../../../src/application/dtos';

describe('CreateTodoDTO', () => {
  // Test automatic transformations - Zod should clean user input
  it('accepts valid input and trims whitespace', () => {
    const result = CreateTodoSchema.safeParse({
      title: '  Buy groceries  ',
    });

    expect(result.success).toBe(true);
    expect(result.data?.title).toBe('Buy groceries');
    expect(result.data?.tags).toEqual([]);
  });

  // Title is required - API should reject requests without it
  it('rejects missing title', () => {
    const result = CreateTodoSchema.safeParse({});

    expect(result.success).toBe(false);
    expect(result.error?.errors[0].path).toContain('title');
  });

  // Empty strings aren't valid titles - prevents creating useless todos
  it('rejects empty title', () => {
    const result = CreateTodoSchema.safeParse({ title: '' });

    expect(result.success).toBe(false);
    expect(result.error?.errors[0].message).toContain('at least 1 character');
  });

  // 140 char limit matches Twitter-style constraint for focused tasks
  it('rejects title over 140 characters', () => {
    const result = CreateTodoSchema.safeParse({
      title: 'a'.repeat(141)
    });

    expect(result.success).toBe(false);
    expect(result.error?.errors[0].code).toBe('too_big');
  });

  // Type safety - title must be string, not number/object/etc
  it('rejects wrong type for title', () => {
    const result = CreateTodoSchema.safeParse({ title: 123 });

    expect(result.success).toBe(false);
    expect(result.error?.errors[0].code).toBe('invalid_type');
  });
});
