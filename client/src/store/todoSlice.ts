import { createSlice, createEntityAdapter, PayloadAction, nanoid } from "@reduxjs/toolkit";
import type { RootState } from "./index";

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: number;
}

const todoAdapter = createEntityAdapter<Todo>({
  sortComparer: (a, b) => b.createdAt - a.createdAt,
});

const initialState = todoAdapter.getInitialState({
  filter: "all" as "all" | "active" | "completed",
});

export const todoSlice = createSlice({
  name: "todos",
  initialState: todoAdapter.setAll(initialState, [
    { id: nanoid(), text: "Explore fp-ts Option monad", completed: true, priority: "high", createdAt: Date.now() - 3000 },
    { id: nanoid(), text: "Build ImmutableList component", completed: true, priority: "high", createdAt: Date.now() - 2000 },
    { id: nanoid(), text: "Wire RTK Query to tRPC", completed: false, priority: "medium", createdAt: Date.now() - 1000 },
    { id: nanoid(), text: "Add MetaMask wallet hooks", completed: false, priority: "low", createdAt: Date.now() },
  ]),
  reducers: {
    addTodo: {
      reducer: todoAdapter.addOne,
      prepare: (text: string, priority: Todo["priority"] = "medium") => ({
        payload: {
          id: nanoid(),
          text,
          completed: false,
          priority,
          createdAt: Date.now(),
        } as Todo,
      }),
    },
    toggleTodo: (state, action: PayloadAction<string>) => {
      const todo = state.entities[action.payload];
      if (todo) todo.completed = !todo.completed;
    },
    removeTodo: todoAdapter.removeOne,
    setFilter: (state, action: PayloadAction<"all" | "active" | "completed">) => {
      state.filter = action.payload;
    },
    clearCompleted: (state) => {
      const completedIds = Object.values(state.entities)
        .filter((t): t is Todo => !!t && t.completed)
        .map((t) => t.id);
      todoAdapter.removeMany(state, completedIds);
    },
  },
});

export const { addTodo, toggleTodo, removeTodo, setFilter, clearCompleted } = todoSlice.actions;

export const {
  selectAll: selectAllTodos,
  selectById: selectTodoById,
  selectTotal: selectTotalTodos,
} = todoAdapter.getSelectors((state: RootState) => state.todos);

export const selectFilter = (state: RootState) => state.todos.filter;
export const selectFilteredTodos = (state: RootState) => {
  const all = selectAllTodos(state);
  const filter = selectFilter(state);
  if (filter === "active") return all.filter((t) => !t.completed);
  if (filter === "completed") return all.filter((t) => t.completed);
  return all;
};
