import { MilestoneMark } from "./MilestoneMark";

const SECTION_LINES_X = [40, 76, 112, 148, 184, 220];
const SECTION_LINES_Y = [40, 76, 112, 148, 184, 220, 256];

const ENGAGEMENT_POINTS = [
  { x: 75, y: 75, label: "Speaking" },                  // Northwest
  { x: 190, y: 75, label: "Organizational" },            // Northeast
  { x: 140, y: 130, label: "Business assistance", active: true }, // Central / Des Moines
  { x: 75, y: 165, label: "Organizational" },            // Southwest
  { x: 195, y: 180, label: "Speaking" },                 // Southeast
  { x: 145, y: 195, label: "Business assistance" },      // South Central
];

/** Simplified, stylized Iowa silhouette — not a survey-accurate boundary. */
const IOWA_PATH =
  "M40,38 L225,38 " +
  "C218,55 232,65 222,80 " +
  "C213,95 230,108 219,122 " +
  "C210,136 227,150 217,163 " +
  "C208,177 224,190 214,203 " +
  "L255,238 " +
  "L145,231 " +
  "C108,229 90,234 62,217 " +
  "C42,206 52,188 33,172 " +
  "C18,158 38,142 26,126 " +
  "C13,112 32,96 27,80 " +
  "C15,66 34,54 28,40 " +
  "C32,38 36,38 40,38 " +
  "Z";

export function BrandPanel() {
  return (
    <div className="relative flex h-full min-h-[280px] w-full flex-col overflow-hidden bg-milestone-purple text-white lg:min-h-screen">
      {/* Wordmark */}
      <div className="relative z-10 flex items-center gap-2.5 px-8 pt-8 lg:px-12 lg:pt-12">
        <MilestoneMark className="h-6 w-6 text-milestone-gold" />
        <div className="flex flex-col leading-none">
          <span className="text-lg font-semibold tracking-tight text-white">
            Milestone
          </span>
          <span className="[font-family:var(--font-plex-mono)] mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
            Advance Iowa
          </span>
        </div>
      </div>

      {/* Section-grid map with plotted engagements */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-6">
        <svg
          viewBox="0 0 270 270"
          className="h-full max-h-[420px] w-full max-w-[380px]"
          role="img"
          aria-label="Stylized map of Iowa with markers representing recorded engagements"
        >
          <defs>
            <clipPath id="iowa-clip">
              <path d={IOWA_PATH} />
            </clipPath>
            <radialGradient id="ping-fade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--milestone-gold)" stopOpacity="0.55" />
              <stop offset="100%" stopColor="var(--milestone-gold)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path
            d={IOWA_PATH}
            fill="var(--milestone-purple-soft)"
            fillOpacity="0.35"
            stroke="var(--milestone-gold)"
            strokeOpacity="0.6"
            strokeWidth="1.25"
          />

          <g clipPath="url(#iowa-clip)" stroke="white" strokeOpacity="0.14" strokeWidth="1">
            {SECTION_LINES_X.map((x) => (
              <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="270" />
            ))}
            {SECTION_LINES_Y.map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="270" y2={y} />
            ))}
          </g>

          {ENGAGEMENT_POINTS.map((point) => (
            <g key={`${point.x}-${point.y}`}>
              {point.active ? (
                <circle cx={point.x} cy={point.y} r="16" fill="url(#ping-fade)">
                  <animate
                    attributeName="r"
                    values="10;18;10"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.9;0.15;0.9"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              ) : null}
              <circle
                cx={point.x}
                cy={point.y}
                r={point.active ? 3.5 : 2.75}
                fill={point.active ? "var(--milestone-gold)" : "white"}
                fillOpacity={point.active ? 1 : 0.75}
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Category legend */}
      <div className="relative z-10 border-t border-white/10 px-8 py-5 lg:px-12 lg:py-7">
        <p className="[font-family:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-white/45">
          Fiscal-year engagement categories
        </p>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-white/85">
          <li className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
            Speaking Engagement
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
            Organizational Engagement
          </li>
          <li className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-milestone-gold" />
            Business Assistance
          </li>
        </ul>
      </div>
    </div>
  );
}
