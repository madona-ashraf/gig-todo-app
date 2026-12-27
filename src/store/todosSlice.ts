import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { todoApi } from '../services/todoApi';
import { Todo } from '../types/todo';

interface TodosState {
  items: Todo[];
  loading: boolean;
  error: string | null;
}

const initialState: TodosState = {
  items: [],
  loading: false,
  error: null,
};

export const loadTodos = createAsyncThunk('todos/load', () => todoApi.fetchAll());
export const addTodo = createAsyncThunk('todos/add', (title: string) => todoApi.create(title));
export const toggleTodo = createAsyncThunk('todos/toggle', (todo: Todo) =>
  todoApi.update({ ...todo, completed: !todo.completed })
);
export const editTodo = createAsyncThunk('todos/edit', (todo: Todo) => todoApi.update(todo));
export const deleteTodo = createAsyncThunk('todos/delete', async (id: string) => {
  await todoApi.remove(id);
  return id;
});

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(loadTodos.rejected, (state) => {
        state.loading = false;
        state.error = 'تعذر تحميل المهام من السيرفر';
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(toggleTodo.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(editTodo.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      });
  },
});

export default todosSlice.reducer;