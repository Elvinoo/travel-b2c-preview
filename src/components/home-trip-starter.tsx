"use client";
import { useState } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import Link from "./local-link";
import { useLocale } from "./locale";
import { useTrip } from "./trip-state";
import { dayBuilderCopy as copy } from "@/content/day-builder-copy";

const styles = ["Culture", "Nature", "Adventure", "Gastronomy", "A little of everything"];

export function HomeTripStarter() {
  const { t, tr } = useLocale();
  const { trip, setTrip } = useTrip();
  const [error, setError] = useState("");
  const params = new URLSearchParams({
    from: "home",
    start: trip.start,
    end: trip.end,
    flexible: trip.flexible ? "1" : "0",
    adults: String(trip.adults),
    children: String(trip.children),
    style: trip.travelType,
  });

  function updateDate(key: "start" | "end", value: string) {
    setTrip((current) => ({ ...current, [key]: value, flexible: value ? false : current.flexible }));
    setError("");
  }
  function updateTravellers(key: "adults" | "children", amount: number) {
    setTrip((current) => {
      const count = Math.min(12, Math.max(key === "adults" ? 1 : 0, current[key] + amount));
      return { ...current, [key]: count,
        childrenAges: key === "children" ? Array.from({ length: count }, (_, index) => current.childrenAges[index] ?? 7) : current.childrenAges };
    });
  }
  function validDates() {
    if (!trip.start && !trip.end && trip.flexible) return true;
    const start = Date.parse(`${trip.start}T12:00:00Z`);
    const end = Date.parse(`${trip.end}T12:00:00Z`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((end - start) / 86400000) + 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || trip.end < trip.start || start < today.getTime() || days > 14) {
      setError(tr(days > 14 ? copy.tooManyDays : copy.invalidDates));
      return false;
    }
    return true;
  }

  return (
    <div className="home-trip-starter" aria-label={tr(copy.detailsTitle)}>
      <div className="home-trip-starter-head">
        <div><span className="home-trip-starter-kicker">01 / 04</span><h2>{tr(copy.detailsTitle)}</h2><p>{tr(copy.detailsHint)}</p></div>
        <span className="home-trip-starter-tag">{tr("Azerbaijan")}</span>
      </div>
      <Link className="button home-trip-starter-mobile-go" href={`/build-your-trip?${params.toString()}`} onClick={(event) => { if (!validDates()) event.preventDefault(); }}>
        {t.nav.build}<ArrowRight size={18} />
      </Link>
      <div className="home-trip-starter-grid">
        <label>{t.builder.start}<input type="date" value={trip.start} onChange={(event) => updateDate("start", event.target.value)} /></label>
        <label>{t.builder.end}<input type="date" value={trip.end} min={trip.start || undefined} onChange={(event) => updateDate("end", event.target.value)} /></label>
        <label>{tr(copy.travelStyle)}<select value={trip.travelType} onChange={(event) => setTrip((current) => ({ ...current, travelType: event.target.value }))}>
          {styles.map((style) => <option key={style} value={style}>{tr(style)}</option>)}
        </select></label>
        <div className="home-trip-starter-travellers">
          {(["adults", "children"] as const).map((key) => <div className="home-trip-starter-counter" key={key}>
            <span>{t.builder[key]}</span><div>
              <button type="button" aria-label={`${t.builder[key]} −`} onClick={() => updateTravellers(key, -1)} disabled={trip[key] <= (key === "adults" ? 1 : 0)}><Minus size={14} /></button>
              <output>{trip[key]}</output>
              <button type="button" aria-label={`${t.builder[key]} +`} onClick={() => updateTravellers(key, 1)} disabled={trip[key] >= 12}><Plus size={14} /></button>
            </div>
          </div>)}
        </div>
      </div>
      <div className="home-trip-starter-bottom">
        <label><input type="checkbox" checked={trip.flexible} onChange={(event) => { setTrip((current) => ({ ...current, flexible: event.target.checked })); setError(""); }} />{t.builder.flexible}</label>
        <Link className="button home-trip-starter-go" href={`/build-your-trip?${params.toString()}`} onClick={(event) => { if (!validDates()) event.preventDefault(); }}>
          {t.nav.build}<ArrowRight size={18} />
        </Link>
      </div>
      {error && <p className="home-trip-starter-error" role="alert">{error}</p>}
    </div>
  );
}
