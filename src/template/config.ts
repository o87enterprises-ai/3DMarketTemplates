import type { District, Product } from './types'

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Aether Headphones', brand: 'Aether', price: 249, color: '#7c3aed', kind: 'headphones' },
  { id: 'p2', name: 'Pulse Speaker',     brand: 'Nova',   price: 129, color: '#06b6d4', kind: 'speaker' },
  { id: 'p3', name: 'Halo Lamp',         brand: 'Lumen',  price: 89,  color: '#f59e0b', kind: 'lamp' },
  { id: 'p4', name: 'Orbit Console',     brand: 'Nova',   price: 399, color: '#22c55e', kind: 'console' },
  { id: 'p5', name: 'Drift Chair',       brand: 'Form',   price: 549, color: '#ef4444', kind: 'chair' },
  { id: 'p6', name: 'Vector Watch',      brand: 'Aether', price: 199, color: '#eab308', kind: 'watch' },
  { id: 'p7', name: 'Frame Camera',      brand: 'Lumen',  price: 329, color: '#38bdf8', kind: 'camera' },
  { id: 'p8', name: 'Stride Sneaker',    brand: 'Form',   price: 159, color: '#f472b6', kind: 'sneaker' },
]

export const DISTRICTS: District[] = [
  { id: 'd1', brand: 'AETHER', position: [ 7, 0,  -6], color: '#7c3aed' },
  { id: 'd2', brand: 'NOVA',   position: [-7, 0,  -8], color: '#06b6d4' },
  { id: 'd3', brand: 'LUMEN',  position: [ 7, 0, -16], color: '#f59e0b' },
  { id: 'd4', brand: 'FORM',   position: [-7, 0, -18], color: '#ef4444' },
  { id: 'd5', brand: 'ARCADE', position: [ 0, 0, -30], color: '#22c55e' },
]