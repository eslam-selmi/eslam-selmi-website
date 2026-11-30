/** Team characters for Team Race. Original SVG drawings (no stock art), navy and turquoise palette, light CSS animation only.
 *  idle: gentle bob and blink. hop: jump when the team moves. cheer: arms up for the winner. Reduced motion turns all of it off. */
export type CharState = "idle" | "hop" | "cheer";
const NAVY = "#0b1b33";
export const CHARACTER_CSS = `
@keyframes ch-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes ch-hop{0%{transform:translateY(0) scale(1,1)}20%{transform:translateY(0) scale(1.1,.88)}50%{transform:translateY(-22px) scale(.95,1.08)}80%{transform:translateY(0) scale(1.08,.9)}100%{transform:translateY(0) scale(1,1)}}
@keyframes ch-cheer{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes ch-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes ch-arm{0%,100%{transform:rotate(0)}50%{transform:rotate(-25deg)}}
.ch-idle{animation:ch-bob 2.4s ease-in-out infinite}.ch-hop{animation:ch-hop 900ms ease-out}.ch-cheer{animation:ch-cheer 600ms ease-in-out infinite}
.ch-eye{transform-box:fill-box;transform-origin:center;animation:ch-blink 4s infinite}
.ch-armL,.ch-armR{transform-box:fill-box;transform-origin:50% 100%}.ch-cheer .ch-armL{animation:ch-arm 600ms ease-in-out infinite}.ch-cheer .ch-armR{animation:ch-arm 600ms ease-in-out infinite reverse}
@media (prefers-reduced-motion:reduce){.ch-idle,.ch-hop,.ch-cheer,.ch-eye,.ch-armL,.ch-armR{animation:none!important}}`;

/** variant 0: round "Spark" with an antenna. variant 1: squarer "Gear" with a cap. Drawn about 40 wide, feet at y=14, head top near y=-34. */
export function Character({ variant, color, state }: { variant: 0 | 1; color: string; state: CharState }) {
  const arms = state === "cheer";
  return (
    <g className={`ch-${state}`} aria-hidden="true">
      <ellipse cx="0" cy="15" rx="15" ry="4" fill="rgba(0,0,0,.28)" />
      {/* legs */}
      <rect x="-8" y="8" width="5" height="7" rx="2.5" fill={NAVY} /><rect x="3" y="8" width="5" height="7" rx="2.5" fill={NAVY} />
      {/* arms */}
      <g className="ch-armL"><rect x={arms ? -17 : -15} y={arms ? -12 : -6} width="5" height="13" rx="2.5" fill={color} stroke={NAVY} strokeWidth="1.5" transform={arms ? "rotate(-35 -14 0)" : undefined} /></g>
      <g className="ch-armR"><rect x={arms ? 12 : 10} y={arms ? -12 : -6} width="5" height="13" rx="2.5" fill={color} stroke={NAVY} strokeWidth="1.5" transform={arms ? "rotate(35 14 0)" : undefined} /></g>
      {/* body */}
      {variant === 0 ? <rect x="-11" y="-8" width="22" height="19" rx="9" fill={color} stroke={NAVY} strokeWidth="2" /> : <rect x="-11" y="-8" width="22" height="19" rx="4" fill={color} stroke={NAVY} strokeWidth="2" />}
      <path d={variant === 0 ? "M-5 2 L5 2" : "M-6 0 L6 0 M-6 5 L6 5"} stroke={NAVY} strokeWidth="2" strokeLinecap="round" opacity=".55" />
      {/* head */}
      {variant === 0 ? (
        <>
          <line x1="0" y1="-30" x2="0" y2="-24" stroke={NAVY} strokeWidth="2" /><circle cx="0" cy="-32" r="3" fill="#5eead4" stroke={NAVY} strokeWidth="1.5" />
          <circle cx="0" cy="-16" r="12" fill="#e6fffb" stroke={NAVY} strokeWidth="2" />
        </>
      ) : (
        <>
          <rect x="-12" y="-28" width="24" height="24" rx="8" fill="#e6fffb" stroke={NAVY} strokeWidth="2" />
          <path d="M-13 -22 Q0 -36 13 -22 Z" fill={color} stroke={NAVY} strokeWidth="2" /><rect x="6" y="-24" width="11" height="4" rx="2" fill={color} stroke={NAVY} strokeWidth="1.5" />
        </>
      )}
      {/* face */}
      <g transform={`translate(0 ${variant === 0 ? -17 : -15})`}>
        <ellipse className="ch-eye" cx="-4.5" cy="0" rx="2" ry="2.6" fill={NAVY} /><ellipse className="ch-eye" cx="4.5" cy="0" rx="2" ry="2.6" fill={NAVY} />
        <path d={state === "idle" ? "M-4 5 Q0 8 4 5" : "M-5 4 Q0 11 5 4 Z"} fill={state === "idle" ? "none" : "#0b1b33"} stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </g>
  );
}
