<div align="center">
  <img src="screenshots/01-landing.jpg" alt="Riciclapp Hero" width="800" style="border-radius: 16px; box-shadow: 0 8px 32px rgba(0,0,0,0.15);">

  <br><br>

  <h1>♻️ Riciclapp</h1>
  <p><strong>Smaltimento Intelligente dei Rifiuti</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4">
    <img src="https://img.shields.io/badge/Prisma_6-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 6">
    <img src="https://img.shields.io/badge/NextAuth_v5-8B5CF6?style=for-the-badge&logo=nextauth&logoColor=white" alt="NextAuth v5">
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  </p>

  <p>
    <a href="#-funzionalità">Funzionalità</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-per-iniziare">Per Iniziare</a> •
    <a href="#-struttura">Struttura</a> •
    <a href="#-licenza">Licenza</a>
  </p>

  <br>

  <img src="screenshots/02-landing-bottom.jpg" alt="Features Preview" width="800" style="border-radius: 16px; box-shadow: 0 8px 32px rgba(0,0,0,0.15);">
</div>

<br>

---

## ✨ Funzionalità

### 👤 Cittadino

| | |
|---|---|
| **🧠 Scansione AI** — Inquadra un rifiuto con la fotocamera, l'IA lo riconosce e ti dice come smaltirlo correttamente. Guadagna punti per ogni scansione! | **🔍 Ricerca Manuale** — Cerca un oggetto per nome e scopri categoria, istruzioni di riciclo e curiosità. |
| <img src="screenshots/13-riciclo.jpg" width="380"> | <img src="screenshots/18-impostazioni.jpg" width="380"> |

| | |
|---|---|
| **📊 Dashboard Personale** — Monitora i tuoi punti, badge, statistiche di riciclo e segnalazioni in un colpo d'occhio. | **📅 Calendario Raccolta** — Visualizza i giorni di raccolta per ogni tipologia di rifiuto nella tua zona. Esporta in PDF. |
| <img src="screenshots/12-dashboard.jpg" width="380"> | <img src="screenshots/14-calendario.jpg" width="380"> |

| | |
|---|---|
| **📍 Segnalazioni** — Segnala rifiuti abbandonati, cassonetti pieni/rotti o discariche abusive con foto e geolocalizzazione. | **🎮 Gamification** — Guadagna punti, sblocca badge e completa sfide per diventare un campione del riciclo. |
| <img src="screenshots/15-segnalazioni.jpg" width="380"> | <img src="screenshots/16-gamification.jpg" width="380"> |

| | |
|---|---|
| **🔔 Notifiche** — Ricevi aggiornamenti in tempo reale su badge sbloccati, sfide completate e stato delle segnalazioni. | **⚙️ Impostazioni** — Modifica il profilo, cambia password, attiva la 2FA e gestisci le preferenze. |
| <img src="screenshots/17-notifiche.jpg" width="380"> | <img src="screenshots/18-impostazioni.jpg" width="380"> |

### 🔐 Amministratore

| | |
|---|---|
| **📈 Dashboard Statistica** — Visualizza metriche su utenti, segnalazioni e punteggi con grafici interattivi. | **🗺️ Gestione Segnalazioni** — Vedi tutte le segnalazioni su mappa e cambia lo stato (aperta → in lavorazione → chiusa). |
| <img src="screenshots/04-admin-dashboard.jpg" width="380"> | <img src="screenshots/05-admin-segnalazioni.jpg" width="380"> |

| | |
|---|---|
| **📅 Calendario Raccolta** — Configura i giorni e gli orari di raccolta per ogni zona e tipologia di rifiuto. | **👥 Gestione Utenti** — Elenco utenti, modifica punti e badge, monitora l'attività. |
| <img src="screenshots/06-admin-calendario.jpg" width="380"> | <img src="screenshots/07-admin-utenti.jpg" width="380"> |

| | |
|---|---|
| **🏆 Gestione Badge & Sfide** — Crea e gestisci badge e sfide per la gamification. | **📊 Statistiche Avanzate** — Grafici e analisi dettagliate sull'andamento del servizio. |
| <img src="screenshots/09-admin-badge.jpg" width="380"><br><img src="screenshots/10-admin-sfide.jpg" width="380"> | <img src="screenshots/11-admin-statistiche.jpg" width="380"> |

| | |
|---|---|
| **📦 Gestione Oggetti** — CRUD completo degli oggetti riciclabili con riconoscimento AI. | **🔑 Accesso Sicuro** — Login con credenziali o Google OAuth, protezione 2FA, rate limiting. |
| <img src="screenshots/08-admin-oggetti.jpg" width="380"> | <img src="screenshots/03-login.jpg" width="380"> |

---

## 🛠️ Tech Stack

