import {useLayoutEffect, useRef, useState, type KeyboardEvent} from "react";

const columns = 3;
const rowHeight = 36;

type Props = {
  id: string;
  value: number;
  min: number;
  max: number;
  onSelect: (year: number) => void;
  onDismiss: () => void;
};

export function YearPicker({id, value, min, max, onSelect, onDismiss}: Props) {
  const list = useRef<HTMLDivElement>(null);
  const count = max - min + 1;
  const rows = Math.ceil(count / columns);
  const rowFor = (year: number) => Math.floor((year - min) / columns);
  const initialScroll = Math.max(0, Math.min(rows - 7, rowFor(value) - 3)) * rowHeight;
  const [scroll, setScroll] = useState(initialScroll);
  const [active, setActive] = useState(value);
  const firstRow = Math.max(0, Math.floor(scroll / rowHeight) - 2);
  const firstYear = min + firstRow * columns;
  const lastYear = Math.min(max, firstYear + 12 * columns - 1);

  useLayoutEffect(() => {
    if (!list.current) return;
    list.current.scrollTop = initialScroll;
    list.current.focus({preventScroll: true});
  }, [initialScroll]);

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onDismiss();
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(active);
      return;
    }
    const destinations: Record<string, number> = {
      ArrowLeft: active - 1, ArrowRight: active + 1,
      ArrowUp: active - columns, ArrowDown: active + columns,
      PageUp: active - 12, PageDown: active + 12, Home: min, End: max,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = Math.max(min, Math.min(max, destinations[event.key]));
    setActive(next);

    const viewport = event.currentTarget;
    const top = rowFor(next) * rowHeight;
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (top + rowHeight > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTop = top + rowHeight - viewport.clientHeight;
    }
    setScroll(viewport.scrollTop);
  }

  return (
    <div ref={list} id={id} role="listbox" aria-label="ዓመት ይምረጡ" tabIndex={0} className="ethiopian-picker-years"
      aria-activedescendant={active >= firstYear && active <= lastYear ? `${id}-${active}` : undefined}
      onKeyDown={keyDown} onScroll={(event) => setScroll(event.currentTarget.scrollTop)}>
      <div className="ethiopian-picker-year-spacer" style={{height: rows * rowHeight}}>
        <div className="ethiopian-picker-year-options" style={{top: firstRow * rowHeight, gridAutoRows: rowHeight}}>
          {Array.from({length: lastYear - firstYear + 1}, (_, index) => {
            const year = firstYear + index;
            return <div id={`${id}-${year}`} key={year} role="option" aria-selected={year === value}
              aria-posinset={year - min + 1} aria-setsize={count} data-active={year === active}
              onClick={() => onSelect(year)}>{year}</div>;
          })}
        </div>
      </div>
    </div>
  );
}
