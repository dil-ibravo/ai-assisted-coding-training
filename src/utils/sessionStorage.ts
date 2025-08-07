import type { Todo } from '../types/Todo';

const STORAGE_KEY = 'todos';

/**
 * Type-guard + structural validation for the stored JSON.
 * We purposefully keep the rules minimal – just enough to avoid crashes.
 */
export function isValidTodos(data: unknown): data is Todo[] {
  if (!Array.isArray(data)) return false;
  return data.every(item => {
    return (
      typeof item === 'object' &&
      item !== null &&
      typeof (item as any).id === 'string' &&
      typeof (item as any).title === 'string' &&
      typeof (item as any).completed === 'boolean'
    );
  });
}

/**
 * Load and deserialize todos from sessionStorage.
 * – Falls back to [] on parse error, validation failure, or missing key.
 * – Clears the corrupted key to avoid repeated failures.
 */
export function loadTodos(): Todo[] {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!isValidTodos(parsed)) throw new Error('Invalid payload');

    // Re-hydrate createdAt → Date
    return parsed.map((t: any) => ({
      ...t,
      createdAt: new Date(t.createdAt ?? Date.now()),
    }));
  } catch (err) {
    // Wipe the key so we don't repeatedly trip the error path.
    window.sessionStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

/**
 * Stringify & save todos to sessionStorage.
 * May throw, e.g. when storage quota is exceeded.
 */
export function saveTodos(todos: Todo[]): void {
  // Convert Date → ISO string so JSON.stringify doesn’t lose information.
  const serialisable = todos.map(t => ({ ...t, createdAt: t.createdAt.toISOString?.() ?? t.createdAt }));
  const payload = JSON.stringify(serialisable);
  window.sessionStorage.setItem(STORAGE_KEY, payload);
}

