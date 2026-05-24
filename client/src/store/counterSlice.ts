import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CounterState {
  value: number;
  step: number;
  history: number[];
}

const initialState: CounterState = {
  value: 0,
  step: 1,
  history: [0],
};

export const counterSlice = createSlice({
  name: "counter",
  initialState,
  reducers: {
    increment: (state) => {
      state.value += state.step;
      state.history.push(state.value);
      if (state.history.length > 10) state.history.shift();
    },
    decrement: (state) => {
      state.value -= state.step;
      state.history.push(state.value);
      if (state.history.length > 10) state.history.shift();
    },
    reset: (state) => {
      state.value = 0;
      state.history = [0];
    },
    setStep: (state, action: PayloadAction<number>) => {
      state.step = action.payload;
    },
    incrementByAmount: (state, action: PayloadAction<number>) => {
      state.value += action.payload;
      state.history.push(state.value);
      if (state.history.length > 10) state.history.shift();
    },
  },
});

export const { increment, decrement, reset, setStep, incrementByAmount } = counterSlice.actions;
