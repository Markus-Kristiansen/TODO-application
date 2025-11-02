import { useState, FormEvent, useEffect, useRef } from 'react';
import { CreateTodoDto, Todo } from '../types/todo';
import { MdClose } from 'react-icons/md';
import './CreateTaskModal.css';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTask: (task: CreateTodoDto) => Promise<void>;
  editTodo?: Todo | null;
  onEditTask?: (id: string, task: CreateTodoDto) => Promise<void>;
}

export function CreateTaskModal({
  isOpen,
  onClose,
  onCreateTask,
  editTodo = null,
  onEditTask
}: CreateTaskModalProps) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Auto-focus the title input when modal opens
      setTimeout(() => titleInputRef.current?.focus(), 100);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isLoading]);

  // Populate form when editing
  useEffect(() => {
    if (editTodo) {
      setTitle(editTodo.title);

      // Format date for date input
      if (editTodo.dueDate) {
        const date = new Date(editTodo.dueDate);
        const formatted = date.toISOString().slice(0, 10);
        setDueDate(formatted);
      } else {
        setDueDate('');
      }

      setTags(editTodo.tags.join(', '));
    } else {
      // Reset form when not editing
      setTitle('');
      setDueDate('');
      setTags('');
    }
    setError(null);
  }, [editTodo, isOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setIsLoading(true);

    try {
      const taskData: CreateTodoDto = {
        title: title.trim(),
        dueDate: dueDate ? new Date(dueDate) : null,
        tags: tags
          .split(',')
          .map(tag => tag.trim())
          .filter(tag => tag.length > 0),
      };

      if (editTodo && onEditTask) {
        // Edit mode
        await onEditTask(editTodo.id, taskData);
      } else {
        // Create mode
        await onCreateTask(taskData);
      }

      // Reset form
      setTitle('');
      setDueDate('');
      setTags('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${editTodo ? 'update' : 'create'} task`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setTitle('');
      setDueDate('');
      setTags('');
      setError(null);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="modal-title">{editTodo ? 'Edit Task' : 'Create New Task'}</h2>
          <button
            className="close-button"
            onClick={handleClose}
            disabled={isLoading}
            type="button"
            aria-label="Close modal"
          >
            <MdClose />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">
              Title <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              ref={titleInputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="dueDate">Due Date</label>
            <input
              type="date"
              id="dueDate"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags</label>
            <input
              type="text"
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Enter tags separated by commas (e.g., work, urgent)"
              disabled={isLoading}
            />
            <small className="form-hint">Separate multiple tags with commas</small>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="modal-actions">
            <button
              type="button"
              className="button-secondary"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button-primary"
              disabled={isLoading}
            >
              {isLoading
                ? (editTodo ? 'Updating...' : 'Creating...')
                : (editTodo ? 'Update' : 'Create')
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
