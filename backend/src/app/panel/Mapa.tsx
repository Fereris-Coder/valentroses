"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type Punto = { id: string; latitud: number; longitud: number; nivel: number; plaga: string; bloque: string; nave: string; cama: string; cuadro: string; registrado_en: string };

const COLOR = ["#2f6b4f", "#8fbf5a", "#e0b43c", "#e07b39", "#b2445a"];
const CENTRO_TABACUNDO: [number, number] = [0.0475, -78.2185];

export default function Mapa({ puntos }: { puntos: Punto[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapa: import("leaflet").Map | undefined;
    let cancelado = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelado || !ref.current) return;
      mapa = L.map(ref.current).setView(CENTRO_TABACUNDO, 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(mapa);
      const capa = L.featureGroup();
      for (const p of puntos) {
        L.circleMarker([p.latitud, p.longitud], { radius: 6 + p.nivel * 2, color: COLOR[p.nivel], fillOpacity: 0.7 })
          .bindPopup(`<b>${p.plaga}</b> · nivel ${p.nivel}<br>${p.bloque} / ${p.nave} / ${p.cama} / ${p.cuadro}<br>${new Date(p.registrado_en).toLocaleString("es-EC")}`)
          .addTo(capa);
      }
      capa.addTo(mapa);
      if (puntos.length) mapa.fitBounds(capa.getBounds(), { padding: [30, 30], maxZoom: 17 });
    })();
    return () => {
      cancelado = true;
      mapa?.remove();
    };
  }, [puntos]);

  return (
    <>
      <div ref={ref} className="mapa" />
      <p style={{ fontSize: 13, color: "var(--gris)" }}>
        Nivel: {COLOR.map((c, i) => <span key={c} style={{ color: c, marginRight: 10 }}>● {i}</span>)}
      </p>
    </>
  );
}
