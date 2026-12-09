"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function CloseModal() {
  const router = useRouter();
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") router.back();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router]);
  return <button ref={closeButton} type="button" className="modal-close" onClick={() => router.back()} aria-label="Zamknij podgląd obrazu">Zamknij</button>;
}
