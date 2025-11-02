import { Todo } from '../types/todo';
import { MdEdit, MdDelete, MdCalendarToday, MdWarning } from 'react-icons/md';
import './TodoCard.css';

interface TodoCardProps {
  todo: Todo;
  onToggleComplete: (id: string, completed: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (todo: Todo) => void;
}

export function TodoCard({ todo, onToggleComplete, onDelete, onEdit }: TodoCardProps) {
  const handleToggleComplete = async () => {
    await onToggleComplete(todo.id, !todo.completed);
  };

  const handleEdit = () => {
    onEdit(todo);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await onDelete(todo.id);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return null;
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isOverdue = () => {
    if (!todo.dueDate || todo.completed) return false;
    return new Date(todo.dueDate) < new Date();
  };

  return (
    <div className={`todo-card ${todo.completed ? 'completed' : ''} ${isOverdue() ? 'overdue' : ''}`}>
      <div className="todo-card-header">
        <div className="todo-card-checkbox">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={handleToggleComplete}
            id={`todo-${todo.id}`}
            aria-label={`Mark task as ${todo.completed ? 'incomplete' : 'complete'}: ${todo.title}`}
          />
          <label htmlFor={`todo-${todo.id}`} className="todo-card-title">
            {todo.title}
          </label>
        </div>
        <div className="todo-card-actions">
          <button
            className="edit-button"
            onClick={handleEdit}
            title="Edit task"
            aria-label={`Edit task: ${todo.title}`}
          >
            <MdEdit />
          </button>
          <button
            className="delete-button"
            onClick={handleDelete}
            title="Delete task"
            aria-label={`Delete task: ${todo.title}`}
          >
            <MdDelete />
          </button>
        </div>
      </div>

      <div className="todo-card-footer">
        <div className="todo-card-meta">
          {todo.dueDate && (
            <span className={`due-date ${isOverdue() ? 'overdue-text' : ''}`}>
              {isOverdue() ? <MdWarning /> : <MdCalendarToday />}
              {formatDate(todo.dueDate)}
            </span>
          )}
        </div>

        {todo.tags.length > 0 && (
          <div className="todo-card-tags">
            {todo.tags.map((tag, index) => (
              <span key={index} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
