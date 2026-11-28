import { CalendarClock, Check, Loader2, MapPin, Timer, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  checkExpress, deliveryDays, EXPRESS_FEE, expressEtaLabel, fetchSlots, SCHEDULED_FEE,
  type DeliveryChoice, type DeliveryMode, type TimeSlot,
} from '../lib/deliveryOptions';

/**
 * Delivery options picker — 60-Min Express vs Scheduled.
 * Product page (QuickView) aur checkout (CartDrawer) dono me use hota hai.
 * Props controlled hain — parent hi state rakhta hai.
 */
export default function DeliveryPicker({
  value,
  onChange,
  compact = false,
}: {
  value: DeliveryChoice;
  onChange: (c: DeliveryChoice) => void;
  compact?: boolean;
}) {
  const [pin, setPin] = useState(value.pincode);
  const [checking, setChecking] = useState(false);
  const [express, setExpress] = useState<{ available: boolean; etaMinutes: number; zone: string } | null>(null);
  const [pinErr, setPinErr] = useState('');
  const [etaTick, setEtaTick] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());

  const [date, setDate] = useState(value.date);
  const [slot, setSlot] = useState(value.slotId);
  const [slots, setSlots] = useState<TimeSlot[] | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const days = deliveryDays(7);

  // Express pincode check
  useEffect(() => {
    if (value.mode !== 'express') return;
    const p = pin.replace(/\D/g, '');
    if (p.length !== 6) { setExpress(null); setPinErr(p.length ? 'Enter a 6-digit pincode' : ''); return; }
    let dead = false;
    setChecking(true); setPinErr('');
    checkExpress(p).then((r) => {
      if (dead) return;
      setChecking(false);
      setExpress(r.info);
      if (r.error) setPinErr(r.error);
      if (r.info?.available) { setStartedAt(Date.now()); onChange({ ...value, mode: 'express', pincode: p }); }
    });
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin, value.mode]);

  // Express live-ETA badge countdown
  useEffect(() => {
    if (value.mode !== 'express' || !express?.available) return;
    const t = setInterval(() => setEtaTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, [value.mode, express?.available]);

  // Scheduled slots for picked date
  useEffect(() => {
    if (value.mode !== 'scheduled' || !date) return;
    let dead = false;
    setSlotsLoading(true);
    fetchSlots(date).then((list) => {
      if (dead) return;
      setSlots(list);
      setSlotsLoading(false);
      // Pehla open slot auto-pick agar selection invalid hai
      if (!list.find((s) => s.id === slot && s.open)) {
        const first = list.find((s) => s.open);
        if (first) { setSlot(first.id); onChange({ ...value, mode: 'scheduled', date, slotId: first.id }); }
      }
    });
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, value.mode]);

  const pickMode = (m: DeliveryMode) => {
    onChange({ ...value, mode: m });
    if (m === 'scheduled' && !date) {
      const d = days[0]?.iso ?? '';
      setDate(d);
      onChange({ ...value, mode: 'scheduled', date: d, slotId: slot });
    }
  };

  const expressOn = value.mode === 'express';
  const ready = expressOn
    ? !!(express?.available && pin.length === 6)
    : !!(date && slot);

  void etaTick;

  return (
    <div className="rounded-2xl border border-black/10 overflow-hidden bg-white">
      <p className="label-pro px-3.5 pt-3.5">Delivery option</p>

      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-2 p-3.5 pb-2`}>
        {/* 60-Min Express */}
        <button type="button" onClick={() => pickMode('express')}
          className={`text-left rounded-xl border-2 p-3 transition ${expressOn ? 'border-[#641629] bg-[#641629]/[.04] ring-1 ring-[#641629]/20' : 'border-black/10 hover:border-black/30 bg-white'}`}>
          <span className="flex items-center gap-2 text-[13.5px] font-black">
            <span className={`w-4 h-4 rounded-full border-2 grid place-items-center shrink-0 ${expressOn ? 'border-[#641629]' : 'border-black/25'}`}>{expressOn && <span className="w-2 h-2 rounded-full bg-[#641629]" />}</span>
            <Zap size={14} className="text-[#c9960a]" /> 60-Min Express
            <span className="ml-auto text-[10px] font-black text-white bg-[#c9960a] rounded-full px-2 py-0.5">+₹{EXPRESS_FEE}</span>
          </span>
          <span className="block text-[11.5px] text-black/55 mt-1 leading-snug">Doorstep in an hour — pincode check required</span>
          {expressOn && express?.available && (
            <span className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live ETA · {expressEtaLabel(express.etaMinutes, startedAt)} · {express.zone}
            </span>
          )}
        </button>

        {/* Scheduled */}
        <button type="button" onClick={() => pickMode('scheduled')}
          className={`text-left rounded-xl border-2 p-3 transition ${!expressOn ? 'border-[#641629] bg-[#641629]/[.04] ring-1 ring-[#641629]/20' : 'border-black/10 hover:border-black/30 bg-white'}`}>
          <span className="flex items-center gap-2 text-[13.5px] font-black">
            <span className={`w-4 h-4 rounded-full border-2 grid place-items-center shrink-0 ${!expressOn ? 'border-[#641629]' : 'border-black/25'}`}>{!expressOn && <span className="w-2 h-2 rounded-full bg-[#641629]" />}</span>
            <CalendarClock size={14} className="text-[#641629]" /> Scheduled
            <span className="ml-auto text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">FREE</span>
          </span>
          <span className="block text-[11.5px] text-black/55 mt-1 leading-snug">Pick a date + time slot that suits you</span>
        </button>
      </div>

      {/* ── Express body ── */}
      {expressOn && (
        <div className="px-3.5 pb-3.5">
          <label className="block text-[11px] font-bold tracking-wide">DELIVERY PINCODE</label>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-black/60 bg-black/[.04] border border-black/10 rounded-xl px-3 py-2.5 shrink-0"><MapPin size={14} /> PIN</span>
            <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="452001"
              className="flex-1 min-w-0 border border-black/15 rounded-xl px-3.5 py-2.5 text-[15px] outline-none focus:border-[#641629] transition" />
            {checking && <Loader2 size={16} className="animate-spin text-black/40 shrink-0" />}
          </div>
          {pinErr && <p className="text-[12px] text-rose-700 mt-1.5">{pinErr}</p>}
          {express && !express.available && (
            <p className="text-[12.5px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-2">
              60-min express isn&apos;t available at {pin} yet — choose Scheduled delivery instead.
            </p>
          )}
          {express?.available && (
            <p className="text-[12.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 mt-2 flex items-center gap-1.5">
              <Check size={14} /> Express available — arriving in ~60 minutes
            </p>
          )}
        </div>
      )}

      {/* ── Scheduled body: date picker + time slots ── */}
      {!expressOn && (
        <div className="px-3.5 pb-3.5">
          <label className="block text-[11px] font-bold tracking-wide">DELIVERY DATE</label>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar mt-1.5 -mx-0.5 pb-0.5">
            {days.map((d) => (
              <button key={d.iso} type="button" onClick={() => { setDate(d.iso); onChange({ ...value, mode: 'scheduled', date: d.iso }); }}
                className={`shrink-0 rounded-xl border px-3 py-2 text-center transition min-w-[70px] ${date === d.iso ? 'border-[#641629] bg-[#641629] text-white' : 'border-black/12 hover:border-black/40 bg-white'}`}>
                <span className="block text-[11px] font-bold opacity-70">{d.day}</span>
                <span className="block text-[13px] font-black leading-tight">{d.date}</span>
              </button>
            ))}
          </div>
          <input type="date" value={date} min={days[0]?.iso} onChange={(e) => { setDate(e.target.value); onChange({ ...value, mode: 'scheduled', date: e.target.value }); }}
            className="mt-2 w-full border border-black/15 rounded-xl px-3 py-2.5 text-[14px] outline-none focus:border-[#641629]" aria-label="Pick exact delivery date" />

          <label className="block text-[11px] font-bold tracking-wide mt-3 flex items-center gap-1.5"><Timer size={12} /> TIME SLOT</label>
          {slotsLoading && <p className="text-[12.5px] text-black/50 mt-1.5 flex items-center gap-1.5"><Loader2 size={13} className="animate-spin" /> Loading slots…</p>}
          {!slotsLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-1.5">
              {(slots ?? []).map((s) => {
                const on = slot === s.id && s.open;
                return (
                  <button key={s.id} type="button" disabled={!s.open} onClick={() => { setSlot(s.id); onChange({ ...value, mode: 'scheduled', slotId: s.id }); }}
                    className={`rounded-xl border px-2 py-2 text-[12.5px] font-bold transition ${on ? 'border-[#641629] bg-[#641629] text-white' : s.open ? 'border-black/12 hover:border-black/40 bg-white' : 'border-black/8 bg-black/[.03] text-black/30 line-through cursor-not-allowed'}`}>
                    {s.label}
                  </button>
                );
              })}
              {slots && !slots.some((s) => s.open) && <p className="col-span-full text-[12.5px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">No slots left this day — try another date.</p>}
            </div>
          )}
        </div>
      )}

      <div className={`px-3.5 py-2.5 border-t border-black/8 text-[12px] flex items-center justify-between gap-2 ${ready ? 'bg-emerald-50/60 text-emerald-800' : 'bg-black/[.03] text-black/50'}`}>
        <span className="font-semibold">
          {ready ? (expressOn ? `60-min express → ${pin}` : `Scheduled → ${date}${slot ? ` · ${(slots ?? []).find((s) => s.id === slot)?.label ?? ''}` : ''}`) : 'Pick a delivery option to continue'}
        </span>
        <b className="shrink-0">{expressOn ? `+₹${EXPRESS_FEE}` : SCHEDULED_FEE === 0 ? 'Free' : ''}</b>
      </div>
    </div>
  );
}
