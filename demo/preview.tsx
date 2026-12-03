import {useState} from "react";
import {createRoot} from "react-dom/client";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import {ethiopianMonthNames, toEthiopianDate, toGregorianDate} from "../src/calendar";
import "ethiopian-date-picker-react/styles.css";
import "./preview.css";

const months = ethiopianMonthNames();

function Preview() {
  const [date, setDate] = useState("2022-09-11");
  const {year, month} = toEthiopianDate(date)!;
  return (
    <>
      <label className="month-jump">
        Jump to a month in {year}
        <select value={month} lang="am" onChange={(event) => {
          const firstOfMonth = toGregorianDate({year, month: Number(event.target.value), day: 1});
          if (firstOfMonth) setDate(firstOfMonth);
        }}>
          {months.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
        </select>
      </label>
      <EthiopianDatePicker
        label="ቀን ይምረጡ"
        value={date}
        onChange={setDate}
      />
      <div className="output">
        <span>Gregorian date</span>
        <output aria-label="Gregorian date">{date}</output>
      </div>
    </>
  );
}

createRoot(document.getElementById("date-picker")!).render(<Preview />);
