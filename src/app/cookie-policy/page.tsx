import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, FileText, Shield } from "lucide-react";
import {
  LegalCrosslinks,
  LegalFooter,
  LegalHeader,
  LegalHero,
  LegalSection,
} from "@/components/legal/LegalChrome";

export const metadata: Metadata = {
  title: "Cookie Policy — Riciclapp",
  description:
    "Cookie Policy di Riciclapp: quali cookie usiamo (solo tecnici), gestione del consenso e istruzioni per disabilitarli.",
};

const UPDATED = "18 settembre 2026";

const CHIPS = [
  { href: "#cosa-sono", label: "Cosa sono" },
  { href: "#quali", label: "Quali usiamo" },
  { href: "#consenso", label: "Consenso" },
  { href: "#disabilitare", label: "Disabilitarli" },
  { href: "#contatti", label: "Contatti" },
];

export default function CookiePolicyPage() {
  return (
    <div className="r-site r-legal2">
      <LegalHeader />
      <main id="main">
        <LegalHero
          icon={Cookie}
          eyebrow="Cookie · solo tecnici"
          title="Cookie"
          accent="Policy."
          lede="Niente profilazione, niente analytics di terze parti, niente pubblicità. Solo il minimo per far funzionare l'app."
          updated={UPDATED}
          chips={CHIPS}
        />
        <div className="r-legal2__body">
          <div className="r-shell r-legal2__inner">
            <LegalSection id="cosa-sono" index="01" title="Cosa sono (in parole semplici)">
              <p>
                I cookie (e tecnologie simili come il local storage) sono
                piccoli dati salvati nel browser per far funzionare il sito e
                ricordare le tue scelte.{" "}
                <strong>Riciclapp usa solo cookie tecnici</strong>: nessun
                cookie di profilazione, nessun analytics di terze parti,
                nessuna pubblicità.
              </p>
            </LegalSection>

            <LegalSection id="quali" index="02" title="Quali usiamo">
              <h3>Cookie strettamente necessari (sempre attivi, nessun consenso richiesto)</h3>
              <ul>
                <li><strong>Sessione e autenticazione:</strong> ti tengono connesso e proteggono il login</li>
                <li><strong>Sicurezza:</strong> protezione CSRF e anti-abuso</li>
                <li><strong>Preferenze essenziali:</strong> lingua, scelte notifiche, stato verifica email/2FA</li>
                <li><strong>Banner informativo:</strong> ricorda che hai letto l&apos;avviso sui cookie (solo locale al tuo browser)</li>
              </ul>
              <h3>Analytics e marketing: non utilizzati</h3>
              <p>
                Se in futuro li introdurremo, aggiorneremo questa policy e ti
                chiederemo il consenso preventivo con un banner (Accetta /
                Rifiuta / Personalizza).
              </p>
            </LegalSection>

            <LegalSection id="consenso" index="03" title="Gestione del consenso">
              <p>
                Oggi non serve alcun consenso perché usiamo solo cookie tecnici.
                Se introdurremo cookie non tecnici, potrai cambiare idea in ogni
                momento dal link “Preferenze cookie”.
              </p>
            </LegalSection>

            <LegalSection id="disabilitare" index="04" title="Come disabilitare i cookie dal browser">
              <p>
                Puoi bloccarli dalle impostazioni del browser, ma{" "}
                <strong>senza i cookie tecnici non potrai accedere né usare
                l&apos;app</strong>:
              </p>
              <ul>
                <li>Chrome: Impostazioni → Privacy e sicurezza → Cookie</li>
                <li>Firefox: Impostazioni → Privacy e sicurezza</li>
                <li>Safari: Impostazioni → Privacy</li>
                <li>Edge: Impostazioni → Privacy, ricerca e servizi</li>
              </ul>
            </LegalSection>

            <LegalSection id="contatti" index="05" title="Contatti">
              <p>
                Per domande sui cookie: <strong>[privacy@esempio.it]</strong>.
                Vedi anche la <Link href="/privacy">Privacy Policy</Link>.
              </p>
            </LegalSection>

            <LegalCrosslinks
              links={[
                { href: "/privacy", icon: Shield, title: "Privacy Policy", desc: "Dati raccolti, finalità e diritti." },
                { href: "/termini", icon: FileText, title: "Termini e Condizioni", desc: "Le regole per usare Riciclapp." },
              ]}
            />
          </div>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}
