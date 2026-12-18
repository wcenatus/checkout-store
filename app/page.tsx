'use client';

import { useCart } from '../lib/cart';
import { PRODUCTS, formatPrice } from '../lib/products';

export default function ItemsPage() {
  const { add } = useCart();
  return (
    <>
      <h1>Items</h1>
      <div className="grid">
        {PRODUCTS.map((p) => (
          <div className="card" key={p.id}>
            <h3>{p.name}</h3>
            <p>{formatPrice(p.price)}</p>
            <button onClick={() => add(p.id)}>Add to cart</button>
          </div>
        ))}
      </div>
    </>
  );
}
