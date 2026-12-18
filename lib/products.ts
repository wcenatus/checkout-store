export type Product = { id: string; name: string; price: number };

export const PRODUCTS: Product[] = [
  { id: 'widget', name: 'Premium Widget', price: 49.99 },
  { id: 'gadget', name: 'Smart Gadget', price: 29.5 },
  { id: 'gizmo', name: 'Handy Gizmo', price: 12 },
  { id: 'doohickey', name: 'Deluxe Doohickey', price: 89.0 },
];

export const formatPrice = (n: number) => `$${n.toFixed(2)}`;
