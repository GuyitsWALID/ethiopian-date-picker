import {useState} from "react";
import {createRoot} from "react-dom/client";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import "ethiopian-date-picker-react/styles.css";
import "./preview.css";

const installCommand = document.getElementById("install-command")!;
const copyFeedback = document.getElementById("copy-feedback")!;

document.getElementById("copy-install")!.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(installCommand.textContent!);
    copyFeedback.textContent = "Copied.";
  } catch {
    copyFeedback.textContent = "Select the command to copy it manually.";
  }
});

function Preview() {
  const [date, setDate] = useState("");
  return <EthiopianDatePicker label="ቀን ይምረጡ" value={date} onChange={setDate} />;
}

createRoot(document.getElementById("date-picker")!).render(<Preview />);
