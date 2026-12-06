"use client";
import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { useLocale } from "./locale";
import { dayBuilderCopy as copy } from "@/content/day-builder-copy";

type Coordinate = [number, number];
type MapLayer = {
  addTo(map: LeafletMap): MapLayer;
  bindPopup(text: string): MapLayer;
  remove(): void;
};
type LeafletMap = {
  setView(point: Coordinate, zoom: number): LeafletMap;
  fitBounds(bounds: unknown, options: { padding: Coordinate; maxZoom: number }): void;
  invalidateSize(): void;
  remove(): void;
};
type Leaflet = {
  map(node: HTMLElement, options: { scrollWheelZoom: boolean }): LeafletMap;
  tileLayer(url: string, options: { attribution: string; maxZoom: number }): MapLayer;
  circleMarker(point: Coordinate, options: Record<string, number | string>): MapLayer;
  polyline(points: Coordinate[], options: Record<string, number | string>): MapLayer;
  latLngBounds(points: Coordinate[]): unknown;
};
declare global {
  interface Window {
    L?: Leaflet;
  }
}
let leafletLoader: Promise<Leaflet> | null = null;
function loadLeaflet(): Promise<Leaflet> {
  if (window.L) return Promise.resolve(window.L);
  if (leafletLoader) return leafletLoader;
  leafletLoader = new Promise((resolve, reject) => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => window.L ? resolve(window.L) : reject(new Error("Map library unavailable"));
    script.onerror = () => reject(new Error("Map library unavailable"));
    document.head.appendChild(script);
  });
  return leafletLoader;
}

export type MapPoint = { id: string; title: string; lat: number; lng: number; arrival?: boolean };

export function TripMap({ points, title, dayLabel }: { points: MapPoint[]; title: string; dayLabel: string }) {
  const { tr } = useLocale();
  const node = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layers = useRef<MapLayer[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then((leaflet) => {
        if (cancelled || !node.current) return;
        const instance = leaflet.map(node.current, { scrollWheelZoom: false }).setView([40.37, 49.84], 11);
        leaflet.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 18,
        }).addTo(instance);
        map.current = instance;
        setStatus("ready");
      })
      .catch(() => { if (!cancelled) setStatus("unavailable"); });
    return () => {
      cancelled = true;
      layers.current.forEach((layer) => layer.remove());
      layers.current = [];
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== "ready" || !map.current || !window.L) return;
    const leaflet = window.L;
    layers.current.forEach((layer) => layer.remove());
    layers.current = [];
    const locations = points.map((point) => [point.lat, point.lng] as Coordinate);
    points.forEach((point, index) => {
      const marker = leaflet.circleMarker([point.lat, point.lng], {
        radius: 10,
        color: "#fff",
        weight: 2,
        fillColor: point.arrival ? "#c1844b" : "#3d4935",
        fillOpacity: 1,
      }).addTo(map.current!);
      marker.bindPopup(`${index + 1}. ${point.title.replace(/[&<>"']/g, "")}`);
      layers.current.push(marker);
    });
    if (locations.length > 1)
      layers.current.push(leaflet.polyline(locations, {
        color: "#3d4935",
        weight: 3,
        opacity: 0.72,
        dashArray: "7 7",
      }).addTo(map.current));
    if (locations.length === 1) map.current.setView(locations[0], 11);
    else if (locations.length > 1)
      map.current.fitBounds(leaflet.latLngBounds(locations), { padding: [30, 30], maxZoom: 11 });
    else map.current.setView([40.37, 49.84], 10);
    window.setTimeout(() => map.current?.invalidateSize(), 40);
  }, [points, status]);

  return (
    <section className="db-panel db-map-panel" aria-label={title}>
      <div className="db-panel-head">
        <div><h2>{title}</h2><p>{dayLabel}</p></div>
        <MapPin size={19} aria-hidden="true" />
      </div>
      <div className="db-map-wrap">
        <div className="db-map" ref={node} role="img" aria-label={`${title}: ${points.map((point) => point.title).join(", ") || dayLabel}`} />
        {status === "loading" && <p className="db-map-message">{tr(copy.mapLoading)}</p>}
        {status === "unavailable" && <p className="db-map-message">{tr(copy.mapUnavailable)}</p>}
      </div>
      <div className="db-map-legend"><span><i /> {tr(copy.mapExperience)}</span><span><i className="arrival" /> {tr(copy.mapArrival)}</span></div>
    </section>
  );
}
