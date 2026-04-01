export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  categoryId?: string;
  priority?: Priority;
  dueDate?: string;
  notes?: string;
}
