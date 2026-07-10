# Riciclapp — Smaltimento Intelligente dei Rifiuti

> Webapp per la gestione della raccolta differenziata con dashboard cittadini, pannello admin, gamification e scansione AI dei rifiuti tramite fotocamera.

| Landing Page | Dashboard |
|---|---|
| ![Landing](screenshots/01-landing.jpg) | ![Dashboard](screenshots/04-dashboard.jpg) |

---

## Funzionalità

### Cittadino
- **Scansione AI** — Inquadra un rifiuto con la fotocamera e l'app lo riconosce automaticamente (Google Gemini), indicando come smaltirlo correttamente
- **Ricerca manuale** — Cerca un oggetto per nome e scopri categoria, istruzioni di riciclo e curiosità
- **Calendario raccolta** — Visualizza i giorni di raccolta per ogni tipologia di rifiuto nella tua zona
- **Segnalazioni** — Segnala rifiuti abbandonati, cassonetti pieni/rotti o discariche abusive con foto e geolocalizzazione
- **Gamification** — Guadagna punti, sblocca badge e completa sfide per diventare un campione del riciclo
- **Storico scansioni** — Cronologia di tutte le ricerche e scansioni effettuate

| Scansione AI | Ricerca Manuale |
|---|---|
| ![Riciclo](screenshots/05-riciclo.jpg) | ![Ricerca](screenshots/06-riciclo-search.jpg) |

| Dettaglio Oggetto | Calendario Raccolta |
|---|---|
| ![Dettaglio](screenshots/07-riciclo-detail.jpg) | ![Calendario](screenshots/08-calendario.jpg) |

| Segnalazioni | Gamification |
|---|---|
| ![Segnalazioni](screenshots/09-segnalazioni.jpg) | ![Gamification](screenshots/10-gamification.jpg) |

### Amministratore
- **Dashboard statistica** — Visualizza metriche su utenti, segnalazioni e punteggi
- **Gestione segnalazioni** — Vedi tutte le segnalazioni su mappa e cambia lo stato (aperta → in lavorazione → chiusa)
- **Calendario raccolta** — Configura i giorni e gli orari di raccolta per ogni zona
- **Gestione utenti** — Elenco utenti, modifica punti e badge

| Admin Dashboard | Admin Segnalazioni |
|---|---|
| ![Admin](screenshots/11-admin.jpg) | ![Admin Segnalazioni](screenshots/12-admin-segnalazioni.jpg) |

| Admin Calendario | Admin Utenti |
|---|---|
| ![Admin Calendario](screenshots/13-admin-calendario.jpg) | ![Admin Utenti](screenshots/14-admin-utenti.jpg) |

---

## Tech Stack

| Categoria | Tecnologia |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| **Linguaggio** | TypeScript |
| **Database** | SQLite (locale) / Prisma 6 |
| **Autenticazione** | NextAuth v5 (beta) — Credenziali + Google OAuth |
| **Stile** | Tailwind CSS v4 |
| **Componenti** | Lucide React, Framer Motion |
| **Mappe** | Leaflet + React-Leaflet |
| **AI** | Google Gemini (`@google/generative-ai`) |
| **Form** | React Hook Form + Zod |
| **Grafici** | Recharts |

---

## Per Iniziare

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
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-here"
AUTH_TRUST_HOST=true
GEMINI_API_KEY="your-gemini-api-key"
```

### Avvio

```bash
npm run db:push    # Crea il database SQLite
npm run db:seed    # Popola con dati di esempio
npm run dev        # Avvia su http://localhost:3000
```

### Credenziali di Default

| Ruolo | Email | Password |
|---|---|---|
| **Admin** | `admin@example.com` | `admin123` |
| **User** | `marco@example.com` | `password123` |

---

## Struttura

```
src/
├── app/
│   ├── (auth)/login        # Pagina di login
│   ├── admin/              # Pannello amministratore
│   ├── api/                # API routes (auth, ricerche, segnalazioni, ...)
│   └── dashboard/          # Area cittadino
├── components/
│   ├── notifications/      # Campanella notifiche
│   └── shared/             # SessionProvider, ScrollLink
├── lib/                    # Auth, Prisma, utility
└── types/                  # TypeScript definitions
```

---

## Licenza

Progetto realizzato a scopo didattico per l'Istituto Tecnico Superiore.
