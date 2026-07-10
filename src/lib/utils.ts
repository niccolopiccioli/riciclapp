import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export const CATEGORIE_COLORS: Record<string, string> = {
  PLASTICA: "bg-yellow-100 text-yellow-800 border-yellow-200",
  VETRO: "bg-green-100 text-green-800 border-green-200",
  CARTA: "bg-blue-100 text-blue-800 border-blue-200",
  ORGANICO: "bg-orange-100 text-orange-800 border-orange-200",
  INDIFERENZIATO: "bg-gray-100 text-gray-800 border-gray-200",
  ALLUMINIO: "bg-purple-100 text-purple-800 border-purple-200",
  OLIO: "bg-amber-100 text-amber-800 border-amber-200",
  RAEE: "bg-red-100 text-red-800 border-red-200",
  INGOMBRANTI: "bg-pink-100 text-pink-800 border-pink-200",
  TESSILE: "bg-teal-100 text-teal-800 border-teal-200",
};

export const CATEGORIE_ICONE: Record<string, string> = {
  PLASTICA: "🗑️",
  VETRO: "🫙",
  CARTA: "📄",
  ORGANICO: "🍌",
  INDIFERENZIATO: "🚮",
  ALLUMINIO: "🥫",
  OLIO: "🛢️",
  RAEE: "🔋",
  INGOMBRANTI: "🛋️",
  TESSILE: "👕",
};

export const GIORNI_SETTIMANA = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];