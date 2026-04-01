import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task, Category } from '../models/models';

const TASKS_KEY      = 'todo_tasks';
const CATEGORIES_KEY = 'todo_categories';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_1', name: 'Personal',  color: '#6C63FF', icon: 'person'    },
  { id: 'cat_2', name: 'Trabajo',   color: '#FF6584', icon: 'briefcase' },
  { id: 'cat_3', name: 'Compras',   color: '#43C59E', icon: 'cart'      },
];

const SAMPLE_TASKS: Task[] = [
  { id: 'task_1', title: 'Revisar correos del trabajo', completed: false, createdAt: new Date().toISOString(), categoryId: 'cat_2', priority: 'high'   },
  { id: 'task_2', title: 'Comprar frutas y verduras',   completed: false, createdAt: new Date().toISOString(), categoryId: 'cat_3', priority: 'medium' },
  { id: 'task_3', title: 'Llamar al médico',            completed: true,  createdAt: new Date().toISOString(), categoryId: 'cat_1', priority: 'high'   },
];

@Injectable({ providedIn: 'root' })
export class StorageService {
  private tasks$      = new BehaviorSubject<Task[]>([]);
  private categories$ = new BehaviorSubject<Category[]>([]);

  constructor() { this.load(); }

  // ── Tasks ────────────────────────────────────────────────────
  getTasks$(): Observable<Task[]>         { return this.tasks$.asObservable(); }
  getCategories$(): Observable<Category[]>{ return this.categories$.asObservable(); }

  addTask(data: Omit<Task, 'id' | 'createdAt'>): void {
    const task: Task = { ...data, id: 'task_' + Date.now(), createdAt: new Date().toISOString() };
    this.saveTasks([...this.tasks$.value, task]);
  }

  updateTask(id: string, changes: Partial<Task>): void {
    this.saveTasks(this.tasks$.value.map(t => t.id === id ? { ...t, ...changes } : t));
  }

  deleteTask(id: string): void {
    this.saveTasks(this.tasks$.value.filter(t => t.id !== id));
  }

  toggleTask(id: string): void {
    const task = this.tasks$.value.find(t => t.id === id);
    if (task) this.updateTask(id, { completed: !task.completed });
  }

  // ── Categories ───────────────────────────────────────────────
  addCategory(data: Omit<Category, 'id'>): void {
    const cat: Category = { ...data, id: 'cat_' + Date.now() };
    this.saveCategories([...this.categories$.value, cat]);
  }

  updateCategory(id: string, changes: Partial<Category>): void {
    this.saveCategories(this.categories$.value.map(c => c.id === id ? { ...c, ...changes } : c));
  }

  deleteCategory(id: string): void {
    this.saveCategories(this.categories$.value.filter(c => c.id !== id));
    this.saveTasks(this.tasks$.value.map(t => t.categoryId === id ? { ...t, categoryId: undefined } : t));
  }

  getCategoryById(id: string): Category | undefined {
    return this.categories$.value.find(c => c.id === id);
  }

  // ── Private ──────────────────────────────────────────────────
  private saveTasks(tasks: Task[]): void {
    this.tasks$.next(tasks);
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }

  private saveCategories(cats: Category[]): void {
    this.categories$.next(cats);
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(cats));
  }

  private load(): void {
    try {
      const rawTasks = localStorage.getItem(TASKS_KEY);
      this.tasks$.next(rawTasks ? JSON.parse(rawTasks) : SAMPLE_TASKS);
      if (!rawTasks) localStorage.setItem(TASKS_KEY, JSON.stringify(SAMPLE_TASKS));

      const rawCats = localStorage.getItem(CATEGORIES_KEY);
      this.categories$.next(rawCats ? JSON.parse(rawCats) : DEFAULT_CATEGORIES);
      if (!rawCats) localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
    } catch {
      this.tasks$.next(SAMPLE_TASKS);
      this.categories$.next(DEFAULT_CATEGORIES);
    }
  }
}
