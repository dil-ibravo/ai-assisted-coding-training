import React, { useState, useEffect } from 'react';
import type { Todo } from '../types/Todo';
import { v4 as uuidv4 } from 'uuid';
import { TodoContext } from './TodoContextType';
import { loadTodos, saveTodos } from '../utils/sessionStorage';
import { Toast } from '../components/Toast/Toast';

export const TodoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Hydrate from sessionStorage on first render
  const [todos, setTodos] = useState<Todo[]>(() => loadTodos());

  const addTodo = (title: string, description: string) => {
    const newTodo: Todo = {
      id: uuidv4(),
      title,
      description,
      completed: false,
      createdAt: new Date(),
    };
    setTodos(prev => [...prev, newTodo]);
  };

  const editTodo = (id: string, updates: Partial<Todo>) => {
    setTodos(prev => prev.map(todo => (todo.id === id ? { ...todo, ...updates } : todo)));
  };

  const toggleTodoCompletion = (id: string) => {
    setTodos(prev => prev.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // Persist to sessionStorage on every change
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  useEffect(() => {
    try {
      saveTodos(todos);
    } catch (err: unknown) {
      if (
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.message.includes('quota'))
      ) {
        console.warn('Storage quota exceeded – your latest changes may not be saved.');
        setQuotaExceeded(true);
      }
    }
  }, [todos]);

  return (
    <TodoContext.Provider value={{ todos, addTodo, editTodo, toggleTodoCompletion, deleteTodo }}>
      {children}
      <Toast
        open={quotaExceeded}
        message="Storage quota exceeded – your latest changes may not be saved."
        onClose={() => setQuotaExceeded(false)}
      />
    </TodoContext.Provider>
  );
};

// No re-exports to avoid react-refresh/only-export-components error
