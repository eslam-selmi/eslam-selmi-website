import { createRoot } from "react-dom/client";
import "../src/components/office/office.css";
import { Office } from "@/components/office/Office";
const q = new URLSearchParams(location.search);
createRoot(document.getElementById("root")!).render(<Office theme={(q.get("theme") as "a" | "b" | "c") || "b"} unlock={q.get("unlock") === "1"} />);
