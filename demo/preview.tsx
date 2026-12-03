import {useState} from "react";
import {createRoot} from "react-dom/client";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import "ethiopian-date-picker-react/styles.css";
import "./preview.css";

function Preview() {
  const [date, setDate] = useState("2023-09-10");
  return (
    <>
      <EthiopianDatePicker
        label="ቀን ይምረጡ"
        value={date}
        onChange={setDate}
        min="2022-09-11"
        max="2023-09-15"
        today="2023-09-12"
      />
      <div className="output">
        <span>Gregorian date</span>
        <output aria-label="Gregorian date">{date}</output>
      </div>
    </>
  );
}

createRoot(document.getElementById("date-picker")!).render(<Preview />);
