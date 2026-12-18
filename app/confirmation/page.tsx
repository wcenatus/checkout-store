import Link from 'next/link';

const API_URL = process.env.CHECKOUT_API_URL ?? 'https://checkout.north.com';

// The browser's "payment complete" event can be spoofed, so confirm the outcome with the
// status endpoint, called from the server with the private key.
async function getStatus(token: string): Promise<string> {
  try {
    const res = await fetch(`${API_URL}/api/sessions/status`, {
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${process.env.CHECKOUT_PRIVATE_KEY}`,
        'Content-Type': 'application/json',
        SessionToken: token,
        checkoutId: process.env.CHECKOUT_ID ?? '',
        'User-Agent': 'Embedded Checkout',
      },
    });
    if (!res.ok) return 'Unknown';
    return (await res.json()).status ?? 'Unknown';
  } catch {
    return 'Unknown';
  }
}

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const status = token ? await getStatus(token) : 'Unknown';

  return (
    <>
      <h1>{status === 'Approved' ? 'Thank you!' : 'Payment not confirmed'}</h1>
      <p>Payment status: <strong>{status}</strong></p>
      <Link href="/">Continue shopping</Link>
    </>
  );
}
