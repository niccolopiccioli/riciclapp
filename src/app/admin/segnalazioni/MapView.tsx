"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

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

export default function MapView({ segnalazioni }: { segnalazioni: Segnalazione[] }) {
  useEffect(() => {
    delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });
  }, []);

  return (
    <MapContainer center={[45.4642, 9.19]} zoom={12} className="h-[400px] w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {segnalazioni
        .filter((s) => s.latitudine && s.longitudine)
        .map((s) => (
          <Marker key={s.id} position={[s.latitudine!, s.longitudine!]}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold capitalize">{s.tipo.replace(/_/g, " ").toLowerCase()}</p>
                <p className="text-xs text-gray-500">{s.descrizione || "Nessuna descrizione"}</p>
                <p className="mt-1 text-xs text-gray-400">{s.user?.name || s.user?.email}</p>
                <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATO_BADGE[s.stato] || ""}`}>
                  {s.stato === "APERTA" ? "Aperta" : s.stato === "IN_LAVORAZIONE" ? "In corso" : "Risolto"}
                </span>
              </div>
            </Popup>
          </Marker>
        ))}
    </MapContainer>
  );
}