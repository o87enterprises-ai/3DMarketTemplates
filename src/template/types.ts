export type TemplateId = 'marketplace' | 'storefront' | 'openworld' | 'naturalbeauty'

export type SortMode = 'featured' | 'price-asc' | 'name'

export type ProductKind =
  | 'headphones'
  | 'speaker'
  | 'lamp'
  | 'console'
  | 'chair'
  | 'watch'
  | 'camera'
  | 'sneaker'

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  color: string
  kind: ProductKind
  assetUrl?: string
}

export interface CartLine {
  productId: string
  name: string
  qty: number
}

export interface District {
  id: string
  brand: string
  position: [number, number, number]
  color: string
}