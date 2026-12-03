import {useState} from "react";
import {createRoot} from "react-dom/client";
import {EthiopianDatePicker} from "ethiopian-date-picker-react";
import "ethiopian-date-picker-react/styles.css";
import "./preview.css";

const installCommand = document.getElementById("install-command")!;
const copyButton = document.getElementById("copy-install")!;
const copyFeedback = document.getElementById("copy-feedback")!;
let resetCopy: number | undefined;

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(installCommand.textContent!);
    window.clearTimeout(resetCopy);
    copyButton.setAttribute("data-copied", "");
    copyFeedback.removeAttribute("data-error");
    copyFeedback.textContent = "Copied.";
    resetCopy = window.setTimeout(() => {
      copyButton.removeAttribute("data-copied");
      copyFeedback.textContent = "";
    }, 1500);
  } catch {
    window.clearTimeout(resetCopy);
    copyButton.removeAttribute("data-copied");
    copyFeedback.setAttribute("data-error", "");
    copyFeedback.textContent = "Select the command to copy it manually.";
  }
});

function Preview() {
  const [date, setDate] = useState("");
  return <EthiopianDatePicker label="ቀን ይምረጡ" value={date} onChange={setDate} />;
}

createRoot(document.getElementById("date-picker")!).render(<Preview />);
