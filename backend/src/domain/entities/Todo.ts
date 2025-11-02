export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  dueDate: Date | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date | null;
}

export class TodoEntity implements Todo {
  private constructor(
    private readonly _id: string,
    private _title: string,
    private _completed: boolean,
    private _dueDate: Date | null,
    private _tags: string[],
    private readonly _createdAt: Date,
    private _updatedAt: Date | null
  ) {}

  get id(): string {
    return this._id;
  }

  get title(): string {
    return this._title;
  }

  get completed(): boolean {
    return this._completed;
  }

  get dueDate(): Date | null {
    return this._dueDate;
  }

  get tags(): string[] {
    return [...this._tags];
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date | null {
    return this._updatedAt;
  }

  // Factory for creating new todos
  static create(
    title: string,
    dueDate: Date | null = null,
    tags: string[] = []
  ): TodoEntity {
    return new TodoEntity(
      '',
      title,
      false,
      dueDate,
      tags,
      new Date(),
      null
    );
  }

  // Factory for loading todos from database
  static reconstitute(
    id: string,
    title: string,
    completed: boolean,
    dueDate: Date | null,
    tags: string[],
    createdAt: Date,
    updatedAt: Date | null
  ): TodoEntity {
    return new TodoEntity(id, title, completed, dueDate, tags, createdAt, updatedAt);
  }

  markAsCompleted(): void {
    if (this._completed) {
      throw new Error('Todo is already completed');
    }
    this._completed = true;
  }

  markAsIncomplete(): void {
    if (!this._completed) {
      throw new Error('Todo is already incomplete');
    }
    this._completed = false;
  }

  updateTitle(newTitle: string): void {
    if (!newTitle || newTitle.trim().length === 0) {
      throw new Error('Title cannot be empty');
    }
    this._title = newTitle;
  }

  setDueDate(dueDate: Date | null): void {
    this._dueDate = dueDate;
  }

  addTag(tag: string): void {
    if (!tag || tag.trim().length === 0) {
      throw new Error('Tag cannot be empty');
    }
    if (tag.length > 50) {
      throw new Error('Tag cannot exceed 50 characters');
    }
    if (!this._tags.includes(tag)) {
      this._tags.push(tag);
    }
  }

  removeTag(tag: string): void {
    this._tags = this._tags.filter((t) => t !== tag);
  }

  setTags(tags: string[]): void {
    for (const tag of tags) {
      if (!tag || tag.trim().length === 0) {
        throw new Error('Tag cannot be empty');
      }
      if (tag.length > 50) {
        throw new Error('Tag cannot exceed 50 characters');
      }
    }
    this._tags = [...tags];
  }

  update(updates: {
    title?: string;
    completed?: boolean;
    dueDate?: Date | null;
    tags?: string[];
  }): void {
    if (updates.title !== undefined) {
      this.updateTitle(updates.title);
    }

    if (updates.completed !== undefined) {
      if (updates.completed) {
        this.markAsCompleted();
      } else {
        this.markAsIncomplete();
      }
    }

    if (updates.dueDate !== undefined) {
      this.setDueDate(updates.dueDate);
    }

    if (updates.tags !== undefined) {
      this.setTags(updates.tags);
    }

    this._updatedAt = new Date();
  }

  toJSON(): Todo {
    return {
      id: this._id,
      title: this._title,
      completed: this._completed,
      dueDate: this._dueDate,
      tags: [...this._tags],
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }
}
