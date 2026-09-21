"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

const KEY = "riciclapp-cookie-ok";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      /* storage non disponibile: nascondi comunque */
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="r-cookie" role="dialog" aria-live="polite" aria-label="Informativa cookie">
      <div className="r-cookie__icon"><Cookie className="h-4 w-4" /></div>
      <p className="r-cookie__text">
        Usiamo solo cookie tecnici per farti accedere e ricordare le preferenze.
        Niente analytics, niente pubblicità.{" "}
        <Link href="/cookie-policy">Cookie Policy</Link>
      </p>
      <div className="r-cookie__actions">
        <button onClick={dismiss} className="r-cookie__ok">Ho capito</button>
        <button onClick={dismiss} className="r-cookie__x" aria-label="Chiudi avviso cookie">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
