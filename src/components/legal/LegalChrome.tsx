import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Recycle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// ─── Header coerente con la home (versione statica, senza JS) ───
export function LegalHeader() {
  return (
    <header className="r-header">
      <div className="r-shell r-nav">
        <Link href="/" className="r-brand" aria-label="Riciclapp home">
          <span className="r-brand__mark">
            <Recycle className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="r-brand__name">Riciclapp</span>
        </Link>
        <div className="r-nav__actions">
          <Link href="/" className="r-nav__login">
            <span className="inline-flex items-center gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Torna alla home
            </span>
          </Link>
          <Link href="/login" className="r-button r-button--small">
            Unisciti <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}

// ─── Hero scuro stile home ───
export function LegalHero({
  icon: Icon,
  eyebrow,
  title,
  accent,
  lede,
  updated,
  chips,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  accent?: string;
  lede: string;
  updated: string;
  chips: { href: string; label: string }[];
}) {
  return (
    <section className="r-legal2__hero">
      <div className="r-shell">
        <p className="r-legal2__eyebrow">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          {eyebrow} · aggiornato al {updated}
        </p>
        <div className="r-legal2__title-row">
          <span className="r-legal2__icon" aria-hidden="true">
            <Icon className="h-7 w-7" strokeWidth={2} />
          </span>
          <h1 className="r-legal2__title">
            {title}
            {accent ? (
              <>
                <br />
                <span className="r-h1__accent">{accent}</span>
              </>
            ) : null}
          </h1>
        </div>
        <p className="r-lead">{lede}</p>
        <nav className="r-legal2__chips" aria-label="Vai alla sezione">
          {chips.map((c) => (
            <a key={c.href} href={c.href} className="r-legal2__chip">
              {c.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

// ─── Avviso giallo stile home ───
export function LegalNotice({ children }: { children: React.ReactNode }) {
  return <div className="r-legal2__notice">{children}</div>;
}

// ─── Sezione come card bianca con numero ───
export function LegalSection({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="r-legal2__sec" aria-labelledby={`${id}-t`}>
      <div className="r-legal2__sec-head">
        <span className="r-legal2__num" aria-hidden="true">
          {index}
        </span>
        <h2 id={`${id}-t`}>{title}</h2>
      </div>
      <div className="r-legal2__sec-body">{children}</div>
    </section>
  );
}

// ─── Cross-link alle altre pagine legali ───
export function LegalCrosslinks({
  links,
}: {
  links: { href: string; icon: LucideIcon; title: string; desc: string }[];
}) {
  return (
    <div className="r-legal2__xlinks">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="r-legal2__xlink">
          <span className="r-legal2__xlink-icon" aria-hidden="true">
            <l.icon className="h-5 w-5" />
          </span>
          <span>
            <span className="r-legal2__xlink-title">
              {l.title} <ArrowUpRight className="h-4 w-4" />
            </span>
            <span className="r-legal2__xlink-desc">{l.desc}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

// ─── Footer identico alla home ───
export function LegalFooter() {
  return (
    <footer className="r-footer">
      <div className="r-footer__glow" aria-hidden="true" />
      <div className="r-shell r-footer__wrap">
        <div className="r-footer__top">
          <div className="r-footer__brand">
            <Link href="/" className="r-brand" aria-label="Riciclapp home">
              <span className="r-brand__mark">
                <Recycle className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span>
                <span className="r-brand__name">Riciclapp</span>
                <span className="r-footer__tag">ricicla · risparmia · vinci</span>
              </span>
            </Link>
            <p className="r-footer__desc">
              Differenziata intelligente per cittadini e Comuni. Meno tastiera,
              più pianeta.
            </p>
          </div>
          <div className="r-footer__nav">
            <nav className="r-footer__col" aria-label="Prodotto">
              <span className="r-footer__title">Prodotto</span>
              <a href="/#modes">Le mode</a>
              <a href="/#how-it-works">Come funziona</a>
              <a href="/#green">Per il tuo Comune</a>
            </nav>
            <nav className="r-footer__col" aria-label="Legale">
              <span className="r-footer__title">Legale</span>
              <Link href="/privacy">Privacy</Link>
              <Link href="/cookie-policy">Cookie</Link>
              <Link href="/termini">Termini</Link>
            </nav>
          </div>
        </div>
        <div className="r-footer__bottom">
          <p className="r-footer__copy">
            © {new Date().getFullYear()} Riciclapp · Differenziata intelligente
          </p>
        </div>
      </div>
    </footer>
  );
}
