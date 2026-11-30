import { createRoot } from "react-dom/client";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "./styles.css";
import { Journey } from "@/components/ai-journey/Journey";
createRoot(document.getElementById("root")!).render(<Journey unlock={new URLSearchParams(location.search).get("unlock") === "1"} />);
