import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import ScrollLink from "@/components/ScrollLink";
import { Recycle, ArrowRight, AlertTriangle, Calendar, Trophy, Search, BarChart3, Users, Leaf, Cpu } from "lucide-react";

const features = [
  { icon: Search, title: "Riciclo Smart", desc: "Cerca un oggetto e scopri come smaltirlo correttamente con la nostra guida intelligente." },
  { icon: Calendar, title: "Calendario Raccolta", desc: "Consulta il calendario della raccolta differenziata in base alla tua zona." },
  { icon: AlertTriangle, title: "Segnalazioni", desc: "Segnala rifiuti abbandonati, cassonetti pieni o rotti direttamente dalla app." },
  { icon: Trophy, title: "Gamification", desc: "Guadagna punti, sblocca badge e completa sfide per diventare un cittadino green." },
];

const stats = [
  { value: "10+", label: "Categorie rifiuti" },
  { value: "5", label: "Zone coperte" },
  { value: "100%", label: "Gratuito" },
  { value: "24/7", label: "Disponibile" },
];

export default async function HomePage() {
  const session = await auth();

  if (session?.user) {
    if (session.user.ruolo === "ADMIN") {
      redirect("/admin");
    }
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-sm">
              <Recycle className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">Riciclapp</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Accedi</Link>
            <Link href="/login" className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md">
              Registrati
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-emerald-50/50 to-white px-6 py-24 sm:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.08)_0%,transparent_50%)]" />
        <div className="mx-auto max-w-4xl text-center relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-sm font-medium text-emerald-700 shadow-sm">
            <Recycle className="h-4 w-4" />
            Gestione Rifiuti Intelligente
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
            Semplifichiamo la{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent">raccolta differenziata</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            Riciclapp aiuta cittadini e amministratori a gestire la raccolta differenziata in modo intelligente.
            Segnala problemi, consulta il calendario e guadagna punti.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 hover:shadow-xl">
              Inizia ora <ArrowRight className="h-4 w-4" />
            </Link>
            <ScrollLink href="#features" className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-7 py-3.5 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:border-gray-300 hover:shadow-md">
              Scopri di più
            </ScrollLink>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-gray-100 bg-white px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-bold text-emerald-600">{s.value}</p>
                <p className="mt-1 text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Tutto ciò che ti serve</h2>
            <p className="mt-3 text-gray-500">Una piattaforma completa per la gestione dei rifiuti urbani</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Come funziona</h2>
            <p className="mt-3 text-gray-500">In tre semplici passi</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { step: "01", icon: Users, title: "Registrati", desc: "Crea il tuo account in pochi secondi. Scegli la tua zona per ricevere informazioni personalizzate." },
              { step: "02", icon: Leaf, title: "Contribuisci", desc: "Segnala problemi, cerca oggetti nella guida riciclo e partecipa alle sfide per guadagnare punti." },
              { step: "03", icon: BarChart3, title: "Monitora", desc: "Tieni traccia dei tuoi progressi, dei badge ottenuti e dell'impatto ambientale." },
            ].map((item) => (
              <div key={item.step} className="relative rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-600">
                  <item.icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-500">{item.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-3xl rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 px-8 py-16 text-center shadow-xl">
          <h2 className="text-3xl font-bold text-white">Pronto a fare la differenza?</h2>
          <p className="mt-3 text-emerald-100">Unisciti alla community e inizia a contribuire oggi stesso.</p>
          <Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-emerald-700 shadow-sm transition-all hover:bg-emerald-50 hover:shadow-md">
            Registrati gratuitamente <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                <Recycle className="h-4 w-4 text-emerald-600" />
              </div>
              <span className="text-sm font-bold text-gray-900">Riciclapp</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span>Gestione Rifiuti Intelligente</span>
              <span className="hidden md:inline">&middot;</span>
              <span>&copy; {new Date().getFullYear()} Riciclapp</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}