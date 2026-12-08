"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

export default function OrderHistoryError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="content error" role="alert" aria-labelledby="history-error-title">
      <h1 id="history-error-title">Nie udało się wczytać historii zamówień</h1>
      <p>Historia jest chwilowo niedostępna. Spróbuj ponownie za chwilę.</p>
      {error.digest && <p className="muted">Kod zgłoszenia: {error.digest}</p>}
      <button type="button" onClick={() => retry()}>
        Spróbuj ponownie
      </button>
    </section>
  );
}
