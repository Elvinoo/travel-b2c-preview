"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, Plus, Plane, Trash2, Users } from "lucide-react";
import { useLocale } from "./locale";
import { useLocalizedValidation } from "./form-language";
import { useTrip, initialTrip, Trip } from "./trip-state";
import { FlightPreference, FlightSearch, flightPreferenceLabel } from "./flights";
import { TripMap, MapPoint } from "./trip-map";
import { TravelImage } from "./travel-image";
import { dayActivities, hotelPoint, sampleDayLocations, DayActivity } from "@/content/day-builder-data";
import { dayBuilderCopy as copy } from "@/content/day-builder-copy";
import { accommodation, destinations, interests, tours, transport } from "@/content/catalog";

const maxDays = 14;
const maxExperiences = 3;
function inclusiveDays(start: string, end: string) {
  const first = Date.parse(`${start}T12:00:00Z`);
  const last = Date.parse(`${end}T12:00:00Z`);
  return Math.round((last - first) / 86400000) + 1;
}
function addCalendarDays(date: string, offset: number) {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + offset);
  return next.toISOString().slice(0, 10);
}
function dayLocation(index: number, tour: (typeof tours)[number] | undefined) {
  return tour?.itinerary[index]?.location || sampleDayLocations[Math.min(index, sampleDayLocations.length - 1)];
}
function availableActivities(location: string, index: number) {
  const lower = location.toLowerCase();
  const places = lower.split(/\s*[·/,]\s*/);
  const matches = dayActivities.filter((activity) =>
    places.some((part) => part.includes(activity.location.toLowerCase())),
  );
  // The first suggested city day stays in Baku; later Baku days can include excursions.
  if (!matches.length) return [];
  if (index === 1 && !lower.includes("gobustan") && !lower.includes("absheron"))
    return matches.filter((activity) => activity.location === "Baku");
  return matches;
}

