"use client";

import {useEffect, useId, useRef, useState, type KeyboardEvent} from "react";
import {ethiopianMonthDays, isDateInRange, toEthiopianDate, toGregorianDate} from "./calendar";
import {YearPicker} from "./year-picker";

export type EthiopianDatePickerProps = {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  min?: string;
  max?: string;
  today?: string;
  required?: boolean;
};

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("am-ET", {calendar: "ethiopic", timeZone: "UTC", ...options});
const dateLabel = format({day: "numeric", month: "long", year: "numeric"});
const monthLabel = format({month: "long", year: "numeric"});
const weekdayLong = format({weekday: "long"});
const addisDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Africa/Addis_Ababa", year: "numeric", month: "2-digit", day: "2-digit",
});
const weekdays = ["ሰ", "ማ", "ረ", "ሐ", "ዓ", "ቅ", "እ"];
const firstYear = 1900;
const lastYear = 2099;
const firstSupportedDate = toGregorianDate({year: firstYear, month: 1, day: 1})!;
const lastSupportedDate = toGregorianDate({year: lastYear, month: 13, day: ethiopianMonthDays(lastYear, 13)})!;

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function shiftDay(iso: string, offset: number) {
  const date = utcDate(iso);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function EthiopianDatePicker({label, value, onChange, min, max, today, required}: EthiopianDatePickerProps) {
  const dialogId = useId();
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const yearButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const [showYears, setShowYears] = useState(false);
  const selectedLabel = toEthiopianDate(value) ? dateLabel.format(utcDate(value)) : "";
  const currentDay = today ?? addisDate.format(new Date());
  const lower = min && min > firstSupportedDate ? min : firstSupportedDate;
  const upper = max && max < lastSupportedDate ? max : lastSupportedDate;
  const available = lower <= upper;
  const anchor = isDateInRange(value, lower, upper) ? value
    : currentDay < lower ? lower : currentDay > upper ? upper : currentDay;
  const visibleDate = view && isDateInRange(view, lower, upper) ? view : anchor;
  const month = toEthiopianDate(available ? visibleDate : firstSupportedDate)!;
  const minYear = toEthiopianDate(lower)?.year ?? firstYear;
  const maxYear = toEthiopianDate(upper)?.year ?? lastYear;
  const first = toGregorianDate({...month, day: 1})!;
  const monthDays = ethiopianMonthDays(month.year, month.month);
  const last = shiftDay(first, monthDays - 1);
  const firstWeekday = (utcDate(first).getUTCDay() + 6) % 7;
  const firstEnabled = lower > first ? lower : first;
  const lastEnabled = upper < last ? upper : last;
  const inMonth = (iso: string) => iso >= firstEnabled && iso <= lastEnabled;
  const tabbable = focused && inMonth(focused) ? focused : inMonth(anchor) ? anchor : firstEnabled;
  const weeks = Math.ceil((firstWeekday + monthDays) / 7);
  const canGoBack = first > lower;
  const canGoForward = last < upper;

  useEffect(() => {
    const panel = dialog.current;
    const field = trigger.current;
    if (!panel || !field) return;
    field.popoverTargetElement = panel;

    function position() {
      if (!panel || !field) return;
      const rect = field.getBoundingClientRect();
      const viewport = document.documentElement.clientWidth;
      const width = Math.min(Math.max(rect.width, 272), 352, viewport - 16);
      panel.style.setProperty("--popover-left", `${Math.max(8, Math.min(rect.left, viewport - width - 8))}px`);
      panel.style.setProperty("--popover-top", `${rect.bottom + 6}px`);
      panel.style.setProperty("--popover-width", `${width}px`);
    }

    function toggle(event: ToggleEvent) {
      const showing = event.newState === "open";
      setOpen(showing);
      if (showing) {
        panel?.querySelector<HTMLButtonElement>("button[data-active-day]")?.focus({preventScroll: true});
        window.addEventListener("scroll", position, true);
        window.addEventListener("resize", position);
      } else {
        setView(undefined);
        setFocused(undefined);
        setShowYears(false);
        window.removeEventListener("scroll", position, true);
        window.removeEventListener("resize", position);
      }
    }

    panel.addEventListener("beforetoggle", position);
    panel.addEventListener("toggle", toggle);
    return () => {
      field.popoverTargetElement = null;
      panel.removeEventListener("beforetoggle", position);
      panel.removeEventListener("toggle", toggle);
      window.removeEventListener("scroll", position, true);
      window.removeEventListener("resize", position);
    };
  }, []);

  function closeYears() {
    setShowYears(false);
    yearButton.current?.focus();
  }

  function selectYear(year: number) {
    if (year !== month.year) {
      const firstOfMonth = toGregorianDate({year, month: month.month, day: 1});
      if (firstOfMonth) {
        setView(firstOfMonth < lower ? lower : firstOfMonth > upper ? upper : firstOfMonth);
      }
    }
    closeYears();
  }

  function select(iso: string) {
    dialog.current?.hidePopover();
    trigger.current?.focus();
    if (iso !== value) onChange(iso);
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, iso: string, column: number) {
    const offsets: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -column, End: 6 - column,
    };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    const candidate = shiftDay(iso, offsets[event.key]);
    const next = candidate < firstEnabled ? firstEnabled : candidate > lastEnabled ? lastEnabled : candidate;
    dialog.current?.querySelector<HTMLButtonElement>(`button[data-day="${next}"]`)?.focus();
  }

  return (
    <div className="ethiopian-picker" lang="am">
      <button ref={trigger} type="button" className="ethiopian-picker-trigger" aria-label={selectedLabel ? `${label}, ${selectedLabel}` : label}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={dialogId} disabled={!available}>
        {selectedLabel && <span>{selectedLabel}</span>}
        <span className="ethiopian-picker-icon" aria-hidden="true" />
      </button>
      {required && <input className="ethiopian-picker-validation" type="date" aria-label={label} aria-hidden="true" tabIndex={-1}
        required min={lower} max={upper} value={value} onChange={() => {}} onInvalid={(event) => {
          event.preventDefault();
          if (available && !dialog.current?.matches(":popover-open")) dialog.current?.showPopover();
        }} />}
      <div ref={dialog} id={dialogId} role="dialog" popover="auto" className="ethiopian-picker-dialog" aria-label="የኢትዮጵያ ዘመን አቆጣጠር">
        <header className="ethiopian-picker-header">
          <button ref={yearButton} type="button" className="ethiopian-picker-heading" aria-label={`${monthLabel.format(utcDate(first))}፣ ዓመት ይምረጡ`}
            aria-haspopup="listbox" aria-expanded={showYears} aria-controls={showYears ? `${dialogId}-years` : undefined}
            onClick={() => setShowYears((visible) => !visible)}>
            {monthLabel.format(utcDate(first))} <span aria-hidden="true" className="ethiopian-picker-chevron" />
          </button>
          {!showYears && <>
            <button type="button" className="ethiopian-picker-nav" aria-label="ያለፈው ወር" aria-disabled={!canGoBack}
              onClick={() => {if (canGoBack) setView(shiftDay(first, -1));}}>
              <span aria-hidden="true" className="ethiopian-picker-chevron ethiopian-picker-chevron-back" />
            </button>
            <button type="button" className="ethiopian-picker-nav" aria-label="ቀጣዩ ወር" aria-disabled={!canGoForward}
              onClick={() => {if (canGoForward) setView(shiftDay(last, 1));}}>
              <span aria-hidden="true" className="ethiopian-picker-chevron ethiopian-picker-chevron-next" />
            </button>
          </>}
          <span className="ethiopian-picker-announcement" aria-live="polite">{monthLabel.format(utcDate(first))}</span>
        </header>
        {showYears && available ? (
          <YearPicker id={`${dialogId}-years`} value={month.year} min={minYear} max={maxYear} onSelect={selectYear} onDismiss={closeYears}/>
        ) : <>
        <table aria-label={monthLabel.format(utcDate(first))}>
          <thead><tr>{weekdays.map((initial, column) => (
            <th key={initial} scope="col" aria-label={weekdayLong.format(Date.UTC(2024, 0, 8 + column))}>{initial}</th>
          ))}</tr></thead>
          <tbody>{Array.from({length: weeks}, (_, week) => (
            <tr key={week}>{weekdays.map((_, column) => {
              const day = week * 7 + column - firstWeekday + 1;
              if (day < 1 || day > monthDays) return <td key={column} />;
              const iso = shiftDay(first, day - 1);
              const active = iso === tabbable;
              return <td key={column}><button type="button" className="ethiopian-picker-day" data-day={iso}
                data-active-day={active || undefined} tabIndex={active ? 0 : -1} disabled={!inMonth(iso)}
                aria-pressed={iso === value} aria-current={iso === currentDay ? "date" : undefined}
                aria-label={dateLabel.format(utcDate(iso))} onFocus={() => setFocused(iso)}
                onKeyDown={(event) => moveFocus(event, iso, column)} onClick={() => select(iso)}>{day}</button></td>;
            })}</tr>
          ))}</tbody>
        </table>
        {isDateInRange(currentDay, lower, upper) && <footer className="ethiopian-picker-footer">
          <button type="button" onClick={() => select(currentDay)}>ዛሬ</button>
        </footer>}
        </>}
      </div>
    </div>
  );
}
