import axios from 'axios';
import { Todo } from '../types/todo';

const api = axios.create({
  baseURL: 'https://YOUR_MOCK_OR_BACKEND_URL/api',
  timeout: 8000,
});

export const todoApi = {
  fetchAll: async (): Promise<Todo[]> => {
    const { data } = await api.get<Todo[]>('/todos');
    return data;
  },
  create: async (title: string): Promise<Todo> => {
    const { data } = await api.post<Todo>('/todos', { title, completed: false });
    return data;
  },
  update: async (todo: Todo): Promise<Todo> => {
    const { data } = await api.put<Todo>(`/todos/${todo.id}`, todo);
    return data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/todos/${id}`);
  },
};