"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";

type Alert = { id: string; service: string; date: string; time: string };

function chime(ctx: AudioContext) {
  const tone = ctx.createOscillator();
  const gain = ctx.createGain();
  tone.frequency.value = 740;
  gain.gain.setValueAtTime(0.06, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  tone.connect(gain).connect(ctx.destination);
  tone.start();
  tone.stop(ctx.currentTime + 0.36);
}

export function BookingAlerts() {
  const [items, setItems] = useState<Alert[]>([]);
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(false);
  const [failed, setFailed] = useState(false);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    let previous = "";
    let busy = false;
    let identity = "";
    const ac = new AbortController();
    async function poll() {
      if (busy || ac.signal.aborted) return;
      busy = true;
      const token = localStorage.getItem("adminToken");
      try {
        if (!token) { setItems([]); setOpen(false); return; }
        const res = await fetch("/api/auth/bookings/salon?alerts=1", {
          headers: { Authorization: "Bearer " + token }, cache: "no-store", signal: ac.signal,
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!data.salonId || !Array.isArray(data.pending)) throw Error();
        if (ac.signal.aborted || token !== localStorage.getItem("adminToken")) return;
        const key = "kb:pending:" + String(data.salonId);
        if (identity !== key) { previous = ""; identity = key; }
        const rows: Alert[] = data.pending;
        const ids = rows.map(row => row.id).join(",");
        const saved = sessionStorage.getItem(key);
        const known = new Set((saved ?? "").split(","));
        setFailed(false);
        setItems(rows);
        if (rows.some(row => !known.has(row.id))) {
          setOpen(true);
          if (audio.current?.state === "running") chime(audio.current);
        }
        sessionStorage.setItem(key, ids);
        if (previous !== ids || (saved !== null && saved !== ids)) {
          window.dispatchEvent(new Event("kb:booking-refresh"));
        }
        previous = ids;
      } catch {
        if (!ac.signal.aborted) { setFailed(true); setItems([]); }
      } finally { busy = false; }
    }
    const start = window.setTimeout(poll, 0);
    const timer = window.setInterval(poll, 15000);
    window.addEventListener("focus", poll);
    window.addEventListener("kb:status-changed", poll);
    return () => {
      ac.abort();
      window.clearInterval(timer);
      window.clearTimeout(start);
      window.removeEventListener("focus", poll);
      window.removeEventListener("kb:status-changed", poll);
      void audio.current?.close();
      audio.current = null;
    };
  }, []);

  async function toggleSound() {
    try {
      if (sound) { await audio.current?.suspend(); setSound(false); return; }
      const ctx = audio.current ?? new AudioContext();
      audio.current = ctx;
      await ctx.resume();
      chime(ctx);
      setSound(true);
    } catch { setSound(false); }
  }

  return <>
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
      aria-label={"Booking alerts, " + items.length + " awaiting confirmation"}
      className="relative rounded-xl p-2 text-[#80521F] hover:bg-[#F7F1E6]">
      <CalendarDaysIcon className="h-5 w-5" />
      {(failed || items.length > 0) && <span className="absolute -right-1 -top-1 rounded-full bg-[#8A501F] px-1.5 text-xs text-white">{failed ? "!" : items.length}</span>}
    </button>
    {open && createPortal(
      <section aria-label="Booking alerts" aria-live="polite" className="fixed right-3 top-20 z-[90] w-80 max-w-[94vw] rounded-2xl border border-[#E6DDCA] bg-white p-4 text-sm text-[#382619] shadow-xl">
        <div className="flex items-center justify-between"><strong>Paid bookings to confirm</strong>
          <button type="button" onClick={() => setOpen(false)} className="p-1">Close</button></div>
        {failed ? <p>Could not refresh bookings.</p> : !items.length ? <p>No paid bookings waiting.</p> :
          <div className="my-2 max-h-[45vh] overflow-auto">{items.map(item =>
            <a key={item.id} className="block border-t border-[#EEE4D5] py-3 hover:bg-[#FDF8EF]"
              href={"/dashboard/bookings?booking=" + encodeURIComponent(item.id)}>
              <strong>#{item.id} · {item.service}</strong><br/>{item.date} · {item.time.slice(0,5)} · View booking
            </a>)}</div>}
        <button type="button" className="mt-2 font-semibold text-[#80521F]" onClick={toggleSound} aria-pressed={sound}>
          {sound ? "Mute alerts" : "Enable sound for this tab"}
        </button>
      </section>, document.body)}
  </>;
}
