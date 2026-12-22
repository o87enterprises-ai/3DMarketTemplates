import { create } from 'zustand'
import type { CartLine, SortMode, TemplateId } from './types'

interface AppState {
  template: TemplateId
  selectedProductId: string
  sortBy: SortMode
  cart: CartLine[]
  setTemplate: (template: TemplateId) => void
  selectProduct: (productId: string) => void
  setSortBy: (sortBy: SortMode) => void
  addToCart: (productId: string, name: string) => void
  clearCart: () => void
}

export const useAppStore = create<AppState>((set) => ({
  template: 'marketplace',
  selectedProductId: 'p1',
  sortBy: 'featured',
  cart: [],

  setTemplate: (template) => set({ template }),
  selectProduct: (selectedProductId) => set({ selectedProductId }),
  setSortBy: (sortBy) => set({ sortBy }),

  addToCart: (productId, name) =>
    set((state) => ({ cart: [...state.cart, { productId, name, qty: 1 }] })),

  clearCart: () => set({ cart: [] }),
}))