export function DayBuilder() {
  const { t, tr, unit } = useLocale();
  const validation = useLocalizedValidation();
  const { trip, setTrip } = useTrip();
  const [stage, setStage] = useState(0);
  const [activeDay, setActiveDay] = useState(0);
  const [allDays, setAllDays] = useState(false);
  const [summaryTab, setSummaryTab] = useState(0);
  const [error, setError] = useState("");
  const query = useSearchParams();
  const queryWithoutLang = new URLSearchParams(query.toString());
  queryWithoutLang.delete("lang");
  const canonicalQuery = queryWithoutLang.toString();
  const lastQuery = useRef<string | null>(null);
  const tour = tours.find((item) => item.id === trip.tourId);
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const datedCount = trip.start && trip.end ? inclusiveDays(trip.start, trip.end) : null;
  const dayCount = datedCount && datedCount > 0 && datedCount <= maxDays ? datedCount : trip.dayCount;
  const dayNumbers = Array.from({ length: dayCount }, (_, index) => index);

  useEffect(() => {
    if (lastQuery.current === canonicalQuery) return;
    lastQuery.current = canonicalQuery;
    const params = new URLSearchParams(canonicalQuery);
    const selectedTour = tours.find((item) => item.visible && item.id === params.get("tour"));
    const destination = destinations.find((item) => item.id === params.get("destination"));
    const interest = params.get("interest");
    if (params.get("from") === "home") {
      const start = params.get("start") || "";
      const end = params.get("end") || "";
      const flexible = params.get("flexible") === "1";
      const count = start && end ? inclusiveDays(start, end) : 6;
      const validDatePair = /^\d{4}-\d{2}-\d{2}$/.test(start) && /^\d{4}-\d{2}-\d{2}$/.test(end) && count > 0 && count <= maxDays && end >= start;
      if ((flexible && !start && !end) || validDatePair) {
        const adults = Number(params.get("adults"));
        const children = Number(params.get("children"));
        const childCount = Number.isInteger(children) ? Math.min(12, Math.max(0, children)) : 0;
        const style = params.get("style") || "Culture";
        const validStyles = ["Culture", "Nature", "Adventure", "Gastronomy", "A little of everything"];
        setTrip({ ...initialTrip, start, end, flexible,
          adults: Number.isInteger(adults) ? Math.min(12, Math.max(1, adults)) : 2,
          children: childCount,
          childrenAges: Array.from({ length: childCount }, () => 7),
          travelType: validStyles.includes(style) ? style : "Culture", dayCount: count });
        setStage(childCount ? 0 : 1);
        setActiveDay(0);
        return;
      }
    }
    if (selectedTour) {
      setTrip((current) => ({ ...current, tourId: selectedTour.id, dayCount: selectedTour.duration,
        dayActivities: {}, places: [...selectedTour.destinations],
        interests: [...new Set([...current.interests, ...selectedTour.interests])],
        travelType: selectedTour.style }));
    }
    if (destination) setTrip((current) => ({ ...current, places: [...new Set([...current.places, destination.id])] }));
    if (interest && interests.includes(interest))
      setTrip((current) => ({ ...current, interests: [...new Set([...current.interests, interest])] }));
    if (selectedTour || destination || interest) { setStage(0); setActiveDay(0); }
  }, [canonicalQuery, setTrip]);

  function update<K extends keyof Trip>(key: K, value: Trip[K]) {
    setTrip((current) => ({ ...current, [key]: value }));
    setError("");
  }
  function changeTravellers(key: "adults" | "children", amount: number) {
    const limit = key === "adults" ? 1 : 0;
    const count = Math.min(12, Math.max(limit, trip[key] + amount));
    setTrip((current) => ({ ...current, [key]: count,
      childrenAges: key === "children" ? Array.from({ length: count }, (_, index) => current.childrenAges[index] ?? 7) : current.childrenAges }));
  }
  function go(next: number) {
    setStage(next);
    setError("");
    document.getElementById("day-builder-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function validateDetails() {
    if ((!trip.flexible || trip.start || trip.end) && (!trip.start || !trip.end || trip.end < trip.start || trip.start < minDate)) {
      setError(copy.invalidDates);
      return false;
    }
    if (datedCount && datedCount > maxDays) {
      setError(copy.tooManyDays);
      return false;
    }
    return true;
  }
  function selectActivity(id: string, index = activeDay) {
    const selected = trip.dayActivities[index] || [];
    if (!selected.includes(id) && selected.length >= (index === 0 ? 1 : maxExperiences)) return;
    setTrip((current) => ({ ...current, dayActivities: { ...current.dayActivities,
      [index]: selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id] } }));
  }
  function setArrivalService(value: Trip["arrivalService"]) {
    setTrip((current) => ({ ...current, arrivalService: value,
      dayActivities: value === "tour" ? current.dayActivities : { ...current.dayActivities, 0: [] } }));
  }
  function addDay() {
    if (dayCount >= maxDays) return;
    setTrip((current) => ({ ...current, end: current.start && current.end ? addCalendarDays(current.end, 1) : current.end,
      dayCount: current.dayCount + 1 }));
    setActiveDay(dayCount);
    setAllDays(false);
  }
  function removeLastDay() {
    if (dayCount <= 2) return;
    setTrip((current) => {
      const dayActivities = { ...current.dayActivities };
      delete dayActivities[dayCount - 1];
      return { ...current, end: current.start && current.end ? addCalendarDays(current.end, -1) : current.end,
        dayCount: current.dayCount - 1, dayActivities };
    });
    setActiveDay((current) => Math.min(current, dayCount - 2));
  }
  const selectedActivityIds = dayNumbers.flatMap((index) => trip.dayActivities[index] || []);
  const chosen = dayNumbers.flatMap((index) =>
    (trip.dayActivities[index] || []).map((id) => ({ day: index + 1, activity: dayActivities.find((item) => item.id === id) })).filter((item): item is { day: number; activity: DayActivity } => Boolean(item.activity)),
  );
  const visibleActivities = availableActivities(dayLocation(activeDay, tour), activeDay)
    .filter((activity) => !selectedActivityIds.includes(activity.id) || (trip.dayActivities[activeDay] || []).includes(activity.id));
  const mapPoints = useMemo<MapPoint[]>(() => {
    const mapped = dayNumbers.filter((index) => allDays || index === activeDay)
      .flatMap((index) => (trip.dayActivities[index] || []).map((id) => {
        const activity = dayActivities.find((item) => item.id === id);
        return activity ? { id: `${index}-${id}`, title: `${t.helpers.day} ${index + 1}: ${tr(activity.title)}`,
          lat: activity.lat, lng: activity.lng } : null;
      }).filter((point): point is MapPoint => point !== null));
    if ((allDays || activeDay === 0) && trip.arrivalService !== "none")
      mapped.unshift({ id: "arrival", title: tr(hotelPoint.title), lat: hotelPoint.lat, lng: hotelPoint.lng, arrival: true });
    return mapped;
  }, [activeDay, allDays, dayCount, trip.dayActivities, trip.arrivalService, t.helpers.day, tr]);
  const canTourOnArrival = !trip.arrivalTime || trip.arrivalTime <= "12:00";
  const activeSelected = trip.dayActivities[activeDay] || [];

  return (
    <main className="day-builder wrap" id="day-builder-top">
      <div className="db-intro">
        <div><p className="eyebrow">{tr(copy.eyebrow)}</p><h1>{tr(copy.title)}</h1><p>{tr(copy.description)}</p>
          {tour && <p className="db-tour-source">{tr(tour.title)} · {tour.duration} {unit("day", tour.duration)}</p>}</div>
        <ol className="db-steps" aria-label={tr(copy.tripProgress)}>{copy.stages.map((label, index) =>
          <li key={label} className={stage === index ? "active" : stage > index ? "done" : ""}>
            <span>{stage > index ? <Check size={14} /> : index + 1}</span>{tr(label)}
          </li>)}</ol>
      </div>

      {stage === 0 && <section className="db-panel db-details">
        <div className="db-panel-head"><h2>{tr(copy.detailsTitle)}</h2><p>{tr(copy.detailsHint)}</p></div>
        <div className="db-detail-grid">
          <label>{tr(copy.destination)}<select value="azerbaijan" disabled><option value="azerbaijan">{tr("Azerbaijan")}</option></select></label>
          <label>{tr(copy.travelStyle)}<select value={trip.travelType} onChange={(event) => update("travelType", event.target.value)}>
            {["Culture", "Nature", "Adventure", "Gastronomy", "A little of everything"].map((value) =>
              <option value={value} key={value}>{tr(value)}</option>)}</select></label>
          <label>{t.builder.start}<input type="date" min={minDate} value={trip.start} onChange={(event) => update("start", event.target.value)} /></label>
          <label>{t.builder.end}<input type="date" min={trip.start || minDate} value={trip.end} onChange={(event) => update("end", event.target.value)} /></label>
          <label className="db-check"><input type="checkbox" checked={trip.flexible} onChange={(event) => update("flexible", event.target.checked)} />{t.builder.flexible}</label>
          <div className="db-travellers">
            {(["adults", "children"] as const).map((key) => <div key={key} className="db-counter"><span>{t.builder[key]}</span><div>
              <button type="button" aria-label={`${t.builder[key]} −`} disabled={trip[key] <= (key === "adults" ? 1 : 0)} onClick={() => changeTravellers(key, -1)}>−</button>
              <output>{trip[key]}</output>
              <button type="button" aria-label={`${t.builder[key]} +`} disabled={trip[key] >= 12} onClick={() => changeTravellers(key, 1)}>+</button>
            </div></div>)}
          </div>
          {trip.children > 0 && <div className="db-ages">{trip.childrenAges.map((age, index) =>
            <label key={index}>{tr(copy.childAge)} {index + 1}<select value={age} onChange={(event) => {
              const next = [...trip.childrenAges]; next[index] = Number(event.target.value); update("childrenAges", next);
            }}>{Array.from({ length: 12 }, (_, number) => <option key={number} value={number}>{number}</option>)}</select></label>)}</div>}
          <label>{tr(copy.arrivalTime)}<input type="time" value={trip.arrivalTime} onChange={(event) => {
            const time = event.target.value;
            setTrip((current) => ({ ...current, arrivalTime: time,
              arrivalService: time > "12:00" && current.arrivalService === "tour" ? "transfer" : current.arrivalService,
              dayActivities: time > "12:00" && current.arrivalService === "tour" ? { ...current.dayActivities, 0: [] } : current.dayActivities }));
          }} /></label>
        </div>
        <FlightPreference value={trip.flights} onChange={(value) => update("flights", value)} />
        {tour && datedCount && datedCount !== tour.duration && <p className="db-note">{tr(copy.dateMismatch)}</p>}
        {error && <p className="db-error" role="alert">{tr(error)}</p>}
        <div className="db-actions"><button className="button" type="button" onClick={() => { if (validateDetails()) go(1); }}>{t.builder.next}<ArrowRight size={17} /></button></div>
      </section>}

      {stage === 1 && <>
        <div className="db-top-actions"><button type="button" className="db-outline" onClick={() => go(0)}><ArrowLeft size={16} />{tr(copy.editDetails)}</button><span>{dayCount} {unit("day", dayCount)} · {trip.adults} {unit("adult", trip.adults)}{trip.children ? ` · ${trip.children} ${unit("child", trip.children)}` : ""}</span></div>
        <div className="db-workspace">
          <aside className="db-panel db-days"><div className="db-panel-head"><h2>{tr(copy.dayListTitle)}</h2><p>{tr(copy.dayListHint)}</p></div>
            <div className="db-day-list">{dayNumbers.map((index) => <button type="button" key={index}
              className={`db-day-button ${index === activeDay && !allDays ? "active" : ""}`}
              aria-current={index === activeDay && !allDays ? "step" : undefined}
              onClick={() => { setActiveDay(index); setAllDays(false); }}>
              <strong>{t.helpers.day} {index + 1}{(trip.dayActivities[index] || []).length > 0 && <Check size={14} />}</strong>
              <small>{tr(index === 0 ? copy.arrivalTitle : dayLocation(index, tour))}</small>
            </button>)}</div>
            <div className="db-day-commands"><button type="button" className="db-outline" onClick={addDay} disabled={dayCount >= maxDays}><Plus size={15} />{tr(copy.addDay)}</button>
              {dayCount > (tour?.duration || 6) && <button type="button" className="db-quiet" aria-label={tr(copy.removeLastDay)} onClick={removeLastDay}><Trash2 size={15} /></button>}
            </div>
          </aside>
          <section className="db-panel db-choices">
            <div className="db-panel-head"><h2>{t.helpers.day} {activeDay + 1} · {tr(activeDay === 0 ? copy.arrivalTitle : dayLocation(activeDay, tour))}</h2>
              <p>{tr(activeDay === 0 ? copy.arrivalHint : copy.activitiesHint)}</p></div>
            {activeDay === 0 ? <div className="db-choice-content">
              <label className="db-time">{tr(copy.arrivalTime)}<input type="time" value={trip.arrivalTime} onChange={(event) => {
                const time = event.target.value;
                setTrip((current) => ({ ...current, arrivalTime: time,
                  arrivalService: time > "12:00" && current.arrivalService === "tour" ? "transfer" : current.arrivalService,
                  dayActivities: time > "12:00" && current.arrivalService === "tour" ? { ...current.dayActivities, 0: [] } : current.dayActivities }));
              }} /></label>
              <div className="db-service-options">{(["transfer", "tour", "none"] as const).map((value) => <label key={value} className={trip.arrivalService === value ? "selected" : ""}>
                <input type="radio" name="arrival-service" checked={trip.arrivalService === value} disabled={value === "tour" && !canTourOnArrival} onChange={() => setArrivalService(value)} />
                <span><strong>{tr(value === "transfer" ? copy.transferOnly : value === "tour" ? copy.transferTour : copy.noService)}</strong>
                  <small>{tr(value === "transfer" ? copy.transferOnlyHint : value === "tour" ? copy.transferTourHint : copy.noServiceHint)}</small></span>
              </label>)}</div>
              <p className="db-note">{tr(copy.arrivalRestriction)}</p>
              {trip.arrivalService === "tour" && <div className="db-arrival-activities"><h3>{tr(copy.arrivalActivityHint)}</h3>
                {dayActivities.filter((item) => item.location === "Baku" && (!selectedActivityIds.includes(item.id) || activeSelected.includes(item.id))).map((item) =>
                  <ActivityChoice key={item.id} item={item} selected={activeSelected.includes(item.id)} disabled={activeSelected.length >= 1 && !activeSelected.includes(item.id)} onToggle={() => selectActivity(item.id)} />)}</div>}
            </div> : <div className="db-choice-content">
              <div className="db-choice-count"><span>{activeSelected.length} / {maxExperiences} {tr(copy.selectionLimit)}</span></div>
              {visibleActivities.length ? visibleActivities.map((item) => <ActivityChoice key={item.id} item={item}
                selected={activeSelected.includes(item.id)} disabled={activeSelected.length >= maxExperiences && !activeSelected.includes(item.id)}
                onToggle={() => selectActivity(item.id)} />) : <p className="db-note">{tr(copy.noActivities)}</p>}
            </div>}
            {activeDay < dayCount - 1 && <div className="db-next-day"><button type="button" className="db-outline" onClick={() => { setActiveDay(activeDay + 1); setAllDays(false); }}>
              {t.helpers.day} {activeDay + 2}<ArrowRight size={16} /></button></div>}
          </section>
          <div className="db-map-column"><div className="db-map-action"><button type="button" className="db-outline" aria-pressed={allDays} onClick={() => setAllDays((value) => !value)}>{tr(copy.allTrip)}</button></div>
            <TripMap points={mapPoints} title={tr(copy.mapTitle)} dayLabel={allDays ? tr(copy.allTrip) : `${t.helpers.day} ${activeDay + 1}`} />
            <div className="db-panel db-map-selection"><h3>{tr(copy.selectedItinerary)}</h3>
              {chosen.length ? <ul>{chosen.slice(0, 7).map(({ day, activity }) => <li key={`${day}-${activity.id}`}><span>{t.helpers.day} {day}</span>{tr(activity.title)}</li>)}</ul>
                : <p>{tr(copy.noServices)}</p>}
            </div>
          </div>
        </div>
        <div className="db-bottom"><p>{tr(copy.journeyNote)}</p><button className="button" type="button" onClick={() => go(2)}>{tr(copy.stages[2])}<ArrowRight size={17} /></button></div>
      </>}

      {stage === 2 && <section className="db-panel db-review"><div className="db-panel-head"><h2>{tr(copy.summaryTitle)}</h2><p>{tr(copy.summaryHint)}</p></div>
        <div className="db-review-hero"><TravelImage src={tour?.image || destinations[0].image} alt={tour?.title || destinations[0].alt} />
          <div><p className="eyebrow">{tr("Azerbaijan")}</p><h3>{tr(tour?.title || copy.title)}</h3>
            <p>{trip.start && trip.end ? `${trip.start} → ${trip.end}` : t.builder.flexible} · {trip.adults} {unit("adult", trip.adults)}{trip.children ? ` · ${trip.children} ${unit("child", trip.children)}` : ""}</p>
            <p>{tr(trip.travelType)} · {dayCount} {unit("day", dayCount)}</p></div></div>
        <div className="db-tabs" role="tablist" aria-label={tr(copy.summaryTitle)}>{[copy.itineraryTab, copy.accommodationTab, copy.servicesTab, copy.priceTab].map((label, index) =>
          <button type="button" key={label} role="tab" aria-selected={summaryTab === index} onClick={() => setSummaryTab(index)}>{tr(label)}</button>)}</div>
        <div className="db-tab-panel" role="tabpanel">
          {summaryTab === 0 && <ol className="db-itinerary-review">{dayNumbers.map((index) => <li key={index}><strong>{t.helpers.day} {index + 1} · {tr(index === 0 ? copy.arrivalTitle : dayLocation(index, tour))}</strong>
            <span>{index === 0 ? `${tr(trip.arrivalService === "transfer" ? copy.transferOnly : trip.arrivalService === "tour" ? copy.transferTour : copy.noService)}${trip.arrivalService === "tour" && trip.dayActivities[0]?.length ? ` · ${tr(dayActivities.find((item) => item.id === trip.dayActivities[0][0])?.title || "")}` : ""}`
              : (trip.dayActivities[index] || []).map((id) => tr(dayActivities.find((item) => item.id === id)?.title || "")).filter(Boolean).join(" · ") || tr(copy.noServices)}</span></li>)}</ol>}
          {summaryTab === 1 && <><label>{t.builder.accommodation}<select value={trip.stay} onChange={(event) => update("stay", event.target.value)}>{accommodation.map((item) => <option value={item} key={item}>{tr(item)}</option>)}</select></label>
            <p className="db-note">{t.builder.stayHint}</p></>}
          {summaryTab === 2 && <><label>{t.builder.transport}<select value={trip.transport} onChange={(event) => update("transport", event.target.value)}>{transport.map((item) => <option value={item} key={item}>{tr(item)}</option>)}</select></label>
            <p><strong>{tr(copy.selectedItinerary)}:</strong> {chosen.map(({ activity }) => tr(activity.title)).join(" · ") || tr(copy.noServices)}</p><p><strong>{tr("Flight tickets")}:</strong> {tr(flightPreferenceLabel(trip.flights))}</p>
            {trip.flights === "yes" && <FlightSearch />}</>}
          {summaryTab === 3 && <><h3>{tr(copy.estimatedTotal)}</h3><p>{tr(copy.pricePending)}</p><p className="db-note">{tr(copy.journeyNote)}</p></>}
        </div>
        <div className="db-actions db-split-actions"><button type="button" className="db-outline" onClick={() => go(1)}><ArrowLeft size={16} />{t.builder.back}</button>
          <button type="button" className="button" onClick={() => go(3)}>{tr(copy.reviewRequest)}<ArrowRight size={17} /></button></div>
      </section>}

      {stage === 3 && <section className="db-panel db-request"><div className="db-panel-head"><h2>{tr(copy.requestTitle)}</h2><p>{tr(copy.requestHint)}</p></div>
        <form {...validation} onSubmit={(event) => { event.preventDefault(); if (!validateDetails()) { go(0); return; }
          if (trip.phone.replace(/\D/g, "").length < 7) { setError(copy.validPhone); return; }
          go(4); }}>
          <div className="db-detail-grid">{(["first", "last", "email", "phone", "country"] as const).map((key) => <label key={key}>{t.builder[key]}
            <input required type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} value={trip[key]}
              autoComplete={{ first: "given-name", last: "family-name", email: "email", phone: "tel", country: "country-name" }[key]}
              onChange={(event) => update(key, event.target.value)} /></label>)}</div>
          <label className="db-notes">{t.builder.notes}<textarea rows={4} value={trip.notes} onChange={(event) => update("notes", event.target.value)} /></label>
          {error && <p className="db-error" role="alert">{tr(error)}</p>}
          <div className="db-actions db-split-actions"><button type="button" className="db-outline" onClick={() => go(2)}><ArrowLeft size={16} />{t.builder.back}</button>
            <button type="submit" className="button">{tr(copy.previewAction)}<ArrowRight size={17} /></button></div>
        </form>
      </section>}

      {stage === 4 && <section className="db-panel db-complete"><div className="db-complete-mark"><Check size={28} /></div><h2>{tr(copy.previewTitle)}</h2>
        <p role="status">{tr(copy.previewHint)}</p><div className="db-complete-summary">
          <p><Users size={16} /> {trip.first} {trip.last} · {trip.email}</p>
          <p><MapPin size={16} /> {dayCount} {unit("day", dayCount)} · {chosen.length} {tr(copy.selectedItinerary).toLowerCase()}</p>
          <p><Plane size={16} /> {tr("Flight tickets")}: {tr(flightPreferenceLabel(trip.flights))}</p>
        </div><div className="db-actions"><button type="button" className="db-outline" onClick={() => go(2)}>{t.builder.back}</button>
          <button type="button" className="button" onClick={() => { setTrip(initialTrip); setActiveDay(0); setAllDays(false); setSummaryTab(0); go(0); }}>{tr(copy.restart)}<ArrowRight size={17} /></button></div>
      </section>}
    </main>
  );
}

function ActivityChoice({ item, selected, disabled, onToggle }: { item: DayActivity; selected: boolean; disabled: boolean; onToggle: () => void }) {
  const { tr, unit } = useLocale();
  return <button type="button" className={`db-activity ${selected ? "selected" : ""}`} aria-pressed={selected}
    disabled={disabled} onClick={onToggle}>
    <span className="db-activity-check">{selected ? <Check size={14} /> : <Plus size={14} />}</span>
    <TravelImage src={item.image} alt="" role="destination" />
    <span className="db-activity-copy"><strong>{tr(item.title)}</strong><small><Clock3 size={13} /> {item.hours} {unit("hour", item.hours)} · {tr(item.location)}</small></span>
    <span className="db-activity-quote">{tr(copy.quote)}</span>
  </button>;
}
