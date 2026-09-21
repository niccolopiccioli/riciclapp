"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Recycle, ArrowRight, Shield, BarChart3, Users,
  Leaf, Search, Calendar, Trophy, Smartphone,
  Star, Check, Menu, X, ChevronDown,
  ScanLine, MapPin, Medal, Bell,
  BrainCircuit, Timer, Camera, Play, Sparkles, QrCode, FileDown,
} from "lucide-react";
import CookieBanner from "@/components/CookieBanner";

// ═══════════ Yapper-adapted micro-system per Riciclapp ═══════════
// Stesso scheletro di itsyapper.com, contenuti 100% Riciclapp:
// header sticky blur / hero split / mode-showcase 5 card / 3 choices /
// custom builder / everywhere strip / workflow 3 step / green-by-design /
// FAQ details-summary / CTA / footer minimale.

const EASE = "easeOut" as const;

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};
const fadeLeft = {
  hidden: { opacity: 0, x: -48 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
};
const fadeRight = {
  hidden: { opacity: 0, x: 48 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
};
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

// ─── Eyebrow con signal dot (stile Yapper) ───
function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p
      className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] ${
        dark ? "text-emerald-300" : "text-emerald-700"
      }`}
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      </span>
      {children}
    </p>
  );
}

// ─── Graffiti condensed ruotato ───
function Graffiti({
  children, rotate = "-2deg", className = "",
}: {
  children: React.ReactNode; rotate?: string; className?: string;
}) {
  return (
    <span
      className={`r-graffiti ${className}`}
      style={{ transform: `rotate(${rotate})` }}
    >
      {children}
    </span>
  );
}

// ─── Pixel divider 8x <i> ───
function PixelDivider({ dark = false }: { dark?: boolean }) {
  return (
    <div aria-hidden className={`r-pixel-divider ${dark ? "r-pixel-divider--dark" : ""}`}>
      {Array.from({ length: 24 }).map((_, i) => (
        <i key={i} style={{ opacity: 0.12 + ((i * 37) % 20) / 100 }} />
      ))}
    </div>
  );
}

// ─── Puntini pixel sparsi ───
function PixelDots({ count = 26, dark = true }: { count?: number; dark?: boolean }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`absolute h-1 w-1 ${dark ? "bg-emerald-300" : "bg-emerald-600"}`}
          style={{
            left: `${(i * 137.5 + 42) % 100}%`,
            top: `${(i * 97.3 + 13) % 100}%`,
            opacity: 0.08 + ((i * 53) % 24) / 100,
          }}
        />
      ))}
    </div>
  );
}

// ═══════════ MOCKUP ═══════════

function BrowserShell({ url, children, dark = false }: { url: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <div className={`r-window ${dark ? "r-window--dark" : ""}`}>
      <div className="r-window__bar">
        <span className="r-dot r-dot--red" />
        <span className="r-dot r-dot--yellow" />
        <span className="r-dot r-dot--green" />
        <span className="r-window__url">{url}</span>
      </div>
      {children}
    </div>
  );
}

function DashboardMockup() {
  return (
    <div className="bg-white p-5 text-left">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500">
            <Recycle className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-bold text-gray-900">Riciclapp</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">N</div>
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
        </div>
      </div>
      <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Prossime raccolte</p>
      <p className="mb-3 text-lg font-bold text-gray-900">Ciao, quartiere Isola 👋</p>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {[
          { v: "1.280", l: "Punti" },
          { v: "47", l: "Ricicli" },
          { v: "8", l: "Badge" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl bg-gray-50 p-3 text-center">
            <p className="text-lg font-bold text-gray-900">{s.v}</p>
            <p className="text-[10px] text-gray-400">{s.l}</p>
          </div>
        ))}
      </div>
      {[
        { d: "Lun 14 · Plastica", c: "bg-yellow-400" },
        { d: "Mer 16 · Vetro", c: "bg-emerald-500" },
        { d: "Ven 18 · Carta", c: "bg-blue-500" },
      ].map((r) => (
        <div key={r.d} className="mb-1.5 flex items-center gap-3 rounded-lg bg-gray-50 p-2.5">
          <span className={`flex h-6 w-6 items-center justify-center rounded-full ${r.c}`}>
            <Recycle className="h-3 w-3 text-white" />
          </span>
          <span className="flex-1 text-xs font-semibold text-gray-800">{r.d}</span>
          <span className="h-4 w-4 rounded-full border-2 border-emerald-300" />
        </div>
      ))}
    </div>
  );
}

function AIScanMockup() {
  return (
    // @container: le misure in cqi dei DISCENDENTI scalano con la larghezza
    // del phone. NB: su questo elemento niente cqi (un container non può
    // risolvere cqi contro sé stesso -> fallback alla viewport).
    <div className="@container bg-[#0c0f0d] p-2 text-left sm:p-2.5 lg:p-3">
      {/* ── status bar ── */}
      <div className="flex items-center justify-between px-[2cqi] pb-[3cqi] text-[6cqi] font-semibold text-white/45">
        <span className="tabular-nums">9:41</span>
        <span className="flex items-center gap-[1.8cqi] tracking-[0.08em]">
          <span className="relative flex h-[2.4cqi] w-[2.4cqi]">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-70" />
            <span className="relative inline-flex h-full w-full rounded-full bg-red-400" />
          </span>
          AI&nbsp;LIVE
        </span>
      </div>

      {/* ── viewfinder: proporzioni fisse, altezza mai hardcoded ── */}
      <div className="relative aspect-[10/10.5] overflow-hidden rounded-[5cqi] bg-gradient-to-br from-emerald-950 via-teal-950 to-neutral-900">
        {/* griglia di messa a fuoco */}
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(52,211,153,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,.6) 1px, transparent 1px)",
            backgroundSize: "12.5% 12.5%",
          }}
        />
        {/* vignettatura */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.55))]" />

        {/* centro */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-[2.5cqi] px-[8cqi]">
          <ScanLine className="h-[20cqi] w-[20cqi] text-emerald-300/80" strokeWidth={1.6} />
          <p className="text-center text-[6.5cqi] font-medium leading-snug text-white/65">
            Inquadra l&apos;oggetto
          </p>
        </div>

        {/* linea di scansione */}
        <motion.div
          className="absolute left-[6%] right-[6%] h-[0.8cqi] rounded-full bg-gradient-to-r from-transparent via-emerald-300 to-transparent shadow-[0_0_12px_2px_rgba(52,211,153,0.8)]"
          animate={{ top: ["12%", "86%", "12%"] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        />

        {/* angoli di messa a fuoco */}
        <span className="absolute left-[4cqi] top-[4cqi] h-[8cqi] w-[8cqi] rounded-tl-[2cqi] border-l-[1cqi] border-t-[1cqi] border-emerald-300/90" />
        <span className="absolute right-[4cqi] top-[4cqi] h-[8cqi] w-[8cqi] rounded-tr-[2cqi] border-r-[1cqi] border-t-[1cqi] border-emerald-300/90" />
        <span className="absolute bottom-[4cqi] left-[4cqi] h-[8cqi] w-[8cqi] rounded-bl-[2cqi] border-b-[1cqi] border-l-[1cqi] border-emerald-300/90" />
        <span className="absolute bottom-[4cqi] right-[4cqi] h-[8cqi] w-[8cqi] rounded-br-[2cqi] border-b-[1cqi] border-r-[1cqi] border-emerald-300/90" />

        {/* chip risultato live */}
        <div className="absolute inset-x-[5cqi] bottom-[5cqi] flex items-center justify-between gap-[2cqi] rounded-[3.5cqi] bg-black/55 px-[3.5cqi] py-[2.4cqi] backdrop-blur-sm">
          <span className="min-w-0 truncate text-[6cqi] font-bold leading-tight text-white">
            Bottiglia PET
          </span>
          <span className="shrink-0 rounded-full bg-emerald-400/20 px-[2.8cqi] py-[1cqi] text-[5.4cqi] font-bold tabular-nums text-emerald-300">
            98%
          </span>
        </div>
      </div>

      {/* ── result card ── */}
      <div className="mt-[4cqi] rounded-[4cqi] border border-emerald-400/20 bg-emerald-400/[0.06] p-[4cqi]">
        <p className="mb-[2cqi] flex items-center gap-[1.8cqi] text-[5.6cqi] font-bold uppercase tracking-[0.14em] text-emerald-300">
          <BrainCircuit className="h-[6cqi] w-[6cqi] shrink-0" /> AI Scan
        </p>
        <div className="flex items-center justify-between gap-[2.5cqi]">
          <div className="min-w-0">
            <p className="truncate text-[8.6cqi] font-bold leading-tight text-white">
              Bottiglia PET
            </p>
            <p className="mt-[1.2cqi] text-[6cqi] leading-snug text-white/50">
              Plastica · ~30&nbsp;g · sciacquala
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-500/20 px-[3.2cqi] py-[1.5cqi] text-[6cqi] font-bold tabular-nums text-emerald-300">
            +10&nbsp;pt
          </span>
        </div>
        {/* barra confidenza */}
        <div className="mt-[3cqi] h-[1.6cqi] overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[98%] rounded-full bg-gradient-to-r from-emerald-500 to-teal-300" />
        </div>
      </div>

      {/* ── azioni ── */}
      <div className="mt-[4cqi] grid grid-cols-2 gap-[2.5cqi]">
        <span className="flex min-h-[11cqi] items-center justify-center rounded-[3cqi] bg-emerald-500 px-[2cqi] text-center text-[7cqi] font-bold leading-tight text-white">
          Registra
        </span>
        <span className="flex min-h-[11cqi] items-center justify-center rounded-[3cqi] border border-white/15 px-[2cqi] text-center text-[7cqi] font-bold leading-tight text-white/70">
          Nuova scansione
        </span>
      </div>
    </div>
  );
}

// ═══════════ NAVBAR ═══════════

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`r-header ${scrolled ? "r-header--scrolled" : ""}`}>
      <div className="r-shell r-nav">
        <Link href="/" className="r-brand" aria-label="Riciclapp home">
          <span className="r-brand__mark"><Recycle className="h-5 w-5" strokeWidth={2.2} /></span>
          <span className="r-brand__name">Riciclapp</span>
        </Link>
        <nav className="r-nav__links" aria-label="Principale">
          <a href="#modes">Le mode</a>
          <a href="#how-it-works">Come funziona</a>
          <a href="#green">Per il tuo Comune</a>
        </nav>
        <div className="r-nav__actions">
          <Link href="/login" className="r-nav__login">Accedi</Link>
          <Link href="/login" className="r-button r-button--small">
            Unisciti <ArrowRight className="h-4 w-4" />
          </Link>
          <button className="r-nav__burger" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="r-nav__mobile">
          <a href="#modes" onClick={() => setOpen(false)}>Le mode</a>
          <a href="#how-it-works" onClick={() => setOpen(false)}>Come funziona</a>
          <a href="#green" onClick={() => setOpen(false)}>Per il tuo Comune</a>
          <Link href="/login" className="r-button" onClick={() => setOpen(false)}>
            Unisciti <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </header>
  );
}

// ═══════════ PAGE ═══════════

const MODES = [
  {
    icon: ScanLine, name: "Raw Scan", title: "Scatta. Sappi dove va.",
    have: "Bottiglia unta, scontrino, tetrapak?",
    type: "RICICLAPP DICE → Plastica. Sciacquala. +10 pt.",
    color: "r-mode--green",
  },
  {
    icon: Calendar, name: "Calendar Mode", title: "Mai più il giorno sbagliato.",
    have: "Vetro di giovedì o di venerdì?",
    type: "RICICLAPP DICE → Vetro mercoledì. Promemoria il giorno prima.",
    color: "r-mode--yellow",
  },
  {
    icon: MapPin, name: "Report Mode", title: "Vedi un problema? 30 secondi.",
    have: "Cassonetto rotto in piazza?",
    type: "RICICLAPP DICE → Foto + posizione inviate. Stato tracciato.",
    color: "r-mode--red",
  },
  {
    icon: Trophy, name: "Game Mode", title: "La differenziata che premia.",
    have: "47 ricicli, zero riconoscimenti?",
    type: "RICICLAPP DICE → Badge Eco-Warrior. Livello 4. 1.280 pt.",
    color: "r-mode--amber",
  },
  {
    icon: Shield, name: "Comune Mode", title: "La città sotto controllo.",
    have: "12 segnalazioni, 156 cittadini?",
    type: "RICICLAPP DICE → Mappa live, priorità, report mensile.",
    color: "r-mode--teal",
  },
];

const CHOICES = [
  { icon: Camera, title: "Scansiona", desc: "Inquadra un oggetto, l'AI dice dove va e ti dà i punti." },
  { icon: Bell, title: "Fatti ricordare", desc: "Notifiche il giorno prima. Non esporre mai il sacco sbagliato." },
  { icon: QrCode, title: "Segnala e traccia", desc: "Foto + posizione in 30 secondi. Segui la risoluzione live." },
];

const FAQS = [
  { q: "È davvero gratis?", a: "Sì. Tutte le funzioni per i cittadini — AI scan, calendario, segnalazioni, badge — sono gratuite. I Comuni pagano solo il pannello di gestione avanzato." },
  { q: "Come fa l'AI a sapere dove va un oggetto?", a: "La fotocamera riconosce materiale e forma, poi incrocia le regole della tua zona (ogni Comune ha calendari diversi). Se è ambiguo, ti mostra le due opzioni con il motivo." },
  { q: "Devo inserire l'indirizzo di casa?", a: "Basta la zona o il quartiere. Serve solo per mostrarti il calendario giusto e i punti di raccolta vicini. Niente dati sensibili." },
  { q: "Cosa succede quando segnalo un problema?", a: "La segnalazione va sulla mappa pubblica con foto e stato (aperta → in lavorazione → risolta). Il Comune la vede nel pannello e tu ricevi una notifica a ogni cambio." },
  { q: "Funziona anche per il mio Comune?", a: "Se il tuo Comune non c'è ancora, puoi usare le regole generiche nazionali e chiedere l'attivazione: bastano calendario e zone, la configurazione richiede un giorno." },
];

export default function LandingPage() {
  return (
    <div className="r-site">
      <a href="#main" className="r-skip">Salta al contenuto</a>
      <Navbar />

      <main id="main">
        {/* ═══════ HERO ═══════ */}
        <section className="r-hero">
          <PixelDots />
          <div className="r-shell r-hero__grid">
            <motion.div
              initial="hidden" animate="visible" variants={stagger}
              className="r-hero__copy"
            >
              <motion.div variants={fadeUp}>
                <Eyebrow dark>Raccolta differenziata smart · 100% gratuita</Eyebrow>
              </motion.div>
              <motion.h1 variants={fadeUp} className="r-h1">
                Meno<br />dubbi.<br />
                <span className="r-h1__accent">Più<br />pianeta.</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="r-lead">
                Scatta una foto, scopri dove va ogni rifiuto, guadagna punti
                e aiuta il tuo quartiere. La differenziata, senza foglietti
                sul frigo.
              </motion.p>
              <motion.div variants={fadeUp} className="r-hero__cta">
                <Link href="/login" className="r-button r-button--big">
                  Inizia gratis <ArrowRight className="h-5 w-5" />
                </Link>
                <a href="#modes" className="r-watch">
                  <span className="r-watch__play"><Play className="h-4 w-4 fill-current" /></span>
                  Guarda come funziona
                </a>
              </motion.div>
              <motion.div variants={fadeUp} className="r-hero__ticks" role="status" aria-live="polite">
                <span><Check className="h-3.5 w-3.5" /> AI Scan</span>
                <span><Check className="h-3.5 w-3.5" /> Calendario di zona</span>
                <span><Check className="h-3.5 w-3.5" /> 100% free</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.25 }}
              className="r-hero__art"
            >
              <div className="r-pixel-bubble">TU RICICLI. IO RICORDO. FUNZIONA.</div>
              <div className="r-hero__stack">
                <BrowserShell url="app.riciclapp.it">
                  <DashboardMockup />
                </BrowserShell>
                <div className="r-hero__phone">
                  <div className="r-phone">
                    <AIScanMockup />
                  </div>
                </div>
                <div className="r-float r-float--a">
                  <Medal className="h-4 w-4" /> +10 pt · Vetro
                </div>
                <div className="r-float r-float--b">
                  <Bell className="h-4 w-4" /> Mer: esponi il vetro
                </div>
              </div>
            </motion.div>
          </div>
          <div className="r-shell">
            <p className="r-hero__signoff">
              <Graffiti rotate="-1.5deg">Meno bidoni confusi.</Graffiti>{" "}
              <Graffiti rotate="1deg" className="r-graffiti--outline">Più main character green.</Graffiti>
            </p>
          </div>
        </section>

        <PixelDivider />

        {/* ═══════ MODE SHOWCASE ═══════ */}
        <section id="modes" className="r-section r-section--light">
          <div className="r-shell">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
              <motion.div variants={fadeUp} className="r-sec-head">
                <Eyebrow>Oltre la differenziata</Eyebrow>
                <h2 className="r-h2">I tuoi rifiuti.<br />Le tue regole. La tua città.</h2>
                <p className="r-sub">
                  Cinque mode, un&apos;idea: non devi studiare il calendario.
                  Ci pensa Riciclapp, tu vivi green.
                </p>
              </motion.div>

              <div className="r-modes">
                {MODES.map((m, i) => (
                  <motion.article key={m.name} variants={fadeUp} className={`r-mode-card ${m.color}`}>
                    <div className="r-mode-card__top">
                      <span className="r-mode-card__icon"><m.icon className="h-5 w-5" /></span>
                      <span className="r-mode-card__name">{String(i + 1).padStart(2, "0")} · {m.name}</span>
                    </div>
                    <h3 className="r-mode-card__title">{m.title}</h3>
                    <div className="r-mode-card__demo">
                      <p className="r-mode-card__have">HAI → {m.have}</p>
                      <p className="r-mode-card__type">{m.type}</p>
                    </div>
                  </motion.article>
                ))}
              </div>

              <motion.div variants={fadeUp} className="r-choices" aria-label="Tre modi di usarla">
                {CHOICES.map((c) => (
                  <div key={c.title} className="r-choice">
                    <c.icon className="h-5 w-5" />
                    <div>
                      <p className="r-choice__title">{c.title}</p>
                      <p className="r-choice__desc">{c.desc}</p>
                    </div>
                  </div>
                ))}
              </motion.div>

              <motion.div variants={fadeUp} className="r-sec-foot">
                <a href="#custom" className="r-button r-button--dark">
                  Esplora le zone <ArrowRight className="h-4 w-4" />
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ═══════ CUSTOM SHOWCASE ═══════ */}
        <section id="custom" className="r-section r-section--dark">
          <PixelDots count={18} />
          <div className="r-shell r-custom__grid">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
              <motion.div variants={fadeLeft}>
                <Eyebrow dark>Falla tua</Eyebrow>
                <h2 className="r-h2 r-h2--light">Crea la tua zona.</h2>
                <p className="r-sub r-sub--light">
                  Ogni Comune ricicla a modo suo. Imposta quartiere, regole
                  e promemoria: Riciclapp parla il dialetto del tuo bidone.
                </p>
                <ul className="r-checks">
                  {["Calendario per quartiere e stagione", "Punti di raccolta sulla mappa", "Promemoria e PDF mensile"].map((t) => (
                    <li key={t}><Check className="h-4 w-4" /> {t}</li>
                  ))}
                </ul>
              </motion.div>
            </motion.div>
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              variants={fadeRight} className="r-recipe"
            >
              <div className="r-recipe__head">
                <span className="r-recipe__dot" />
                <p>Zona demo · Isola, Milano</p>
              </div>
              <div className="r-recipe__body">
                <label>Nome zona<input defaultValue="Isola — Milano" aria-label="Nome zona" /></label>
                <label>Comportamento
                  <span className="r-recipe__tags">
                    <span className="on">Ricorda il giorno prima</span>
                    <span>PDF mensile</span>
                  </span>
                </label>
                <label>Istruzioni<textarea rows={2} defaultValue="Vetro il mercoledì. Plastica il lunedì. Ingombranti su prenotazione." aria-label="Istruzioni" /></label>
                <div className="r-recipe__preview">
                  <p className="r-recipe__say">HAI UN DUBBIO → “Il vetro quando lo espongo?”</p>
                  <p className="r-recipe__type">RICICLAPP RISPONDE → Mercoledì. Ti avviso martedì sera. 🔔</p>
                </div>
              </div>
            </motion.div>
          </div>
          <div className="r-shell">
            <p className="r-landscape">
              <Graffiti rotate="-1deg">Stessi rifiuti.</Graffiti>{" "}
              <Graffiti rotate="1.2deg" className="r-graffiti--outline-light">Più posti puliti.</Graffiti>
            </p>
          </div>
        </section>

        {/* ═══════ EVERYWHERE STRIP ═══════ */}
        <div className="r-strip" aria-hidden>
          <div className="r-strip__track">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i}>SCATTA · DIFFERENZIA · VINCI · <Star className="r-strip__star" /> </span>
            ))}
          </div>
        </div>

        {/* ═══════ WORKFLOW ═══════ */}
        <section id="how-it-works" className="r-section r-section--light">
          <div className="r-shell">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger} className="r-sec-head">
              <motion.div variants={fadeUp}>
                <Eyebrow>Dal dubbio al bidone</Eyebrow>
                <h2 className="r-h2">Dillo. Scattalo.<br />Differenzialo.</h2>
                <p className="r-sub">Inizi a fare la differenza in meno di un minuto.</p>
              </motion.div>
            </motion.div>
            <motion.ol
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              variants={stagger} className="r-steps"
            >
              {[
                { n: "01", icon: MapPin, t: "Scegli dove sei", d: "Quartiere e zona in 10 secondi. Il calendario si adatta da solo alle regole locali." },
                { n: "02", icon: Smartphone, t: "Premi Scansiona", d: "Foto all'oggetto o segnalazione con posizione. L'AI fa il resto e assegna i punti." },
                { n: "03", icon: Trophy, t: "Pausa. È differenziato.", d: "Badge, classifica e promemoria. Tu pensi al pianeta, noi al giorno giusto." },
              ].map((s) => (
                <motion.li key={s.n} variants={fadeUp} className="r-step">
                  <span className="r-step__num">{s.n}</span>
                  <span className="r-step__icon"><s.icon className="h-6 w-6" /></span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </section>

        {/* ═══════ GREEN BY DESIGN ═══════ */}
        <section id="green" className="r-section r-section--dark">
          <PixelDots count={16} />
          <div className="r-shell r-green__grid">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
              <motion.div variants={fadeLeft}>
                <Eyebrow dark>Green by design</Eyebrow>
                <h2 className="r-h2 r-h2--light">Leggera. Gratis.<br />Tua.</h2>
                <div className="r-schema" aria-label="Come funziona il flusso">
                  <span>La tua foto</span>
                  <ArrowRight className="h-4 w-4" />
                  <span className="r-schema__core"><Recycle className="h-4 w-4" /> Riciclapp</span>
                  <ArrowRight className="h-4 w-4" />
                  <span>Il tuo punto</span>
                </div>
              </motion.div>
            </motion.div>
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
              variants={stagger} className="r-facts"
            >
              {[
                { icon: Smartphone, t: "Pensata per telefoni veri", d: "Funziona anche su dispositivi datati e connessioni lente. Niente app pesante." },
                { icon: Shield, t: "Privacy sobria", d: "Solo zona e foto che scegli tu. Niente tracciamento, niente rivendita di dati." },
                { icon: FileDown, t: "Resta piccola, resta gratis", d: "Calendario esportabile in PDF, promemoria essenziali, funzioni chiare per tutti." },
              ].map((f) => (
                <motion.div key={f.t} variants={fadeRight} className="r-fact">
                  <f.icon className="h-5 w-5" />
                  <div><h3>{f.t}</h3><p>{f.d}</p></div>
                </motion.div>
              ))}
            </motion.div>
          </div>
          <div className="r-shell">
            <div className="r-stats" aria-label="Numeri">
              {[
                { icon: Recycle, v: "10+", l: "Categorie riconosciute" },
                { icon: MapPin, v: "5", l: "Zone già attive" },
                { icon: Star, v: "100%", l: "Gratis per i cittadini" },
                { icon: Timer, v: "30s", l: "Per una segnalazione" },
              ].map((s) => (
                <div key={s.l} className="r-stat">
                  <s.icon className="h-5 w-5" />
                  <p className="r-stat__v">{s.v}</p>
                  <p className="r-stat__l">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ FAQ ═══════ */}
        <section className="r-section r-section--light">
          <div className="r-shell r-faq__wrap">
            <Eyebrow>Domande? Giusto così.</Eyebrow>
            <h2 className="r-h2">Un po&apos; di più<br />sul bidone intelligente.</h2>
            <div className="r-faq">
              {FAQS.map((f) => (
                <details key={f.q} className="r-faq__item">
                  <summary>
                    {f.q}
                    <ChevronDown className="r-faq__chev h-4 w-4" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ CTA ═══════ */}
        <section className="r-cta">
          <PixelDots count={20} />
          <div className="r-shell r-cta__inner">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }} transition={{ duration: 0.55, ease: "easeOut" }}
            >
              <div className="r-cta__mark"><Leaf className="h-7 w-7 text-white" /></div>
              <Graffiti rotate="-1.5deg" className="r-graffiti--on-dark">Meno tastiera. Più pianeta.</Graffiti>
              <h2 className="r-h2 r-h2--light">Il tuo bidone.<br />First in line.</h2>
              <p className="r-sub r-sub--light">
                Unisciti ai cittadini green: calendario giusto, punti veri,
                quartiere più pulito. Gratis, per sempre.
              </p>
              <div className="r-hero__cta r-hero__cta--center">
                <Link href="/login" className="r-button r-button--big">
                  Registrati gratis <ArrowRight className="h-5 w-5" />
                </Link>
                <Link href="/login" className="r-button r-button--ghost">
                  <Search className="h-4 w-4" /> Accedi
                </Link>
              </div>
              <p className="r-cta__micro">
                <Users className="h-3.5 w-3.5" /> Quartieri attivi in crescita ·{" "}
                <BarChart3 className="h-3.5 w-3.5" /> Report per i Comuni ·{" "}
                <Sparkles className="h-3.5 w-3.5" /> Badge ogni settimana
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      <CookieBanner />

      <footer className="r-footer">
        <div className="r-footer__glow" aria-hidden="true" />
        <div className="r-shell r-footer__wrap">
          <div className="r-footer__top">
            <div className="r-footer__brand">
              <Link href="/" className="r-brand" aria-label="Riciclapp home">
                <span className="r-brand__mark"><Recycle className="h-5 w-5" strokeWidth={2.2} /></span>
                <span>
                  <span className="r-brand__name">Riciclapp</span>
                  <span className="r-footer__tag">ricicla · risparmia · vinci</span>
                </span>
              </Link>
              <p className="r-footer__desc">Differenziata intelligente per cittadini e Comuni. Meno tastiera, più pianeta.</p>
            </div>
            <div className="r-footer__nav">
              <nav className="r-footer__col" aria-label="Prodotto">
                <span className="r-footer__title">Prodotto</span>
                <a href="#modes">Le mode</a>
                <a href="#how-it-works">Come funziona</a>
                <a href="#green">Per il tuo Comune</a>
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
            <p className="r-footer__copy">© {new Date().getFullYear()} Riciclapp · Differenziata intelligente</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