| Categoria | Tecnologia |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org) — App Router, Turbopack |
| **Linguaggio** | TypeScript |
| **Database** | PostgreSQL (Supabase) via Prisma 6 ORM |
| **Autenticazione** | NextAuth v5 (beta) — Credenziali + Google OAuth + 2FA (TOTP) |
| **Stile** | Tailwind CSS v4 — Tema chiaro/scuro, design system custom |
| **Componenti UI** | Radix UI Primitives, Lucide React, Framer Motion |
| **AI** | OpenCode Go (Qwen 3.7+) — Riconoscimento rifiuti via foto |
| **Mappe** | Leaflet + React-Leaflet |
| **Form** | React Hook Form + Zod |
| **Grafici** | Recharts |
| **Notifiche** | Polling in tempo reale (30s) |
| **File Upload** | UploadThing |
| **PDF** | jsPDF + html2canvas |
| **Rate Limiting** | Middleware personalizzato (10 req/min su auth) |
| **Deploy** | Vercel + Supabase |

---

## 🚀 Per Iniziare

### Prerequisiti

- Node.js 20+
- npm

### Installazione

```bash
git clone https://github.com/LelloX/riciclapp.git
cd riciclapp
npm install
```

### Configurazione

Crea un file `.env` nella root:

```env
DATABASE_URL="postgresql://..."
AUTH_SECRET="your-secret-here"
AUTH_TRUST_HOST=true
OPENCODE_API_KEY="sk-your-key"   # Per AI scan (opzionale)
```

### Avvio

```bash
npm run db:push    # Crea il database
npm run db:seed    # Popola con dati di esempio
npm run dev        # Avvia su http://localhost:3000
```

### Credenziali di Default

| Ruolo | Email | Password |
|---|---|---|
| **Admin** | `admin@riciclapp.it` | `admin123` |
| **User** | `mario@example.it` | `user123` |

---

## 📁 Struttura

```
riciclapp/
├── prisma/                    # Schema DB + seed
├── screenshots/               # Screenshot per il README
├── src/
│   ├── app/
│   │   ├── (auth)/login       # Pagina di login/registrazione
│   │   ├── admin/             # Pannello amministratore
│   │   │   ├── badge/         # Gestione badge
│   │   │   ├── calendario/    # Configurazione calendario
│   │   │   ├── oggetti/       # CRUD oggetti riciclabili
│   │   │   ├── segnalazioni/  # Gestione segnalazioni
│   │   │   ├── sfide/         # Gestione sfide
│   │   │   ├── statistiche/   # Grafici e analytics
│   │   │   └── utenti/        # Gestione utenti
│   │   ├── api/               # API routes (auth, ricerche, segnalazioni, ...)
│   │   ├── dashboard/         # Area cittadino
│   │   │   ├── calendario/    # Calendario raccolta
│   │   │   ├── gamification/  # Punti, badge, classifica
│   │   │   ├── impostazioni/  # Profilo e 2FA
│   │   │   ├── notifiche/     # Storico notifiche
│   │   │   ├── riciclo/       # Scansione AI + ricerca
│   │   │   └── segnalazioni/  # Segnalazioni cittadino
│   │   └── layout.tsx         # Layout root
│   ├── components/
│   │   ├── calendar/          # Componenti calendario + PDF
│   │   ├── notifications/     # Campanella notifiche
│   │   ├── shared/            # Shell, SessionProvider
│   │   └── ui/                # 13 componenti Radix UI
│   ├── lib/                   # Auth, Prisma, utility
│   ├── middleware.ts          # Rate limiting
│   └── types/                 # TypeScript definitions
```

---

## 🧠 AI Scan

Il cuore dell'app: inquadra un rifiuto con la fotocamera e l'IA lo riconosce istantaneamente.

**Come funziona:**
1. Scatta una foto al rifiuto
2. L'immagine viene inviata all'API OpenCode Go (modello Qwen 3.7+)
3. L'IA restituisce: nome, categoria, istruzioni di smaltimento e curiosità
4. L'oggetto viene abbinato al database esistente o proposto come nuovo
5. Guadagni **5 punti** per oggetti noti, **25 punti** per nuovi inserimenti

---

## 🎯 Gamification

Sistema di reward per incentivare la raccolta differenziata:

- **Punti** — Guadagni punti per scansioni, segnalazioni e ricerche
- **Badge** — Sblocca badge raggiungendo soglie (es. "100 scansioni", "50 segnalazioni")
- **Sfide** — Partecipa a sfide a tempo per moltiplicare i punti
- **Classifica** — Confrontati con gli altri cittadini della tua zona
- **Notifiche** — Ricevi avvisi quando sblocchi un badge o completi una sfida

---

## 📄 Licenza

Progetto realizzato a scopo didattico per l'Istituto Tecnico Superiore.

---

<div align="center">
  <p>
    <strong>Riciclapp</strong> — <em>Smaltimento Intelligente dei Rifiuti</em>
  </p>
  <p>
    <a href="https://github.com/LelloX/riciclapp">GitHub</a>
  </p>
</div>
