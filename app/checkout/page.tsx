"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "../../lib/cart";

type CheckoutJs = {
  mount: (token: string, containerId: string) => Promise<void>;
  onPaymentComplete: (cb: (data: unknown) => void) => () => void;
};

const CHECKOUT_JS_URL =
  process.env.NEXT_PUBLIC_CHECKOUT_JS_URL ??
  "https://checkout.north.com/checkout.js";

export default function CheckoutPage() {
  const { lines } = useCart();
  const router = useRouter();
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // `window.checkout` may already exist when returning to this page.
    if ("checkout" in window) setScriptReady(true);
  }, []);

  useEffect(() => {
    if (!scriptReady || !lines.length) return;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        // 1. Ask our server for a session token (it holds the private key).
        const res = await fetch("/api/create-checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: lines.map((l) => ({
              id: l.product.id,
              quantity: l.quantity,
            })),
          }),
        });
        if (!res.ok) throw new Error("Failed to create checkout session");
        const { token } = await res.json();
        if (cancelled) return;

        // 2. Mount the hosted payment form.
        const checkout = (window as unknown as { checkout: CheckoutJs })
          .checkout;
        await checkout.mount(token, "checkout-container");

        // 3. UI only — the confirmation page verifies the payment server-side.
        unsubscribe = checkout.onPaymentComplete(() =>
          router.push(`/confirmation?token=${encodeURIComponent(token)}`),
        );
      } catch (e) {
        console.error("Checkout initialization failed:", e);
        setError("Unable to load checkout. Please try again.");
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
    // Lines are read once when the form mounts; the cart is not editable here.
  }, [scriptReady]);

  if (!lines.length) {
    return (
      <>
        <h1>Checkout</h1>
        <p>
          Your cart is empty. <Link href="/">Browse items</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <Script
        src={CHECKOUT_JS_URL}
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <h1>Checkout</h1>
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <div id="checkout-container" className="checkout-wide" />
      )}
    </>
  );
}
