'use client';

import Link from 'next/link';
import { useCart } from '../lib/cart';
import { formatPrice } from '../lib/products';

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button className="secondary" onClick={() => setOpen(true)}>
      Cart ({count})
    </button>
  );
}

export function CartSidebar() {
  const { lines, total, isOpen, setOpen, setQuantity } = useCart();
  const close = () => setOpen(false);

  return (
    <>
      {isOpen && <div className="backdrop" onClick={close} />}
      <aside className={`sidebar${isOpen ? ' open' : ''}`} aria-label="Cart" aria-hidden={!isOpen}>
        <div className="row">
          <h2>Cart</h2>
          <button className="secondary" onClick={close}>Close</button>
        </div>
        {lines.length ? (
          <>
            {lines.map(({ product, quantity }) => (
              <div className="row" key={product.id}>
                <span>{product.name}<br />{formatPrice(product.price)}</span>
                <span>
                  <input
                    type="number"
                    min={0}
                    value={quantity}
                    aria-label={`${product.name} quantity`}
                    onChange={(e) => setQuantity(product.id, Number(e.target.value))}
                  />{' '}
                  <button className="secondary" onClick={() => setQuantity(product.id, 0)}>
                    Remove
                  </button>
                </span>
              </div>
            ))}
            <p><strong>Total: {formatPrice(total)}</strong></p>
            <Link className="button" href="/checkout" onClick={close}>Checkout</Link>
          </>
        ) : (
          <p>Your cart is empty.</p>
        )}
      </aside>
    </>
  );
}
