"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { Loader2 } from "lucide-react";

interface Segnalazione {
  id: string;
  tipo: string;
  descrizione: string | null;
  latitudine: number | null;
  longitudine: number | null;
  indirizzo: string | null;
  stato: string;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
}

const STATO_BADGE: Record<string, string> = {
  APERTA: "text-yellow-700",
  IN_LAVORAZIONE: "text-blue-700",
  CHIUSA: "text-green-700",
};

const TIPI = [
  { value: "RIFIUTI_ABBADONATI", label: "Rifiuti abbandonati", icon: "🗑️" },
  { value: "CASSONETTO_PIENO", label: "Cassonetto pieno", icon: "📦" },
  { value: "CASSONETTO_ROTTO", label: "Cassonetto rotto", icon: "💔" },
  { value: "DISCARICA_ABUSIVA", label: "Discarica abusiva", icon: "⛔" },
  { value: "ODORE_INSALUBRE", label: "Odore insalubre", icon: "🤢" },
  { value: "STRADA_SPORCA", label: "Strada sporca", icon: "🧹" },
  { value: "ALTRO", label: "Altro", icon: "📌" },
];

function ContextMenuLayer({
  onContextMenu,
}: {
  onContextMenu: (latlng: { lat: number; lng: number }, clientX: number, clientY: number) => void;
}) {
  useMapEvents({
    contextmenu(e) {
      const orig = e.originalEvent as MouseEvent;
      onContextMenu(e.latlng, orig.clientX, orig.clientY);
    },
  });
  return null;
}

export default function MapView({
  segnalazioni,
  userId,
  userRuolo,
  onSegnalazioneCreata,
}: {
  segnalazioni: Segnalazione[];
  userId?: string;
  userRuolo?: string;
  onSegnalazioneCreata?: () => void;
}) {
  const [menuPos, setMenuPos] = useState<{
    lat: number;
    lng: number;
    x: number;
    y: number;
  } | null>(null);
  const [inviando, setInviando] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });
  }, []);

  useEffect(() => {
    if (!menuPos) return;
    const close = () => setMenuPos(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuPos]);

  const handleContextMenu = useCallback((latlng: { lat: number; lng: number }, clientX: number, clientY: number) => {
    setMenuPos({ ...latlng, x: clientX, y: clientY });
  }, []);

  const eliminaSegnalazione = async (id: string) => {
    await fetch(`/api/segnalazioni/${id}`, { method: "DELETE" });
    onSegnalazioneCreata?.();
  };

  const creaSegnalazione = async (tipo: string) => {
    if (!menuPos) return;
    setInviando(tipo);
    try {
      await fetch("/api/segnalazioni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo,
          latitudine: menuPos.lat,
          longitudine: menuPos.lng,
        }),
      });
      onSegnalazioneCreata?.();
    } finally {
      setInviando(null);
      setMenuPos(null);
    }
  };

  return (
    <div className="relative">
      <MapContainer
        center={[45.4642, 9.19]}
        zoom={12}
        className="h-[280px] sm:h-[400px] lg:h-[600px] w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ContextMenuLayer onContextMenu={handleContextMenu} />
        {segnalazioni
          .filter((s) => s.latitudine && s.longitudine)
          .map((s) => (
            <Marker key={s.id} position={[s.latitudine!, s.longitudine!]}>
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold capitalize">
                    {s.tipo.replace(/_/g, " ").toLowerCase()}
                  </p>
                  <p className="text-xs text-gray-500">
                    {s.descrizione || "Nessuna descrizione"}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {s.user?.name || s.user?.email}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATO_BADGE[s.stato] || ""}`}
                    >
                      {s.stato === "APERTA"
                        ? "Aperta"
                        : s.stato === "IN_LAVORAZIONE"
                          ? "In corso"
                          : "Risolto"}
                    </span>
                    {(userRuolo === "ADMIN" || s.user?.id === userId) && (
                      <button
                        onClick={() => eliminaSegnalazione(s.id)}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        Elimina
                      </button>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>

      {menuPos && (
        <>
          <div
            className="fixed z-[9999] w-56 rounded-xl border border-gray-200 bg-white py-1 shadow-xl"
            style={{
              left: Math.min(menuPos.x, window.innerWidth - 240),
              top: Math.min(menuPos.y, window.innerHeight - 400),
            }}
            ref={menuRef}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-gray-100 px-3 py-2">
              <p className="text-xs font-medium text-gray-400">
                Nuova segnalazione
              </p>
              <p className="text-[10px] text-gray-300">
                {menuPos.lat.toFixed(4)}, {menuPos.lng.toFixed(4)}
              </p>
            </div>
            {TIPI.map((t) => (
              <button
                key={t.value}
                onClick={() => creaSegnalazione(t.value)}
                disabled={inviando === t.value}
                className="flex w-full items-center gap-3 px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-emerald-50 disabled:opacity-50"
              >
                {inviando === t.value ? (
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                ) : (
                  <span className="text-base">{t.icon}</span>
                )}
                {t.label}
              </button>
            ))}
          </div>
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setMenuPos(null)}
          />
        </>
      )}
    </div>
  );
}
