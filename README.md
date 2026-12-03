# Ethiopian Date Picker

An Amharic Ethiopian calendar for React. It renders all 13 months, handles the sixth day of Pagume in leap years, and returns Gregorian date-only strings for storage and APIs.

[Try the demo](https://guyitswalid.github.io/ethiopian-date-picker/)

## Install

```sh
npm install ethiopian-date-picker-react
```

Requires React 18 or 19 and a browser with native popover and `Intl` Ethiopic calendar support.

```tsx
"use client";

import {useState} from "react";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import "ethiopian-date-picker-react/styles.css";

export function WorkDate() {
  const [date, setDate] = useState("2026-12-03");
  return (
    <EthiopianDatePicker
      label="የሥራ ቀን"
      value={date}
      min="2026-11-27"
      max="2026-12-03"
      onChange={setDate}
    />
  );
}
```

Use `value=""` for an empty field. The picker covers Ethiopian years 1900 through 2099, inclusive. Values use Gregorian `YYYY-MM-DD`, as do the optional inclusive `min` and `max` props for narrowing that range. The optional `today` prop overrides the current date in Addis Ababa. Pass `required` to have native form validation open the picker when submission needs a date. Read the selected date from controlled state when submitting.

Use the arrow buttons to browse months. Open the year picker from the calendar heading, then click a year or use the arrow keys and Enter. In the day grid, arrow keys move by day or week, and Home and End move to the edges of the week. Click or tap outside the calendar, or press Escape, to close it.

Override `--ethiopian-picker-ink`, `--ethiopian-picker-border`, `--ethiopian-picker-surface`, `--ethiopian-picker-tint`, `--ethiopian-picker-accent`, `--ethiopian-picker-selected-text`, or `--ethiopian-picker-focus` on an ancestor to match your app.

## Build locally

Run `npm ci` and `npm run build:demo`, then serve the generated `site` folder with a static server.

[MIT License](LICENSE)
