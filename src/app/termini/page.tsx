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
  title: "Termini e Condizioni — Riciclapp",
  description:
    "Termini e Condizioni di Riciclapp: uso del servizio dimostrativo, account, contenuti, responsabilità e legge applicabile.",
};

const UPDATED = "18 settembre 2026";

const CHIPS = [
  { href: "#servizio", label: "Il servizio" },
  { href: "#account", label: "Account" },
  { href: "#uso-corretto", label: "Uso corretto" },
  { href: "#contenuti", label: "Contenuti" },
  { href: "#limiti", label: "Limiti AI" },
  { href: "#prezzi", label: "Prezzi" },
  { href: "#disponibilita", label: "Disponibilità" },
  { href: "#proprieta", label: "Proprietà" },
  { href: "#responsabilita", label: "Responsabilità" },
  { href: "#recesso", label: "Recesso" },
  { href: "#legge", label: "Legge" },
];

export default function TerminiPage() {
  return (
    <div className="r-site r-legal2">
      <LegalHeader />
      <main id="main">
        <LegalHero
          icon={FileText}
          eyebrow="Termini · gratis, per sempre"
          title="Termini e"
          accent="Condizioni."
          lede="Le regole del gioco: cosa puoi fare, cosa no, e cosa aspettarti da un progetto dimostrativo e gratuito."
          updated={UPDATED}
          chips={CHIPS}
        />
        <div className="r-legal2__body">
          <div className="r-shell r-legal2__inner">
            <LegalNotice>
              <strong>Sito dimostrativo.</strong> Riciclapp è un progetto
              dimostrativo pubblicato a scopo illustrativo.{" "}
              <strong>Non vende servizi né prodotti</strong> e non prevede
              pagamenti.
            </LegalNotice>

            <LegalSection id="servizio" index="01" title="Art. 1 — Il servizio">
              <p>
                Riciclapp offre gratuitamente una web app per la raccolta
                differenziata: riconoscimento oggetti via fotocamera,
                calendario raccolta per zona, segnalazioni urbane con
                foto/posizione, punti, badge, sfide, classifiche e un pannello
                di gestione per i Comuni. Il servizio è fornito “così
                com&apos;è” e può cambiare nel tempo.
              </p>
            </LegalSection>

            <LegalSection id="account" index="02" title="Art. 2 — Account">
              <p>
                Per usare le funzioni serve un account (email+password o
                Google). Dichiari di avere almeno 14 anni e di fornire dati
                veritieri. Sei responsabile di password, 2FA e API key: non
                condividerle e segnalaci subito usi sospetti. I ruoli sono{" "}
                <em>USER</em> (cittadino) e <em>ADMIN</em> (gestione). Possiamo
                sospendere account che violano questi termini o compromettono
                la sicurezza.
              </p>
            </LegalSection>

            <LegalSection id="uso-corretto" index="03" title="Art. 3 — Uso corretto (vietato)">
              <ul>
                <li>caricare foto con volti, minori, targhe o dati di terzi senza consenso;</li>
                <li>segnalazioni false o invii massivi automatizzati;</li>
                <li>scraping, bot, bypass di limiti o misure di sicurezza;</li>
                <li>rivendita dell&apos;accesso o uso commerciale non autorizzato;</li>
                <li>contenuti illeciti, offensivi o lesivi.</li>
              </ul>
            </LegalSection>

            <LegalSection id="contenuti" index="04" title="Art. 4 — I tuoi contenuti">
              <p>
                Resti proprietario di foto e testi che carichi. Ci concedi una
                licenza gratuita e non esclusiva per ospitarli e mostrarli (es.
                mappa delle segnalazioni) al solo fine di erogare il servizio.
                Garantisceci di avere i diritti sui contenuti. Possiamo
                rimuovere contenuti illeciti o segnalati.
              </p>
            </LegalSection>

            <LegalSection id="limiti" index="05" title="Art. 5 — Riconoscimenti e calendari: limiti">
              <p>
                Le indicazioni dell&apos;AI sono orientative e basate su foto e
                regole di zona:{" "}
                <strong>verifica sempre il calendario ufficiale del tuo Comune</strong>{" "}
                in caso di dubbi (soprattutto per rifiuti speciali, pile,
                farmaci, ingombranti). Essendo un progetto dimostrativo, i dati
                di calendari e zone possono essere esemplificativi e non
                ufficiali.
              </p>
            </LegalSection>

            <LegalSection id="prezzi" index="06" title="Art. 6 — Prezzi e pagamenti">
              <p>
                Il servizio è <strong>gratuito e non prevede pagamenti
                online</strong>. Nessun rinnovo, nessun rimborso: non c&apos;è
                nulla da pagare.
              </p>
            </LegalSection>

            <LegalSection id="disponibilita" index="07" title="Art. 7 — Disponibilità">
              <p>
                Operiamo con diligenza ma, trattandosi anche di un progetto
                dimostrativo, non garantiamo continuità assoluta
                (manutenzioni, cause di forza maggiore, fornitori terzi).
                Possiamo modificare o interrompere funzioni con preavviso
                ragionevole in app o via email.
              </p>
            </LegalSection>

            <LegalSection id="proprieta" index="08" title="Art. 8 — Proprietà intellettuale">
              <p>
                Marchio, grafica, codice e banca dati restano nostri o dei
                licenzianti. Non puoi copiarli o riusarli commercialmente senza
                autorizzazione.
              </p>
            </LegalSection>

            <LegalSection id="responsabilita" index="09" title="Art. 9 — Limitazioni di responsabilità">
              <p>
                Nei limiti massimi consentiti dalla legge, non rispondiamo di
                danni indiretti né di contenuti di terzi o interruzioni dei
                fornitori. Nulla limita i diritti inderogabili dei consumatori
                né la responsabilità per dolo o colpa grave.
              </p>
            </LegalSection>

            <LegalSection id="recesso" index="10" title="Art. 10 — Recesso e cancellazione">
              <p>
                Puoi cancellare l&apos;account quando vuoi dalle impostazioni o
                scrivendo a <strong>[privacy@esempio.it]</strong>: entro 30
                giorni cancelliamo o anonimimizziamo i dati come da{" "}
                <Link href="/privacy">Privacy Policy</Link>.
              </p>
            </LegalSection>

            <LegalSection id="legge" index="11" title="Art. 11 — Legge applicabile e foro">
              <p>
                Si applica la <strong>legge italiana</strong>. Per gli utenti
                consumatori, il foro è quello di residenza o domicilio; per gli
                altri, il foro di [città — es. Milano].
              </p>
              <p>
                Contatti: <strong>[supporto@esempio.it]</strong> · Vedi anche{" "}
                <Link href="/privacy">Privacy Policy</Link> e{" "}
                <Link href="/cookie-policy">Cookie Policy</Link>.
              </p>
            </LegalSection>

            <LegalCrosslinks
              links={[
                { href: "/privacy", icon: Shield, title: "Privacy Policy", desc: "Dati raccolti, finalità e diritti." },
                { href: "/cookie-policy", icon: Cookie, title: "Cookie Policy", desc: "Solo cookie tecnici, niente tracciamento." },
              ]}
            />
          </div>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}
