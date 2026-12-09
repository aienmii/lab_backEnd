"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function AuthControls() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUserName = session?.user.name ?? null;

  function signIn() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await authClient.signIn.social({
          provider: "github",
          callbackURL: "/basket",
        });
        if (result.error) setError("Nie udało się zalogować przez GitHub. Spróbuj ponownie.");
      } catch (cause) {
        console.error("GitHub sign-in failed", cause);
        setError("Nie udało się połączyć z logowaniem GitHub. Spróbuj ponownie.");
      }
    });
  }

  function signOut(everywhere = false) {
    setError(null);
    startTransition(async () => {
      try {
        const result = everywhere ? await authClient.revokeSessions() : await authClient.signOut();
        if (result.error) {
          setError("Nie udało się wylogować. Spróbuj ponownie.");
          return;
        }
        router.refresh();
      } catch (cause) {
        console.error("Sign-out failed", cause);
        setError("Nie udało się wylogować. Spróbuj ponownie.");
      }
    });
  }

  return (
    <>
      {sessionPending ? (
        <span className="auth-user" aria-live="polite">Sprawdzanie sesji…</span>
      ) : currentUserName ? (
        <>
          <span className="auth-user" title={currentUserName}>{currentUserName}</span>
          <button className="auth-nav-button" type="button" onClick={() => signOut()} disabled={pending || sessionPending}>
            {pending ? "Wylogowywanie…" : "Wyloguj"}
          </button>
          <button
            className="auth-nav-button"
            type="button"
            onClick={() => signOut(true)}
            disabled={pending || sessionPending}
            title="Unieważnia wszystkie sesje tego konta, także na innych urządzeniach"
          >
            Wyloguj wszędzie
          </button>
        </>
      ) : (
        <button className="auth-nav-button" type="button" onClick={signIn} disabled={pending || sessionPending}>
          {pending ? "Łączenie…" : "Zaloguj przez GitHub"}
        </button>
      )}
      {error && <span className="auth-error" role="alert">{error}</span>}
    </>
  );
}
