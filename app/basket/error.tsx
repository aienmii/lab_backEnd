"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

export default function BasketError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    // The production message is generic; the digest matches the server log entry.
    console.error(error);
  }, [error]);

  return (
    <section className="content error" role="alert" aria-labelledby="basket-error-title">
      <h1 id="basket-error-title">Nie udało się wczytać koszyka</h1>
      <p>
        Koszyk jest chwilowo niedostępny. Twoje dane nie zostały zmienione, a pusta lista nie oznacza
        utraty zapisanych produktów. Spróbuj ponownie za chwilę.
      </p>
      {error.digest && <p className="muted">Kod zgłoszenia: {error.digest}</p>}
      <button type="button" onClick={() => retry()}>
        Spróbuj ponownie
      </button>
    </section>
  );
}
