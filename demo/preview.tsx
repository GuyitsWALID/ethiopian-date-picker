import {useState} from "react";
import {createRoot} from "react-dom/client";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import "ethiopian-date-picker-react/styles.css";
import "./preview.css";

function Preview() {
  const [date, setDate] = useState("");
  return (
    <div className="demo-field" data-empty={date === ""}>
      <EthiopianDatePicker label="ቀን ይምረጡ" value={date} onChange={setDate} />
    </div>
  );
}

createRoot(document.getElementById("date-picker")!).render(<Preview />);
