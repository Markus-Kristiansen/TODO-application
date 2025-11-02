import { useState, useEffect } from 'react';
import { MdAdd, MdSearch, MdClose } from 'react-icons/md';
import './App.css';
import { CreateTaskModal } from './components/CreateTaskModal';
import { TodoCard } from './components/TodoCard';
import { Todo, CreateTodoDto } from './types/todo';
import { todoService } from './services/todoService';

type FilterType = 'all' | 'active' | 'completed';
type SortByType = 'title' | 'createdAt' | 'completed';
type SortOrderType = 'asc' | 'desc';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortByType>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrderType>('desc');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load todos when search/filter/sort/pagination parameters change
  useEffect(() => {
    loadTodos();
  }, [searchQuery, filter, sortBy, sortOrder, page]);

  const loadTodos = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build search parameters based on current state
      const completed = filter === 'all' ? undefined : filter === 'completed';

      const result = await todoService.searchTodos({
        searchText: searchQuery || undefined,
        completed,
        sortBy,
        sortOrder,
        page,
        limit,
      });

      setTodos(result.todos);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load todos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async (taskData: CreateTodoDto) => {
    await todoService.createTodo(taskData);
    // Reload todos to get fresh data from server
    loadTodos();
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleEditTask = async (id: string, taskData: CreateTodoDto) => {
    await todoService.updateTodo(id, taskData);
    setEditingTodo(null);
    // Reload todos to get fresh data from server
    loadTodos();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTodo(null);
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      completed
        ? await todoService.markAsCompleted(id)
        : await todoService.markAsIncomplete(id);
      // Reload todos to get fresh data from server
      loadTodos();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update todo');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await todoService.deleteTodo(id);
      // Reload todos to get fresh data from server
      loadTodos();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete todo');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setPage(1); // Reset to first page when clearing search
  };

  const handleFilterChange = (newFilter: FilterType) => {
    setFilter(newFilter);
    setPage(1); // Reset to first page when changing filter
  };

  const handleSortChange = (newSortBy: SortByType) => {
    if (newSortBy === sortBy) {
      // Toggle sort order if clicking the same field
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc'); // Default to descending for new sort field
    }
    setPage(1); // Reset to first page when changing sort
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="App">
      <header className="app-header">
        <h1>TODO Application</h1>
        <button
          className="button-primary create-task-button"
          onClick={() => setIsModalOpen(true)}
        >
          <MdAdd /> Create Task
        </button>
      </header>

      <div className="filter-buttons">
        <button
          className={`filter-button ${filter === 'all' ? 'active' : ''}`}
          onClick={() => handleFilterChange('all')}
        >
          All Tasks
        </button>
        <button
          className={`filter-button ${filter === 'active' ? 'active' : ''}`}
          onClick={() => handleFilterChange('active')}
        >
          Active
        </button>
        <button
          className={`filter-button ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => handleFilterChange('completed')}
        >
          Completed
        </button>
      </div>

      <div className="search-container">
        <div className="search-bar">
          <MdSearch className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title or tags..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1); // Reset to first page when searching
            }}
            aria-label="Search tasks by title or tags"
          />
          {searchQuery && (
            <button
              className="search-clear-button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              title="Clear search"
            >
              <MdClose />
            </button>
          )}
        </div>
        <div className="search-info">
          {searchQuery && (
            <p className="search-results-text">
              Found {total} {total === 1 ? 'task' : 'tasks'}
            </p>
          )}
        </div>
      </div>

      <div className="sort-container">
        <label htmlFor="sort-select">Sort by:</label>
        <select
          id="sort-select"
          className="sort-select"
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value as SortByType)}
        >
          <option value="createdAt">Date Created</option>
          <option value="title">Title</option>
          <option value="completed">Status</option>
        </select>
        <button
          className="sort-order-button"
          onClick={() => {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
            setPage(1);
          }}
          title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
        >
          {sortOrder === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      <main className="app-main">
        {isLoading && <div className="loading">Loading tasks...</div>}

        {error && (
          <div className="error-banner">
            {error}
            <button onClick={loadTodos}>Retry</button>
          </div>
        )}

        {!isLoading && !error && total === 0 && !searchQuery && filter === 'all' && (
          <div className="empty-state">
            <p>No tasks yet. Create your first task to get started!</p>
          </div>
        )}

        {!isLoading && !error && total === 0 && (searchQuery || filter !== 'all') && (
          <div className="empty-state">
            {searchQuery ? (
              <p>No tasks found matching "{searchQuery}"</p>
            ) : (
              <p>
                {filter === 'active' && 'No active tasks. All tasks are completed!'}
                {filter === 'completed' && 'No completed tasks yet. Start completing some tasks!'}
              </p>
            )}
          </div>
        )}

        {!isLoading && !error && todos.length > 0 && (
          <>
            <div className="todos-grid">
              {todos.map(todo => (
                <TodoCard
                  key={todo.id}
                  todo={todo}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-button"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </button>

                <div className="pagination-info">
                  Page {page} of {totalPages} ({total} total {total === 1 ? 'task' : 'tasks'})
                </div>

                <button
                  className="pagination-button"
                  onClick={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onCreateTask={handleCreateTask}
        editTodo={editingTodo}
        onEditTask={handleEditTask}
      />
    </div>
  );
}

export default App;
