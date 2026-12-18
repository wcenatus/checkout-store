import Link from 'next/link';
import type { ReactNode } from 'react';
import { CartProvider } from '../lib/cart';
import { CartButton, CartSidebar } from './cart-sidebar';
import './globals.css';

export const metadata = { title: 'My Store' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <nav>
            <Link href="/">My Store</Link>
            <CartButton />
          </nav>
          <main>{children}</main>
          <CartSidebar />
        </CartProvider>
      </body>
    </html>
  );
}
