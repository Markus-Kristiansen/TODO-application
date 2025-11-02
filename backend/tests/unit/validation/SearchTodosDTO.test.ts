import { SearchTodosSchema } from '../../../src/application/dtos';

describe('SearchTodosDTO', () => {
  // Query params come as strings from URL - schema handles type coercion and defaults
  it('applies defaults and coerces types', () => {
    // Empty query gets sensible defaults
    const empty = SearchTodosSchema.safeParse({});
    expect(empty.success).toBe(true);
    expect(empty.data?.sortBy).toBe('createdAt');
    expect(empty.data?.sortOrder).toBe('desc');
    expect(empty.data?.page).toBe(1);
    expect(empty.data?.limit).toBe(10);

    // URL params are strings - Zod converts them
    const withPagination = SearchTodosSchema.safeParse({
      page: '5',
      limit: '20'
    });
    expect(withPagination.success).toBe(true);
    expect(withPagination.data?.page).toBe(5);
    expect(withPagination.data?.limit).toBe(20);

    // Boolean coercion for query params
    const withCompleted = SearchTodosSchema.safeParse({ completed: 'true' });
    expect(withCompleted.success).toBe(true);
    expect(withCompleted.data?.completed).toBe(true);
  });

  // Constraints prevent malformed queries and DoS via excessive limits
  it('enforces constraints', () => {
    // Only allow valid sort fields to prevent database errors
    const badSort = SearchTodosSchema.safeParse({ sortBy: 'invalid' });
    expect(badSort.success).toBe(false);

    // Page numbers start at 1, not 0
    const zeroPage = SearchTodosSchema.safeParse({ page: '0' });
    expect(zeroPage.success).toBe(false);

    const negativePage = SearchTodosSchema.safeParse({ page: '-1' });
    expect(negativePage.success).toBe(false);

    // Cap limit at 100 to prevent requesting millions of records
    const tooMany = SearchTodosSchema.safeParse({ limit: '101' });
    expect(tooMany.success).toBe(false);

    // But exactly 100 is allowed (boundary test)
    const maxLimit = SearchTodosSchema.safeParse({ limit: '100' });
    expect(maxLimit.success).toBe(true);
  });
});
