"use client";

export default function ProductError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="content error" role="alert">
      <h1>Nie udało się wczytać produktu</h1>
      <p>Wystąpił nieoczekiwany problem po stronie serwera.</p>
      <button type="button" onClick={reset}>Spróbuj ponownie</button>
    </section>
  );
}
