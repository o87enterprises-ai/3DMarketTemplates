import { create } from 'zustand'
import type { CartLine, SortMode, TemplateId } from './types'

interface AppState {
  template: TemplateId
  selectedProductId: string
  sortBy: SortMode
  cart: CartLine[]
  naturalSelectedId: string | null
  naturalBag: 'bag' | 'done' | null
  naturalLastId: string | null
  naturalInside: boolean
  setTemplate: (template: TemplateId) => void
  selectProduct: (productId: string) => void
  setSortBy: (sortBy: SortMode) => void
  addToCart: (productId: string, name: string) => void
  clearCart: () => void
  removeFromCart: (productId: string) => void
  openNaturalBag: (step?: 'bag' | 'done') => void
  closeNaturalViewer: () => void
  selectNaturalProduct: (productId: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  // the shop-only build (.env.shop) opens straight into Natural Beauty
  template: import.meta.env.VITE_SHOP ? 'naturalbeauty' : 'marketplace',
  selectedProductId: 'p1',
  sortBy: 'featured',
  cart: [],
  naturalSelectedId: null,
  naturalBag: null,
  naturalLastId: null,
  naturalInside: false,

  setTemplate: (template) => set({ template, naturalSelectedId: null, naturalBag: null }),
  selectProduct: (selectedProductId) => set({ selectedProductId }),
  setSortBy: (sortBy) => set({ sortBy }),

  addToCart: (productId, name) =>
    set((state) => ({ cart: [...state.cart, { productId, name, qty: 1 }], naturalLastId: productId })),

  removeFromCart: (productId) =>
    set((state) => {
      const i = state.cart.findIndex((line) => line.productId === productId)
      return { cart: state.cart.filter((_, k) => k !== i) }
    }),
  openNaturalBag: (step = 'bag') => set({ naturalSelectedId: null, naturalBag: step }),
  closeNaturalViewer: () => set({ naturalSelectedId: null, naturalBag: null }),

  clearCart: () => set({ cart: [] }),
  selectNaturalProduct: (naturalSelectedId) => set({ naturalSelectedId, naturalBag: null }),
}))

/** close-up, bag or thank-you screen is open */
export const isViewing = (s: AppState) => s.naturalSelectedId !== null || s.naturalBag !== null
