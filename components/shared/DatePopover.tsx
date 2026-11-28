"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { noteTextColor } from "@/lib/colors";

// The planner's own date picker. It replaces the browser's built-in one, which
// is tiny and gets cut off in Safari and in the Mac and iPad app. The look
// follows the Calendar panel (MiniCalendar): Inter, teal month title, weeks
// starting Monday, round marker for today.

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const TEAL = "#1a759f";
const INK = "#1A1A1A";
const ROWS = 6; // always six weeks, so the card never changes height

function toValue(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface DatePopoverProps {
  /** The button the picker opens next to. */
  anchorRef: RefObject<HTMLElement | null>;
  /** Chosen date as YYYY-MM-DD, or "" for none. */
  value: string;
  /** Fill color for the chosen day (the project's color). */
  accent?: string;
  /** Called with YYYY-MM-DD, or "" when the date is cleared. */
  onSelect: (value: string) => void;
  onClose: () => void;
}

export function DatePopover({ anchorRef, value, accent = INK, onSelect, onClose }: DatePopoverProps) {
  const today = new Date();
  const chosen = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + "T00:00:00") : null;
  const start = chosen ?? today;
  const [year, setYear] = useState(start.getFullYear());
  const [month, setMonth] = useState(start.getMonth());
  const cardRef = useRef<HTMLDivElement>(null);

  // Open under the button; flip above it when there isn't room below, and
  // stay inside the window on both sides.
  useLayoutEffect(() => {
    const place = () => {
      const anchor = anchorRef.current;
      const card = cardRef.current;
      if (!anchor || !card) return;
      const a = anchor.getBoundingClientRect();
      const gap = 6;
      const margin = 8;
      const below = a.bottom + gap;
      const fitsBelow = below + card.offsetHeight + margin <= window.innerHeight;
      const top = fitsBelow ? below : Math.max(margin, a.top - gap - card.offsetHeight);
      const left = Math.min(Math.max(margin, a.left), window.innerWidth - card.offsetWidth - margin);
      card.style.top = `${top}px`;
      card.style.left = `${left}px`;
      card.style.visibility = "visible";
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchorRef]);

  // Click anywhere else, or press Escape, to close.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // close only the picker, not the row being edited
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [anchorRef, onClose]);

  const prev = () => { if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); };
  const next = () => { if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); };

  // Monday-based offset: Sun=6, Mon=0 ...
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayValue = toValue(today.getFullYear(), today.getMonth(), today.getDate());

  const arrowClass =
    "w-8 h-8 flex items-center justify-center rounded-sm hover:bg-paper-line/30 transition-colors text-paper-ink-light hover:text-paper-ink";
  const footerClass =
    "text-[11px] font-semibold uppercase tracking-[0.12em] text-paper-ink-light hover:text-paper-ink transition-colors";

  return createPortal(
    <div
      ref={cardRef}
      role="dialog"
      aria-label="Choose a date"
      // Keeps the cursor in the text box the picker was opened from.
      onMouseDown={(e) => e.preventDefault()}
      className="fixed z-[1000] select-none"
      style={{
        visibility: "hidden",
        top: 0,
        left: 0,
        width: 264,
        padding: 14,
        fontFamily: "var(--font-body)",
        backgroundColor: "var(--color-paper-cream)",
        border: "1px solid rgba(26,26,26,0.12)",
        borderRadius: 2,
        boxShadow: "0 10px 28px rgba(26,26,26,0.16)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <button type="button" onClick={prev} aria-label="Previous month" className={arrowClass}>
          <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
            <path d="M6 1L1 6l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <span className="text-xs font-semibold tracking-[0.12em] uppercase" style={{ color: TEAL }}>
          {MONTHS[month]} {year}
        </span>
        <button type="button" onClick={next} aria-label="Next month" className={arrowClass}>
          <svg width="8" height="12" viewBox="0 0 8 12" fill="none">
            <path d="M2 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mt-2">
        {DAYS.map((d, i) => (
          <div key={i} className="text-center text-[10px] font-semibold uppercase tracking-wider pb-1"
            style={{ color: "rgba(26,26,26,0.4)" }}>
            {d}
          </div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {Array.from({ length: ROWS * 7 }).map((_, i) => {
          const day = i - startOffset + 1;
          if (day < 1 || day > daysInMonth) return <div key={i} className="h-8" />;
          const cellValue = toValue(year, month, day);
          const isChosen = cellValue === value;
          const isToday = cellValue === todayValue;
          const fill = isChosen ? accent : isToday ? TEAL : undefined;
          return (
            <div key={i} className="flex items-center justify-center h-8">
              <button
                type="button"
                onClick={() => onSelect(cellValue)}
                aria-label={`${MONTHS[month]} ${day}, ${year}`}
                aria-pressed={isChosen}
                className={`w-8 h-8 flex items-center justify-center rounded-full text-[13px] transition-colors ${fill ? "" : "hover:bg-paper-line/40"}`}
                style={{
                  backgroundColor: fill ?? "transparent",
                  color: isChosen ? noteTextColor(accent) : isToday ? "#fff" : "rgba(26,26,26,0.8)",
                  fontWeight: fill ? 700 : 400,
                }}
              >
                {day}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t" style={{ borderColor: "rgba(26,26,26,0.1)" }}>
        <button type="button" onClick={() => onSelect(todayValue)} className={footerClass}>Today</button>
        {value && (
          <button type="button" onClick={() => onSelect("")} className={footerClass}>Clear</button>
        )}
      </div>
    </div>,
    document.body
  );
}
