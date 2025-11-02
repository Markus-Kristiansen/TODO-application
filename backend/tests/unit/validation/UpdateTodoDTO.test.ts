import { UpdateTodoSchema } from '../../../src/application/dtos';

describe('UpdateTodoDTO', () => {
  // PATCH semantics - all fields optional for partial updates
  it('allows partial updates', () => {
    const emptyUpdate = UpdateTodoSchema.safeParse({});
    expect(emptyUpdate.success).toBe(true);

    const titleOnly = UpdateTodoSchema.safeParse({ title: '  New Title  ' });
    expect(titleOnly.success).toBe(true);
    expect(titleOnly.data?.title).toBe('New Title');

    const completedOnly = UpdateTodoSchema.safeParse({ completed: true });
    expect(completedOnly.success).toBe(true);

    const multiple = UpdateTodoSchema.safeParse({
      title: 'Updated',
      completed: true,
      tags: ['urgent']
    });
    expect(multiple.success).toBe(true);
  });

  // Optional doesn't mean invalid - when provided, fields must still be valid
  it('validates fields when provided', () => {
    const emptyTitle = UpdateTodoSchema.safeParse({ title: '' });
    expect(emptyTitle.success).toBe(false);

    const tooLong = UpdateTodoSchema.safeParse({ title: 'a'.repeat(141) });
    expect(tooLong.success).toBe(false);

    // Boolean type enforcement - "true" string isn't a boolean
    const wrongType = UpdateTodoSchema.safeParse({ completed: 'true' });
    expect(wrongType.success).toBe(false);
    expect(wrongType.error?.errors[0].code).toBe('invalid_type');
  });
});
