import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import * as todoApiModule from '../services/todoApi';

export interface Todo {
  id: string | number;
  title: string;
  completed: boolean;
}

export interface TodosState {
  items: Todo[];
  loading: boolean;
  error: string | null;
}

const initialState: TodosState = {
  items: [],
  loading: false,
  error: null,
};

const api = todoApiModule as unknown as Record<string, any>;

const normalizeTodo = (raw: any, fallbackTitle = ''): Todo => ({
  id: raw?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: typeof raw?.title === 'string' ? raw.title : fallbackTitle,
  completed: Boolean(raw?.completed),
});

export const fetchTodos = createAsyncThunk<Todo[], void, { rejectValue: string }>(
  'todos/fetchTodos',
  async (_, { rejectWithValue }) => {
    try {
      const fn =
        api.getTodos ||
        api.fetchTodos ||
        api.fetchAllTodos ||
        api.default?.getTodos ||
        api.default?.fetchTodos;

      if (typeof fn !== 'function') {
        return [];
      }

      const res = await fn();
      const data = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      return data.map((item: any) => normalizeTodo(item));
    } catch (err: any) {
      return rejectWithValue(err?.message || 'تعذر تحميل المهام من الخادم');
    }
  }
);

export const addTodo = createAsyncThunk<Todo, string, { rejectValue: string }>(
  'todos/addTodo',
  async (title, { rejectWithValue }) => {
    const cleanTitle = title.trim();
    const fallbackTodo: Todo = {
      id: Date.now(),
      title: cleanTitle,
      completed: false,
    };

    try {
      const fn =
        api.createTodo ||
        api.addTodo ||
        api.postTodo ||
        api.default?.createTodo ||
        api.default?.addTodo;

      if (typeof fn !== 'function') {
        return fallbackTodo;
      }

      const res = await fn({ title: cleanTitle, completed: false });
      const created = res?.data ?? res;
      return normalizeTodo(created, cleanTitle);
    } catch (err: any) {
      return rejectWithValue(err?.message || 'تعذر إضافة المهمة');
    }
  }
);

export const toggleTodo = createAsyncThunk<Todo, Todo, { rejectValue: string }>(
  'todos/toggleTodo',
  async (todo, { rejectWithValue }) => {
    const updatedPayload: Todo = { ...todo, completed: !todo.completed };

    try {
      const fn =
        api.updateTodo ||
        api.toggleTodo ||
        api.patchTodo ||
        api.default?.updateTodo ||
        api.default?.toggleTodo;

      if (typeof fn !== 'function') {
        return updatedPayload;
      }

      const res = await fn(todo.id, updatedPayload);
      const updated = res?.data ?? res;
      return normalizeTodo(updated, todo.title);
    } catch (err: any) {
      return rejectWithValue(err?.message || 'تعذر تحديث حالة المهمة');
    }
  }
);

export const deleteTodo = createAsyncThunk<
  string | number,
  string | number,
  { rejectValue: string }
>('todos/deleteTodo', async (id, { rejectWithValue }) => {
  try {
    const fn =
      api.deleteTodo ||
      api.removeTodo ||
      api.default?.deleteTodo ||
      api.default?.removeTodo;

    if (typeof fn !== 'function') {
      return id;
    }

    await fn(id);
    return id;
  } catch (err: any) {
    return rejectWithValue(err?.message || 'تعذر حذف المهمة');
  }
});

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    clearTodosError(state) {
      state.error = null;
    },
    addLocalTodo(state, action: PayloadAction<string>) {
      const title = action.payload.trim();
      if (!title) return;
      state.items.unshift({ id: Date.now(), title, completed: false });
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchTodos
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'حدث خطأ أثناء تحميل المهام';
      })

      // addTodo
      .addCase(addTodo.pending, (state) => {
        state.error = null;
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(addTodo.rejected, (state, action) => {
        state.error = action.payload || 'حدث خطأ أثناء الإضافة';
      })

      // toggleTodo
      .addCase(toggleTodo.fulfilled, (state, action) => {
        const idx = state.items.findIndex(
          (t) => String(t.id) === String(action.payload.id)
        );
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(toggleTodo.rejected, (state, action) => {
        state.error = action.payload || 'حدث خطأ أثناء التحديث';
      })

      // deleteTodo
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (t) => String(t.id) !== String(action.payload)
        );
      })
      .addCase(deleteTodo.rejected, (state, action) => {
        state.error = action.payload || 'حدث خطأ أثناء الحذف';
      });
  },
});

export const { clearTodosError, addLocalTodo } = todosSlice.actions;
export default todosSlice.reducer;