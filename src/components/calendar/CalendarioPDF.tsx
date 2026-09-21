"use client";

import { useState, useRef, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { Loader2, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TIPOLOGIA_COLORI } from "./colori";

interface Entry {
  id?: string;
  zona?: string;
  giornoSettimana: number;
  tipologia: string;
  orario: string | null;
  note: string | null;
  attivo?: boolean;
}

const MESI = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];

const GIORNI_SHORT = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];

function getGiorniMese(anno: number, mese: number) {
  return new Date(anno, mese + 1, 0).getDate();
}

function CalendarGrid({ anno, mese, entries, zona }: { anno: number; mese: number; entries: Entry[]; zona: string }) {
  const giorniMese = getGiorniMese(anno, mese);
  const primoGiorno = new Date(anno, mese, 1).getDay();

  const oggi = new Date();
  const oggiGiorno = oggi.getDate();
  const oggiMese = oggi.getMonth();
  const oggiAnno = oggi.getFullYear();

  const celle: (number | null)[] = [];
  for (let i = 0; i < primoGiorno; i++) celle.push(null);
  for (let d = 1; d <= giorniMese; d++) celle.push(d);
  while (celle.length % 7 !== 0) celle.push(null);

  const getEntriesForDay = (day: number) => {
    const giornoSettimana = new Date(anno, mese, day).getDay();
    return entries.filter((e) => e.giornoSettimana === giornoSettimana);
  };

  const isOggi = (day: number) => day === oggiGiorno && mese === oggiMese && anno === oggiAnno;

  const colori = Object.entries(TIPOLOGIA_COLORI);

  return (
    <div
      id="calendario-pdf"
      style={{
        width: "1240px",
        padding: "32px 40px",
        fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
        background: "#fff",
        color: "#1e293b",
      }}
    >
      <div style={{
        borderBottom: "3px solid #059669",
        paddingBottom: "16px",
        marginBottom: "24px",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
      }}>
        <div>
          <div style={{ fontSize: "11px", fontWeight: 600, color: "#059669", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "2px" }}>
            Comune di Riciclapp
          </div>
          <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.5px", lineHeight: 1.1 }}>
            Calendario Raccolta
          </h1>
          <p style={{ fontSize: "14px", color: "#64748b", margin: "4px 0 0 0", fontWeight: 500 }}>
            {MESI[mese]} {anno}
          </p>
        </div>
        <div style={{
          background: "#059669",
          borderRadius: "6px",
          padding: "8px 18px",
          fontSize: "13px",
          color: "#fff",
          fontWeight: 600,
          letterSpacing: "0.3px",
        }}>
          Zona {zona}
        </div>
      </div>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "13px",
        }}
      >
        <thead>
          <tr>
            {GIORNI_SHORT.map((g, i) => (
              <th
                key={g}
                style={{
                  padding: "8px 4px",
                  background: "#f8fafc",
                  color: "#94a3b8",
                  fontWeight: 700,
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  borderBottom: "2px solid #e2e8f0",
                  borderTop: "2px solid #e2e8f0",
                  borderLeft: i === 0 ? "none" : "none",
                  borderRight: i === 6 ? "none" : "none",
                }}
              >
                {g}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.ceil(celle.length / 7) }, (_, r) => (
            <tr key={r}>
              {celle.slice(r * 7, (r + 1) * 7).map((day, ci) => {
                const entriesDay = day !== null ? getEntriesForDay(day) : [];
                const oggiBool = day !== null && isOggi(day);
                const isWeekend = ci === 0 || ci === 6;
                return (
                  <td
                    key={ci}
                    style={{
                      padding: "6px 5px 4px",
                      width: "14.28%",
                      height: "90px",
                      verticalAlign: "top",
                      borderBottom: "1px solid #f1f5f9",
                      borderRight: ci < 6 ? "1px solid #f1f5f9" : "none",
                      background: day === null ? "#fafafa" : oggiBool ? "#f0fdf4" : "#fff",
                    }}
                  >
                    {day !== null && (
                      <>
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginBottom: "5px",
                        }}>
                          <span style={{
                            fontSize: "13px",
                            fontWeight: oggiBool ? 700 : 500,
                            color: oggiBool ? "#065f46" : isWeekend ? "#94a3b8" : "#334155",
                            lineHeight: 1,
                          }}>
                            {day}
                          </span>
                          {oggiBool && (
                            <span style={{
                              fontSize: "7px",
                              fontWeight: 700,
                              color: "#059669",
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                              background: "#d1fae5",
                              padding: "1px 5px",
                              borderRadius: "3px",
                              lineHeight: 1.4,
                            }}>
                              oggi
                            </span>
                          )}
                        </div>
                        {entriesDay.length > 0 && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                            {entriesDay.map((e, i) => {
                              const colore = TIPOLOGIA_COLORI[e.tipologia] || "#94a3b8";
                              return (
                                <div
                                  key={i}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    fontSize: "10px",
                                    fontWeight: 500,
                                    color: "#334155",
                                    lineHeight: 1.15,
                                    padding: "2px 0",
                                  }}
                                >
                                  <div style={{
                                    width: "7px",
                                    height: "7px",
                                    borderRadius: "50%",
                                    background: colore,
                                    flexShrink: 0,
                                  }} />
                                  <span style={{ textTransform: "lowercase" }}>{e.tipologia}</span>
                                  {e.orario && (
                                    <span style={{ color: "#94a3b8", fontWeight: 400, fontSize: "9px" }}>{e.orario}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{
        marginTop: "20px",
        paddingTop: "16px",
        borderTop: "2px solid #f1f5f9",
      }}>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
          {colori.map(([tipo, colore]) => (
            <div key={tipo} style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "3px 10px 3px 8px",
              borderRadius: "5px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}>
              <div style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: colore,
                flexShrink: 0,
              }} />
              <span style={{ fontSize: "10px", color: "#475569", fontWeight: 500, textTransform: "lowercase" }}>{tipo}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CalendarioPDF({
  entries,
  zona,
  className,
}: {
  entries: Entry[];
  zona: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mese, setMese] = useState(new Date().getMonth().toString());
  const [anno, setAnno] = useState(new Date().getFullYear().toString());
  const [generating, setGenerating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const scaricaPDF = useCallback(async () => {
    setGenerating(true);
    try {
      const jsPDF = (await import("jspdf")).default;
      const html2canvas = (await import("html2canvas")).default;

      const container = document.createElement("div");
      container.style.position = "absolute";
      container.style.left = "-9999px";
      container.style.top = "0";
      document.body.appendChild(container);

      const root = createRoot(container);
      root.render(
        <CalendarGrid anno={Number(anno)} mese={Number(mese)} entries={entries} zona={zona} />,
      );

      await new Promise((r) => setTimeout(r, 300));

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        logging: false,
        width: 1240,
        height: container.scrollHeight,
      });

      root.unmount();
      document.body.removeChild(container);

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("l", "mm", "a4");
      const pdfWidth = 297;
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`calendario-${MESI[Number(mese)].toLowerCase()}-${anno}-${zona}.pdf`);

      setOpen(false);
    } catch (err) {
      console.error("PDF generation error:", err);
    } finally {
      setGenerating(false);
    }
  }, [anno, mese, entries, zona]);

  return (
    <>
      <Button size="sm" variant="outline" className={`h-11 justify-center sm:h-9 ${className ?? ""}`} onClick={() => setOpen(true)}>
        <FileDown className="h-4 w-4" />
        Scarica calendario
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scarica calendario PDF</DialogTitle>
            <DialogDescription>
              Scegli il mese e l&apos;anno per scaricare il calendario della zona &quot;{zona}&quot;
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-foreground">Mese</label>
              <Select value={mese} onValueChange={setMese}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MESI.map((m, i) => (
                    <SelectItem key={i} value={String(i)}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-foreground">Anno</label>
              <Select value={anno} onValueChange={setAnno}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2025, 2026, 2027, 2028].map((a) => (
                    <SelectItem key={a} value={String(a)}>{String(a)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Annulla
            </Button>
            <Button onClick={scaricaPDF} disabled={generating}>
              {generating ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="mr-1 h-4 w-4" />
              )}
              Scarica
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
