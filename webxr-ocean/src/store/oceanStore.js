import { create } from 'zustand';

export const useOceanStore = create((set) => ({
  purity: 10,
  clearedPollution: 0,
  restoredCoral: 0,

  addPurity: (amount) =>
    set((state) => ({
      purity: Math.min(100, state.purity + amount),
      clearedPollution: state.clearedPollution + 1
    })),

  restoreCoral: () =>
    set((state) => ({
      restoredCoral: state.restoredCoral + 1,
      purity: Math.min(100, state.purity + 2)
    })),

  reset: () =>
    set({
      purity: 10,
      clearedPollution: 0,
      restoredCoral: 0
    })
}));
