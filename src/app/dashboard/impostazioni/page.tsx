"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  User, Loader2, Save, Shield, Bell, Globe, Eye, Key,
  Smartphone, Trash2, Camera, CheckCircle2, XCircle, AlertTriangle,
  ExternalLink, Unlink, Lock, ChevronLeft, Copy, Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const ZONE = ["centro", "periferia", "nord", "sud", "ovest"];

export default function ImpostazioniPage() {
  const router = useRouter();
  const { data: session, update } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingKey, setSavingKey] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [name, setName] = useState("");
  const [zona, setZona] = useState("");
  const [lingua, setLingua] = useState("it");
  const [visibileClassifica, setVisibileClassifica] = useState(true);
  const [prefNotifiche, setPrefNotifiche] = useState({
    badge: true, punti: true, segnalazioni: true, sfide: true,
  });
  const [hasGoogle, setHasGoogle] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);

  // Password dialog
  const [showPassword, setShowPassword] = useState(false);
  const [vecchiaPassword, setVecchiaPassword] = useState("");
  const [nuovaPassword, setNuovaPassword] = useState("");
  const [confermaPassword, setConfermaPassword] = useState("");
  const [salvandoPassword, setSalvandoPassword] = useState(false);

  // 2FA dialogs
  const [show2FA, setShow2FA] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [codice2FA, setCodice2FA] = useState("");
  const [verificando2FA, setVerificando2FA] = useState(false);

  // Delete dialog
  const [showDelete, setShowDelete] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [eliminando, setEliminando] = useState(false);

  // Email verify
  const [verificandoEmail, setVerificandoEmail] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => {
        setName(data.name || "");
        setZona(data.zona || "");
        setLingua(data.lingua || "it");
        setVisibileClassifica(data.visibileClassifica ?? true);
        setHasGoogle(!!data.googleId);
        setHasPassword(!!data.password);
        setEmailVerified(data.emailVerified);
        setTwoFactorEnabled(data.twoFactorEnabled);
        setApiKey(data.apiKey || "");
        try {
          const p = JSON.parse(data.prefNotifiche || "{}");
          setPrefNotifiche({ badge: true, punti: true, segnalazioni: true, sfide: true, ...p });
        } catch { /* keep defaults */ }
      })
      .catch(() => toast.error("Errore nel caricamento"))
      .finally(() => setLoading(false));
  }, []);

  const salvaProfilo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, zona }),
      });
      if (res.ok) toast.success("Profilo aggiornato");
      else toast.error("Errore durante il salvataggio");
    } catch {
      toast.error("Errore di rete");
    } finally {
      setSaving(false);
    }
  };

  const salvaPreferenze = async () => {
    setSavingPrefs(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lingua,
          visibileClassifica,
          prefNotifiche: JSON.stringify(prefNotifiche),
        }),
      });
      if (res.ok) toast.success("Preferenze salvate");
      else toast.error("Errore durante il salvataggio");
    } catch {
      toast.error("Errore di rete");
    } finally {
      setSavingPrefs(false);
    }
  };

  const uploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("avatar", file);
    const res = await fetch("/api/me/avatar", { method: "POST", body: fd });
    if (res.ok) {
      toast.success("Avatar aggiornato");
      update();
    } else toast.error("Errore upload");
  };

  const verificaEmail = async () => {
    setVerificandoEmail(true);
    const res = await fetch("/api/me/verify-email", { method: "POST" });
    if (res.ok) {
      toast.success("Email verificata!");
      setEmailVerified(true);
    } else {
      const err = await res.json();
      toast.error(err.error || "Errore");
    }
    setVerificandoEmail(false);
  };

  const cambiaPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nuovaPassword !== confermaPassword) {
      toast.error("Le password non coincidono");
      return;
    }
    setSalvandoPassword(true);
    const res = await fetch("/api/me/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vecchia: vecchiaPassword || undefined, nuova: nuovaPassword }),
    });
    if (res.ok) {
      toast.success("Password aggiornata");
      setHasPassword(true);
      setShowPassword(false);
      setVecchiaPassword("");
      setNuovaPassword("");
      setConfermaPassword("");
    } else {
      const err = await res.json();
      toast.error(err.error || "Errore");
    }
    setSalvandoPassword(false);
  };

  const setup2FA = async () => {
    const res = await fetch("/api/me/2fa/setup", { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setQrCode(data.qr);
      setShow2FA(true);
    } else toast.error("Errore setup 2FA");
  };

  const verifica2FA = async () => {
    setVerificando2FA(true);
    const res = await fetch("/api/me/2fa/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codice: codice2FA }),
    });
    if (res.ok) {
      toast.success("2FA attivato!");
      setTwoFactorEnabled(true);
      setShow2FA(false);
      setCodice2FA("");
    } else {
      const err = await res.json();
      toast.error(err.error || "Codice non valido");
    }
    setVerificando2FA(false);
  };

  const disabilita2FA = async () => {
    const res = await fetch("/api/me/2fa/disable", { method: "POST" });
    if (res.ok) {
      toast.success("2FA disattivato");
      setTwoFactorEnabled(false);
    } else toast.error("Errore");
  };

  const scollegaGoogle = async () => {
    if (!hasPassword) {
      toast.error("Imposta prima una password");
      return;
    }
    const res = await fetch("/api/me/unlink-google", { method: "POST" });
    if (res.ok) {
      toast.success("Google scollegato");
      setHasGoogle(false);
    } else {
      const err = await res.json();
      toast.error(err.error || "Errore");
    }
  };

  const eliminaAccount = async () => {
    if (deleteConfirm !== "ELIMINA") return;
    setEliminando(true);
    const res = await fetch("/api/me", { method: "DELETE" });
    if (res.ok) {
      toast.success("Account eliminato");
      await signOut({ callbackUrl: "/" });
    } else toast.error("Errore");
    setEliminando(false);
  };

  const toggleNotifica = (key: keyof typeof prefNotifiche) => {
    const next = { ...prefNotifiche, [key]: !prefNotifiche[key] };
    setPrefNotifiche(next);
    fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prefNotifiche: JSON.stringify(next) }),
    }).then((r) => {
      if (r.ok) toast.success("Preferenze notifiche aggiornate");
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {/* PROFILO */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="lg:col-start-1 lg:row-start-1 lg:self-start">
        <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <User className="h-4 w-4" />
                </div>
                <h2>Profilo</h2>
              </div>
            </div>
            <form onSubmit={salvaProfilo} className="space-y-4">
              <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                <div className="relative group shrink-0">
                  <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-gradient-brand text-lg sm:text-xl font-bold text-white overflow-hidden">
                    {session?.user?.image ? (
                      <img src={session.user.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      session?.user?.name?.charAt(0)?.toUpperCase() || "U"
                    )}
                  </div>
                  <label className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/0 transition-colors group-hover:bg-black/40">
                    <Camera className="h-5 w-5 text-white opacity-0 transition-opacity group-hover:opacity-100" />
                    <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
                  </label>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{session?.user?.name || "Utente"}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <p className="text-sm text-muted-foreground truncate max-w-[180px] sm:max-w-none">{session?.user?.email}</p>
                    {emailVerified ? (
                      <Badge variant="success" className="text-[10px] px-1.5 py-0 h-4">
                        <CheckCircle2 className="h-3 w-3 mr-0.5" /> Verificata
                      </Badge>
                    ) : (
                      <>
                        <Badge variant="warning" className="text-[10px] px-1.5 py-0 h-4">
                          <XCircle className="h-3 w-3 mr-0.5" /> Non verificata
                        </Badge>
                        <button
                          type="button"
                          onClick={verificaEmail}
                          disabled={verificandoEmail}
                          className="text-[11px] font-medium text-primary hover:underline"
                        >
                          {verificandoEmail ? "..." : "Verifica"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Nome</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Il tuo nome" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Zona</label>
                <Select value={zona} onValueChange={setZona}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Seleziona zona" />
                  </SelectTrigger>
                  <SelectContent>
                    {ZONE.map((z) => (
                      <SelectItem key={z} value={z}>{z}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <button type="submit" className="r-btn w-full sm:w-auto" disabled={saving}>
                {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                Salva modifiche
              </button>
            </form>
        </div>
      </motion.div>

      {/* NOTIFICHE */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="lg:col-start-2 lg:row-start-1 lg:self-start">
        <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <Bell className="h-4 w-4" />
                </div>
                <h2>Notifiche</h2>
              </div>
            </div>
            <div className="space-y-4">
              <NotificaToggle
                label="Badge sbloccati"
                checked={prefNotifiche.badge}
                onChange={() => toggleNotifica("badge")}
              />
              <NotificaToggle
                label="Punti guadagnati"
                checked={prefNotifiche.punti}
                onChange={() => toggleNotifica("punti")}
              />
              <NotificaToggle
                label="Segnalazioni"
                checked={prefNotifiche.segnalazioni}
                onChange={() => toggleNotifica("segnalazioni")}
              />
              <NotificaToggle
                label="Sfide"
                checked={prefNotifiche.sfide}
                onChange={() => toggleNotifica("sfide")}
              />
            </div>
        </div>
      </motion.div>

      {/* PREFERENZE */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-start-2 lg:row-start-2 lg:self-start">
        <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <Globe className="h-4 w-4" />
                </div>
                <h2>Preferenze</h2>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Lingua</p>
                  <p className="text-xs text-muted-foreground">Lingua dell&apos;interfaccia</p>
                </div>
                <Select value={lingua} onValueChange={(v) => { setLingua(v); setTimeout(salvaPreferenze, 100); }}>
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="it">Italiano</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Visibilità classifica</p>
                  <p className="text-xs text-muted-foreground">Appari nella leaderboard pubblica</p>
                </div>
                <Switch
                  checked={visibileClassifica}
                  onCheckedChange={(v) => { setVisibileClassifica(v); setTimeout(salvaPreferenze, 100); }}
                />
              </div>
            </div>
        </div>
      </motion.div>

      {/* API KEY */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.13 }} className="lg:col-start-2 lg:row-start-3 lg:self-start">
        <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <Key className="h-4 w-4" />
                </div>
                <h2>Chiave API</h2>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Inserisci la tua chiave Groq personale (console.groq.com) per il riconoscimento AI. Se non impostata, viene usata GROQ_API_KEY del sistema.
            </p>
            <div className="space-y-3">
              <div className="relative">
                <Input
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="gsk-..."
                  className="pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
              <button
                className="r-btn r-btn--sm w-full sm:w-auto"
                onClick={async () => {
                  setSavingKey(true);
                  try {
                    const res = await fetch("/api/me", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ apiKey: apiKey || null }),
                    });
                    if (res.ok) toast.success("Chiave API salvata");
                    else toast.error("Errore durante il salvataggio");
                  } catch {
                    toast.error("Errore di rete");
                  } finally {
                    setSavingKey(false);
                  }
                }}
                disabled={savingKey}
              >
                {savingKey ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
                Salva chiave
              </button>
            </div>
        </div>
      </motion.div>

      {/* SICUREZZA */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="lg:col-start-1 lg:row-start-2 lg:row-span-2 lg:self-start">
        <div className="r-dash-card">
            <div className="r-dash-sec">
              <div className="r-dash-sec__left">
                <div className="r-dash-sec__mark">
                  <Shield className="h-4 w-4" />
                </div>
                <h2>Sicurezza</h2>
              </div>
            </div>
            <div className="space-y-5 divide-y divide-border/50">
              {/* Google */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Google</p>
                    <p className="text-xs text-muted-foreground">
                      {hasGoogle ? "Collegato" : "Non collegato"}
                    </p>
                  </div>
                </div>
                {hasGoogle ? (
                  <Button variant="outline" size="sm" onClick={scollegaGoogle} className="text-red-500">
                    <Unlink className="h-3.5 w-3.5 mr-1" /> Scollega
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => signIn("google", { callbackUrl: "/dashboard/impostazioni" })}>
                    <ExternalLink className="h-3.5 w-3.5 mr-1" /> Collega
                  </Button>
                )}
              </div>

              {/* Password */}
              <div className="flex items-center justify-between gap-4 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                    <Key className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Password</p>
                    <p className="text-xs text-muted-foreground">
                      {hasPassword ? "●●●●●●●●" : "Non impostata"}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowPassword(true)}>
                  <Lock className="h-3.5 w-3.5 mr-1" />
                  {hasPassword ? "Cambia" : "Imposta"}
                </Button>
              </div>

              {/* 2FA */}
              <div className="flex items-center justify-between gap-4 pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Autenticazione a due fattori</p>
                    <p className="text-xs text-muted-foreground">
                      {twoFactorEnabled ? "Attivo" : "Non attivo"}
                    </p>
                  </div>
                </div>
                {twoFactorEnabled ? (
                  <Button variant="outline" size="sm" onClick={disabilita2FA} className="text-red-500">
                    Disattiva
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={setup2FA}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Attiva
                  </Button>
                )}
              </div>

              {/* Delete account */}
              <div className="pt-4">
                <Button
                  variant="outline"
                  className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
                  onClick={() => setShowDelete(true)}
                >
                  <Trash2 className="h-4 w-4 mr-1" /> Elimina account
                </Button>
                <p className="mt-1.5 text-xs text-muted-foreground text-center">
                  Tutti i dati associati verranno cancellati definitivamente
                </p>
              </div>
            </div>
        </div>
      </motion.div>

      {/* Password Dialog */}
      <Dialog open={showPassword} onOpenChange={setShowPassword}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{hasPassword ? "Cambia password" : "Imposta password"}</DialogTitle>
            <DialogDescription>
              {hasPassword ? "Inserisci la password attuale e la nuova password" : "Scegli una password per il tuo account"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={cambiaPassword} className="space-y-4">
            {hasPassword && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Password attuale</label>
                <Input type="password" value={vecchiaPassword} onChange={(e) => setVecchiaPassword(e.target.value)} required />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Nuova password</label>
              <Input type="password" value={nuovaPassword} onChange={(e) => setNuovaPassword(e.target.value)} required minLength={6} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Conferma password</label>
              <Input type="password" value={confermaPassword} onChange={(e) => setConfermaPassword(e.target.value)} required minLength={6} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowPassword(false)}>Annulla</Button>
              <Button type="submit" disabled={salvandoPassword}>
                {salvandoPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Salva
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* 2FA Setup Dialog */}
      <Dialog open={show2FA} onOpenChange={setShow2FA}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attiva 2FA</DialogTitle>
            <DialogDescription>
              Scannerizza il QR code con Google Authenticator o un&apos;app simile
            </DialogDescription>
          </DialogHeader>
          {qrCode && (
            <div className="flex flex-col items-center gap-4 py-4">
              <img src={qrCode} alt="QR Code 2FA" className="h-48 w-48 rounded-xl border" />
              <div className="space-y-2 w-full">
                <label className="text-sm font-medium text-foreground">Inserisci il codice dall&apos;app</label>
                <Input
                  value={codice2FA}
                  onChange={(e) => setCodice2FA(e.target.value)}
                  placeholder="000000"
                  maxLength={6}
                  className="text-center text-lg tracking-widest"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShow2FA(false)}>Annulla</Button>
            <Button onClick={verifica2FA} disabled={codice2FA.length < 6 || verificando2FA}>
              {verificando2FA ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
              Verifica e attiva
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="h-5 w-5" />
              Elimina account
            </DialogTitle>
            <DialogDescription>
              Questa azione è irreversibile. Tutti i tuoi dati (segnalazioni, punteggi, badge, notifiche) verranno cancellati permanentemente.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-foreground">
              Scrivi <strong>ELIMINA</strong> per confermare
            </p>
            <Input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="ELIMINA"
              className="text-center font-bold tracking-widest"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDelete(false); setDeleteConfirm(""); }}>
              Annulla
            </Button>
            <Button
              variant="outline"
              className="bg-red-500 text-white hover:bg-red-600"
              disabled={deleteConfirm !== "ELIMINA" || eliminando}
              onClick={eliminaAccount}
            >
              {eliminando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              Elimina definitivamente
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NotificaToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <label className="text-sm font-medium text-foreground cursor-pointer">{label}</label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
