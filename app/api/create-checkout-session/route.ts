import { NextResponse } from 'next/server';
import { PRODUCTS } from '../../../lib/products';

const API_URL = process.env.CHECKOUT_API_URL ?? 'https://checkout.north.com';

export async function POST(req: Request) {
  const { items } = (await req.json()) as { items?: { id: string; quantity: number }[] };

  // Prices come from our own catalog — never trust prices sent by the browser.
  const products = (items ?? []).flatMap(({ id, quantity }) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return p && Number.isInteger(quantity) && quantity > 0
      ? [{ name: p.name, price: p.price, quantity }]
      : [];
  });
  if (!products.length) return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });

  // The API validates `amount` against the sum of the product prices.
  const amount = +products.reduce((sum, p) => sum + p.price * p.quantity, 0).toFixed(2);

  try {
    const response = await fetch(`${API_URL}/api/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.CHECKOUT_PRIVATE_KEY}`,
      },
      body: JSON.stringify({
        checkoutId: process.env.CHECKOUT_ID,
        profileId: process.env.PROFILE_ID,
        products,
        amount,
      }),
    });
    const body = await response.json();
    return NextResponse.json(body, { status: response.status });
  } catch (error) {
    console.error('Session creation error:', error);
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
  }
}
