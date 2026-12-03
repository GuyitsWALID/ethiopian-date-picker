import {useState} from "react";
import {createRoot} from "react-dom/client";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import "ethiopian-date-picker-react/styles.css";
import "./preview.css";

function Preview() {
  const [date, setDate] = useState("2022-09-11");
  return (
    <>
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
