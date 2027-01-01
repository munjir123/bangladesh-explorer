import { create } from 'zustand';

interface MapState {
  /** Id of the selected division or district. A district also implies its division. */
  selectedId: string | null;
  select: (id: string | null) => void;
}

/** Shared by the map, the division list and the details panels. */
export const useMapStore = create<MapState>()((set) => ({
  selectedId: null,
  select: (selectedId) => set({ selectedId }),
}));
