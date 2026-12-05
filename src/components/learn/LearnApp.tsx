import { useState } from "react";
import "./learn.css";
import { NavCtx } from "./ui";
import Landing from "./Landing5";
import Guide from "./Guide";
import Market from "./MarketGame3D";
import Points from "./Points";
import Project from "./Project";
import Choice from "./Choice";
import Plan from "./Plan";
import Classroom from "./Classroom";
import { useSiteContent } from "@/lib/site-content";
import { gameVisible } from "@/lib/games-visibility";

/** Self-contained learning-games section: the guide (read/watch/download), three games,
 *  the decision station, and the 30-day plan generator. Client-side only; no DB writes. */
export default function LearnApp({
  initial = "",
  embedded = false,
}: {
  initial?: string;
  embedded?: boolean;
}) {
  const [h, setH] = useState(initial);
  const [a, b] = h.split("/");
  const { isVisible } = useSiteContent();
  const key = a === "g" ? b : a === "plan" ? "plan" : "";
  const blocked = !!key && !gameVisible(isVisible, key);
  let page = <Landing />;
  if (a === "guide") page = <Guide tab={b || "read"} />;
  else if (a === "g" && b === "classroom") page = <Classroom />;
  else if (a === "g" && b === "market") page = <Market />;
  else if (a === "g" && b === "points") page = <Points />;
  else if (a === "g" && b === "project") page = <Project />;
  else if (a === "g" && b === "choice") page = <Choice />;
  else if (a === "plan") page = <Plan />;
  if (blocked) page = <Landing />;
  return (
    <NavCtx.Provider value={setH}>
      <div dir="rtl" className={embedded ? "learn-root learn-embedded" : "learn-root"}>
        {page}
      </div>
    </NavCtx.Provider>
  );
}
