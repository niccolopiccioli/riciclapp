import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, FileText, Shield } from "lucide-react";
import {
  LegalCrosslinks,
  LegalFooter,
  LegalHeader,
  LegalHero,
  LegalNotice,
  LegalSection,
} from "@/components/legal/LegalChrome";

export const metadata: Metadata = {
  title: "Privacy Policy — Riciclapp",
  description:
    "Informativa privacy di Riciclapp: dati raccolti, finalità, basi giuridiche, diritti dell'utente e contatti del titolare.",
};

const UPDATED = "18 settembre 2026";

const CHIPS = [
  { href: "#chi-siamo", label: "Titolare" },
  { href: "#servizio", label: "Il servizio" },
  { href: "#dati", label: "Dati raccolti" },
  { href: "#finalita", label: "Finalità" },
  { href: "#conservazione", label: "Conservazione" },
  { href: "#terzi", label: "Servizi terzi" },
  { href: "#sicurezza", label: "Sicurezza" },
  { href: "#diritti", label: "I tuoi diritti" },
  { href: "#minori", label: "Minori" },
  { href: "#modifiche", label: "Modifiche" },
];

export default function PrivacyPage() {
  return (
    <div className="r-site r-legal2">
      <LegalHeader />
      <main id="main">
        <LegalHero
          icon={Shield}
          eyebrow="Privacy · dati sobri, niente fuffa"
          title="Privacy"
          accent="Policy."
          lede="Cosa raccogliamo, perché lo facciamo e quali diritti hai. In parole semplici, senza legalese inutile."
          updated={UPDATED}
          chips={CHIPS}
        />
        <div className="r-legal2__body">
          <div className="r-shell r-legal2__inner">
            <LegalNotice>
              <strong>Sito dimostrativo.</strong> Riciclapp è un progetto
              dimostrativo pubblicato a scopo illustrativo: non vende servizi
              né prodotti. I campi tra parentesi quadre (es. [Nome Cognome])
              vanno compilati dal titolare prima dell&apos;uso in produzione.
            </LegalNotice>

            <LegalSection id="chi-siamo" index="01" title="Chi siamo (Titolare del trattamento)">
              <p>Il Titolare del trattamento è:</p>
              <ul>
                <li><strong>Riciclapp</strong> — progetto dimostrativo di <strong>[Nome Cognome / Denominazione]</strong></li>
                <li>Sede: [indirizzo]</li>
                <li>Email privacy: <strong>[privacy@esempio.it]</strong></li>
                <li>P.IVA / C.F.: [se applicabile]</li>
              </ul>
              <p>
                Per qualsiasi domanda sui tuoi dati personali scrivici
                all&apos;email sopra: rispondiamo entro 30 giorni.
              </p>
            </LegalSection>

            <LegalSection id="servizio" index="02" title="Cosa fa Riciclapp">
              <p>
                Riciclapp è una web app per la raccolta differenziata:
                riconosce gli oggetti tramite fotocamera, mostra il calendario
                di raccolta della tua zona, permette di segnalare problemi
                urbani (es. cassonetti rotti) con foto e posizione, assegna
                punti, badge e sfide, e offre un pannello di gestione per i
                Comuni.
              </p>
            </LegalSection>

            <LegalSection id="dati" index="03" title="Quali dati raccogliamo">
              <h3>a) Dati che ci fornisci tu</h3>
              <ul>
                <li>Account: nome, email, password (conservata solo in forma cifrata/hash, mai in chiaro), immagine profilo, zona/quartiere, lingua</li>
                <li>Preferenze: notifiche attive/disattive, visibilità nella classifica pubblica</li>
                <li>Contenuti: foto di oggetti e segnalazioni, descrizioni, indirizzi inseriti manualmente</li>
                <li>Sicurezza (se attivi le funzioni): segreto 2FA, API key personale</li>
              </ul>
              <h3>b) Dati raccolti automaticamente</h3>
              <ul>
                <li>Dati tecnici: indirizzo IP, log di accesso e sicurezza, dispositivo/browser (anche per prevenzione abusi)</li>
                <li>Utilizzo del servizio: ricicli registrati, punti, badge, sfide, storico ricerche, notifiche</li>
              </ul>
              <h3>c) Geolocalizzazione</h3>
              <p>
                Solo quando invii una segnalazione con posizione: latitudine,
                longitudine e/o indirizzo. Non tracciamo la tua posizione in
                background.
              </p>
              <h3>d) Dati da terze parti</h3>
              <p>
                Se accedi con Google: nome, email e immagine profilo forniti da
                Google (si applica anche la privacy policy di Google).
              </p>
              <p><strong>Non raccogliamo</strong> dati di pagamento (non sono previsti pagamenti) né dati sanitari.</p>
            </LegalSection>

            <LegalSection id="finalita" index="04" title="Perché li usiamo e base giuridica (art. 6 GDPR)">
              <ul>
                <li><strong>Account e accesso</strong> (anche con Google) — esecuzione del contratto, art. 6.1.b</li>
                <li><strong>Servizio</strong> (scan, calendario, segnalazioni, mappa) — esecuzione del contratto, art. 6.1.b</li>
                <li><strong>Gamification e classifica pubblica</strong> — esecuzione del contratto; la visibilità in classifica si basa sul tuo consenso (impostazione disattivabile)</li>
                <li><strong>Notifiche e promemoria</strong> — esecuzione del contratto e consenso revocabile nelle impostazioni</li>
                <li><strong>Sicurezza e anti-abuso</strong> (log, rate-limit, 2FA) — legittimo interesse, art. 6.1.f</li>
                <li><strong>Obblighi di legge</strong> — art. 6.1.c</li>
              </ul>
              <p>Non usiamo i tuoi dati per pubblicità comportamentale e non li vendiamo a terzi.</p>
            </LegalSection>

            <LegalSection id="conservazione" index="05" title="Conservazione">
              <ul>
                <li><strong>Account attivo:</strong> per tutta la durata dell&apos;account.</li>
                <li><strong>Dopo la cancellazione:</strong> cancellazione o anonimizzazione entro 30 giorni, salvi obblighi di legge (log di sicurezza fino a 12 mesi).</li>
                <li><strong>Backup:</strong> allineati entro 90 giorni dalla cancellazione.</li>
              </ul>
            </LegalSection>

            <LegalSection id="terzi" index="06" title="Servizi terzi">
              <ul>
                <li><strong>Vercel Inc.</strong> (hosting) — dati tecnici di navigazione.</li>
                <li><strong>Fornitore database PostgreSQL</strong> — database applicativo.</li>
                <li><strong>Google LLC</strong> (login OAuth) — nome, email, immagine; agisce come titolare autonomo.</li>
                <li><strong>UploadThing</strong> (upload immagini) — foto caricate.</li>
              </ul>
              <p>
                Eventuali trasferimenti fuori UE avvengono solo con garanzie
                adeguate (decisione di adeguatezza o Clausole Contrattuali
                Standard). Il sito non usa analytics di terze parti né sistemi
                di pagamento: se verranno aggiunti, questa informativa sarà
                aggiornata.
              </p>
            </LegalSection>

            <LegalSection id="sicurezza" index="07" title="Sicurezza">
              <p>
                Password con hash bcrypt (mai in chiaro), 2FA opzionale,
                header di sicurezza HTTP, controlli anti-abuso, accessi admin
                limitati per ruolo, HTTPS ovunque. Se noti accessi sospetti,
                cambia subito password e contattaci.
              </p>
            </LegalSection>

            <LegalSection id="diritti" index="08" title="I tuoi diritti (artt. 15–22 GDPR)">
              <p>
                Puoi chiedere <strong>accesso, rettifica, cancellazione,
                limitazione, portabilità e opposizione</strong>, e revocare i
                consensi (notifiche, classifica) dalle impostazioni o via
                email. Hai diritto di reclamare al{" "}
                <strong>Garante per la protezione dei dati personali</strong>{" "}
                (www.garanteprivacy.it).
              </p>
            </LegalSection>

            <LegalSection id="minori" index="09" title="Minori">
              <p>
                Servizio destinato a utenti con almeno <strong>14 anni</strong>.
                Sotto i 14 anni serve il consenso del genitore.
              </p>
            </LegalSection>

            <LegalSection id="modifiche" index="10" title="Modifiche">
              <p>
                Aggiorneremo questa policy se cambiano servizio o leggi; le
                modifiche rilevanti saranno comunicate in app o via email. La
                versione corrente è sempre su questa pagina.
              </p>
            </LegalSection>

            <LegalCrosslinks
              links={[
                { href: "/cookie-policy", icon: Cookie, title: "Cookie Policy", desc: "Solo cookie tecnici, niente tracciamento." },
                { href: "/termini", icon: FileText, title: "Termini e Condizioni", desc: "Le regole per usare Riciclapp." },
              ]}
            />
            <p style={{ marginTop: "1.2rem", fontSize: ".85rem", color: "#6b7280" }}>
              Vedi anche i <Link href="/termini">Termini e Condizioni</Link>.
            </p>
          </div>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}
