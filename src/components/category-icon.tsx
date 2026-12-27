import type { GuideCategory } from "@/lib/docs-content";

type IconName = GuideCategory["icon"];

const palettes: Record<IconName, { top: string; face: string; side: string; shine: string }> = {
  frontend: { top: "#a3b4ff", face: "#627ad7", side: "#3b4c9f", shine: "#dce2ff" },
  database: { top: "#f6c487", face: "#d8864e", side: "#97543c", shine: "#ffe6c4" },
  api: { top: "#a6e6cf", face: "#5eae98", side: "#33786f", shine: "#e0fff0" },
  performance: { top: "#f5b0b7", face: "#cd6d81", side: "#87455b", shine: "#ffe5e6" },
  distributed: { top: "#c7b6f3", face: "#9274ca", side: "#60489a", shine: "#f0e8ff" },
  security: { top: "#b7dc98", face: "#7bab60", side: "#4d7545", shine: "#e9ffd5" },
  reliability: { top: "#f5d48a", face: "#d6a852", side: "#936d3b", shine: "#fff1bf" },
  ai: { top: "#9cdbed", face: "#5aaac7", side: "#356d9a", shine: "#e6fbff" },
};

export function CategoryIcon({ name, className = "" }: { name: IconName; className?: string }) {
  const color = palettes[name];
  return <svg className={`category-icon ${className}`} viewBox="0 0 120 120" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`face-${name}`} x1="28" y1="25" x2="88" y2="103" gradientUnits="userSpaceOnUse"><stop stopColor={color.top} /><stop offset="1" stopColor={color.face} /></linearGradient>
      <linearGradient id={`side-${name}`} x1="67" y1="32" x2="103" y2="93" gradientUnits="userSpaceOnUse"><stop stopColor={color.face} /><stop offset="1" stopColor={color.side} /></linearGradient>
    </defs>
    <ellipse cx="61" cy="102" rx="40" ry="9" fill="#141c19" opacity=".16" />
    <path d="M18 86 60 65l42 21-42 21-42-21Z" fill={color.side} opacity=".38" />
    <path d="M18 80 60 59l42 21-42 21-42-21Z" fill={color.face} />
    <path d="M18 80v7l42 21v-7L18 80Z" fill={color.side} />
    <path d="M102 80v7l-42 21v-7l42-21Z" fill={color.side} opacity=".75" />
    <path d="M22 80 60 61l38 19-38 19-38-19Z" fill={color.top} opacity=".46" />
    {name === "frontend" && <g>
      <path d="M29 30 78 22l16 10-49 8-16-10Z" fill={color.top} />
      <path d="m45 40 49-8v43l-49 9V40Z" fill={`url(#face-${name})`} />
      <path d="M29 30 45 40v44L29 73V30Z" fill={`url(#side-${name})`} />
      <path d="m51 49 36-7v27l-36 7V49Z" fill="#172c35" opacity=".9" />
      <path d="m57 60 7-7m-7 7 8 4m8-15 8-1m-8 5 8-1" stroke={color.shine} strokeWidth="2.5" strokeLinecap="round" />
    </g>}
    {name === "database" && <g>
      <path d="M30 40v38c0 9 13 15 30 15s30-6 30-15V40" fill={`url(#side-${name})`} />
      <path d="M30 38v38c0 9 13 15 30 15V38H30Z" fill={`url(#face-${name})`} />
      <ellipse cx="60" cy="39" rx="30" ry="12" fill={color.top} />
      <path d="M31 53c4 8 16 12 29 12s25-4 29-12M31 69c4 8 16 12 29 12s25-4 29-12" stroke={color.shine} strokeWidth="2" opacity=".85" />
      <ellipse cx="60" cy="39" rx="22" ry="7" fill={color.shine} opacity=".45" />
    </g>}
    {name === "api" && <g strokeLinejoin="round">
      <path d="m29 44 16-9 16 9-16 9-16-9Zm0 0v20l16 9V53l-16-9Zm32 0v20l-16 9V53l16-9Z" fill={color.face} stroke={color.shine} strokeWidth="1.2" />
      <path d="m63 32 15-8 15 8-15 9-15-9Zm0 0v19l15 9V41l-15-9Zm30 0v19l-15 9V41l15-9Z" fill={color.top} stroke={color.shine} strokeWidth="1.2" />
      <path d="m62 70 15-9 16 9-16 9-15-9Zm0 0v17l15 8V79l-15-9Zm31 0v17l-16 8V79l16-9Z" fill={`url(#side-${name})`} stroke={color.shine} strokeWidth="1.2" />
      <path d="m53 42 13-8M59 62l12 6" stroke="#204c44" strokeWidth="3" strokeLinecap="round" />
    </g>}
    {name === "performance" && <g>
      <path d="M25 69a35 35 0 0 1 70 0l-8 9H33l-8-9Z" fill={`url(#side-${name})`} />
      <path d="M31 68a29 29 0 0 1 58 0l-7 6H38l-7-6Z" fill={`url(#face-${name})`} stroke={color.shine} strokeWidth="2" />
      <path d="M41 61 37 58m23-16v6m20 10-4 4" stroke={color.shine} strokeWidth="3" strokeLinecap="round" />
      <path d="m60 70 17-20-11 23-6-3Z" fill="#553444" />
      <circle cx="60" cy="70" r="5" fill={color.shine} />
    </g>}
    {name === "distributed" && <g>
      <path d="M60 30 34 55m26-25 25 25M34 55l26 26m25-26L60 81" stroke={color.side} strokeWidth="5" strokeLinecap="round" />
      <path d="m60 18 12 7v14l-12 7-12-7V25l12-7Zm-27 30 12 7v14l-12 7-12-7V55l12-7Zm52 0 12 7v14l-12 7-12-7V55l12-7Zm-25 26 12 7v14l-12 7-12-7V81l12-7Z" fill={`url(#face-${name})`} stroke={color.shine} strokeWidth="2" />
      <path d="m48 25 12 7 12-7m-51 30 12 7 12-7m28 0 12 7 12-7M48 81l12 7 12-7" stroke={color.shine} strokeWidth="2" />
    </g>}
    {name === "security" && <g>
      <path d="m60 23 32 11v25c0 20-13 31-32 39-19-8-32-19-32-39V34l32-11Z" fill={`url(#side-${name})`} />
      <path d="m60 23 27 10v24c0 17-11 27-27 35V23Z" fill={`url(#face-${name})`} />
      <path d="m60 23-27 10v24c0 17 11 27 27 35V23Z" fill={color.top} />
      <path d="m46 58 10 10 20-23" stroke="#254733" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m46 55 10 10 20-23" stroke={color.shine} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </g>}
    {name === "reliability" && <g>
      <path d="m31 45 29-15 29 15-29 15-29-15Z" fill={color.top} />
      <path d="M31 45v30l29 16V60L31 45Z" fill={`url(#face-${name})`} />
      <path d="M89 45v30L60 91V60l29-15Z" fill={`url(#side-${name})`} />
      <path d="M37 61 53 70m14-1 16-9M37 72l16 9m14-2 16-9" stroke={color.shine} strokeWidth="2.5" strokeLinecap="round" />
      <path d="m53 43 7-4 7 4-7 4-7-4Z" fill={color.shine} />
    </g>}
    {name === "ai" && <g>
      <path d="m60 24 30 16-30 16-30-16 30-16Z" fill={color.top} />
      <path d="M30 40v34l30 17V56L30 40Z" fill={`url(#face-${name})`} />
      <path d="M90 40v34L60 91V56l30-16Z" fill={`url(#side-${name})`} />
      <path d="m60 32 17 9-17 9-17-9 17-9Z" fill={color.shine} opacity=".9" />
      <path d="m60 36 10 5-10 5-10-5 10-5Z" fill={color.face} />
      <path d="m37 57 9 5m-9 4 9 5m37-14-9 5m9 4-9 5" stroke={color.shine} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 15v8M23 36l7 4m67-4-7 4" stroke={color.face} strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="13" r="3" fill={color.shine} /><circle cx="21" cy="34" r="3" fill={color.shine} /><circle cx="99" cy="34" r="3" fill={color.shine} />
    </g>}
  </svg>;
}
