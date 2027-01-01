import { create } from 'zustand';

interface MapState {
  selectedId: string | null;
  select: (id: string | null) => void;
}

/** Shared by the map, the division list and the details panel. */
export const useMapStore = create<MapState>()((set) => ({
  selectedId: null,
  select: (selectedId) => set({ selectedId }),
}));
