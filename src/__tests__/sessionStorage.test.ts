import { describe, expect, it, vi } from 'vitest';
import { loadTodos, saveTodos, isValidTodos } from '../utils/sessionStorage';
import type { Todo } from '../types/Todo';

function mockSessionStorage() {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  } as unknown as Storage;
}

describe('sessionStorage utils', () => {
  const originalSessionStorage = window.sessionStorage;

  beforeEach(() => {
    // @ts-expect-error – we’re overriding for tests
    window.sessionStorage = mockSessionStorage();
  });

  afterEach(() => {
    // @ts-expect-error restore
    window.sessionStorage = originalSessionStorage;
  });

  it('validates todo array correctly', () => {
    const bad = [{ id: 1 }];
    expect(isValidTodos(bad)).toBe(false);
    const good: Todo[] = [
      {
        id: '1',
        title: 't',
        description: 'd',
        completed: false,
        createdAt: new Date(),
      },
    ];
    // @ts-expect-error using unknown input
    expect(isValidTodos(good)).toBe(true);
  });

  it('loadTodos returns [] when nothing stored', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('loadTodos returns parsed todos when valid JSON stored', () => {
    const todos: Todo[] = [
      {
        id: '1',
        title: 'Hello',
        description: '',
        completed: false,
        createdAt: new Date('2020-01-01'),
      },
    ];
    window.sessionStorage.setItem('todos', JSON.stringify(todos));
    const loaded = loadTodos();
    expect(loaded[0].id).toBe('1');
    expect(loaded[0].createdAt).toBeInstanceOf(Date);
  });

  it('loadTodos wipes key & returns [] on invalid JSON', () => {
    window.sessionStorage.setItem('todos', 'not-json');
    const result = loadTodos();
    expect(result).toEqual([]);
    expect(window.sessionStorage.getItem('todos')).toBeNull();
  });

  it('saveTodos throws when quota exceeded', () => {
    // mock setItem to throw
    const err = new DOMException('Quota exceeded', 'QuotaExceededError');
    window.sessionStorage.setItem = vi.fn(() => {
      throw err;
    });

    expect(() => saveTodos([])).toThrow(err);
  });
});

