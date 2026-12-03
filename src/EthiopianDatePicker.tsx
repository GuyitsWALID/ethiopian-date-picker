"use client";

import {useId, useRef, useState, type KeyboardEvent} from "react";
import {ethiopianMonthDays, ethiopianMonthNames, isDateInRange, toEthiopianDate, toGregorianDate} from "./calendar";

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
const months = ethiopianMonthNames();

function utcDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

function shiftDay(iso: string, offset: number) {
  const date = utcDate(iso);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function isOutside(dialog: HTMLDialogElement, x: number, y: number) {
  const {left, right, top, bottom} = dialog.getBoundingClientRect();
  return x < left || x >= right || y < top || y >= bottom;
}

export function EthiopianDatePicker({label, value, onChange, min, max, today, required}: EthiopianDatePickerProps) {
  const dialogId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pressedOutside = useRef(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const [yearDraft, setYearDraft] = useState<string>();
  const selectedLabel = toEthiopianDate(value) ? dateLabel.format(utcDate(value)) : "ቀን ይምረጡ";
  const currentDay = today ?? addisDate.format(new Date());
  const anchor = isDateInRange(value, min, max) ? value
    : min && currentDay < min ? min
    : max && currentDay > max ? max : currentDay;
  const month = toEthiopianDate(view ?? anchor)!;
  const earliest = toEthiopianDate(min ?? "");
  const latest = toEthiopianDate(max ?? "");
  const minYear = earliest?.year ?? 1;
  const maxYear = latest?.year ?? 9990;
  const first = toGregorianDate({...month, day: 1})!;
  const monthDays = ethiopianMonthDays(month.year, month.month);
  const last = shiftDay(first, monthDays - 1);
  const firstWeekday = (utcDate(first).getUTCDay() + 6) % 7;
  const firstEnabled = min && min > first ? min : first;
  const lastEnabled = max && max < last ? max : last;
  const inMonth = (iso: string) => iso >= firstEnabled && iso <= lastEnabled;
  const tabbable = focused && inMonth(focused) ? focused : inMonth(anchor) ? anchor : firstEnabled;
  const weeks = Math.ceil((firstWeekday + monthDays) / 7);
  const canGoBack = (!min || first > min) && (month.year > 1 || month.month > 1);
  const canGoForward = (!max || last < max) && (month.year < 9990 || month.month < 13);

  function showMonth(year: number, monthNumber: number) {
    const firstOfMonth = toGregorianDate({year, month: monthNumber, day: 1});
    if (firstOfMonth) {
      setView(min && firstOfMonth < min ? min : max && firstOfMonth > max ? max : firstOfMonth);
    }
  }

  function commitYear() {
    const year = Number(yearDraft);
    if (Number.isInteger(year) && year >= minYear && year <= maxYear && year !== month.year) {
      showMonth(year, month.month);
    }
    setYearDraft(undefined);
  }

  function show() {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    dialog.current?.querySelector<HTMLButtonElement>('button[data-active-day]')?.focus();
    setOpen(true);
  }

  function select(iso: string) {
    dialog.current?.close();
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
      <button ref={trigger} type="button" className="ethiopian-picker-trigger" aria-label={`${label}, ${selectedLabel}`}
        aria-haspopup="dialog" aria-expanded={open} aria-controls={dialogId} onClick={show}>
        <span className="ethiopian-picker-icon" aria-hidden="true" />
        <span>{selectedLabel}</span>
        <span className="ethiopian-picker-caret" aria-hidden="true" />
      </button>
      {required && <input className="ethiopian-picker-validation" type="date" aria-label={label} aria-hidden="true" tabIndex={-1}
        required min={min} max={max} value={value} onChange={() => {}} onInvalid={(event) => {event.preventDefault(); show();}} />}
      <dialog ref={dialog} id={dialogId} className="ethiopian-picker-dialog" aria-label="የኢትዮጵያ ዘመን አቆጣጠር"
        onPointerDown={(event) => {
          pressedOutside.current = event.target === event.currentTarget && isOutside(event.currentTarget, event.clientX, event.clientY);
        }}
        onClick={(event) => {
          if (pressedOutside.current && event.target === event.currentTarget && isOutside(event.currentTarget, event.clientX, event.clientY)) {
            event.currentTarget.close();
          }
          pressedOutside.current = false;
        }}
        onClose={() => {
          setOpen(false);
          setView(undefined);
          setFocused(undefined);
          setYearDraft(undefined);
          trigger.current?.focus();
        }}>
        <header className="ethiopian-picker-header">
          <select aria-label="ወር" value={month.month} onChange={(event) => showMonth(month.year, Number(event.target.value))}>
            {months.map((name, index) => {
              const number = index + 1;
              const before = earliest?.year === month.year && number < earliest.month;
              const after = latest?.year === month.year && number > latest.month;
              return <option key={number} value={number} disabled={before || after}>{name}</option>;
            })}
          </select>
          <input type="number" aria-label="ዓመት" min={minYear} max={maxYear} step={1} value={yearDraft ?? month.year}
            onChange={(event) => setYearDraft(event.target.value)} onBlur={commitYear}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }} />
          <button type="button" className="ethiopian-picker-nav" aria-label="ያለፈው ወር" aria-disabled={!canGoBack}
            onClick={() => {if (canGoBack) setView(shiftDay(first, -1));}}>‹</button>
          <button type="button" className="ethiopian-picker-nav" aria-label="ቀጣዩ ወር" aria-disabled={!canGoForward}
            onClick={() => {if (canGoForward) setView(shiftDay(last, 1));}}>›</button>
          <span className="ethiopian-picker-announcement" aria-live="polite">{monthLabel.format(utcDate(first))}</span>
        </header>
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
        {isDateInRange(currentDay, min, max) && <footer className="ethiopian-picker-footer">
          <button type="button" onClick={() => select(currentDay)}>ዛሬ</button>
        </footer>}
      </dialog>
    </div>
  );
}
